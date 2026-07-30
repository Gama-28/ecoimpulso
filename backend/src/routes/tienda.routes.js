const express = require("express");
const router = express.Router();
const db = require("../config/db");

// IMPORTANTE: Agrega 'crearRecompensa' aquí arriba
const { 
  listarRecompensas, 
  canjearRecompensa, 
  crearRecompensa,
  actualizarRecompensa
} = require("../controllers/tienda.controller");

const { verificarToken } = require("../middlewares/auth.middleware");
const { esAdmin } = require("../middlewares/admin.middleware");
const multer = require('multer');
const path = require('path');

// Configuración de dónde y cómo se guardan las fotos de las entregas
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // IMPORTANTE: Agregamos '../../' para salir de 'src' y 'routes'
    // y llegar a la carpeta 'uploads' que está en la raíz del proyecto
    cb(null, path.join(__dirname, '../../uploads/evidencias')); 
  },
  filename: (req, file, cb) => {
    // Nombre único: entrega-timestamp-aleatorio
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'entrega-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage }); // ¡Aquí se define 'upload'!

router.get("/", listarRecompensas);
router.post("/canjear", verificarToken, canjearRecompensa);


// Esta es la línea que fallaba porque no conocía 'crearRecompensa'
router.post("/crear", verificarToken, esAdmin, crearRecompensa);

router.put("/editar/:id", verificarToken, esAdmin, actualizarRecompensa, async (req, res) => {
  const id = req.params.id;
  const { stock, costo_puntos } = req.body;

  try {
    // CAMBIO AQUÍ: Usamos 'id_recompensa' como está en tu pgAdmin
    const query = `
      UPDATE recompensas 
      SET stock = $1, costo_puntos = $2 
      WHERE id_recompensa = $3
    `;
    const values = [parseInt(stock), parseInt(costo_puntos), parseInt(id)];

    const result = await db.query(query, values);
    res.json({ message: "Recompensa actualizada" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error en la base de datos" });
  }
});

router.post("/inscribir", verificarToken, async (req, res) => {
  const { id_actividad } = req.body;
  const id_usuario = req.usuarioId; // Obtenido del token

  try {
    // 1. Verificar cupo disponible
    const act = await db.query("SELECT inscritos, limite_participantes FROM actividades WHERE id_actividad = $1", [id_actividad]);
    
    if (act.rows[0].inscritos >= act.rows[0].limite_participantes) {
      return res.status(400).json({ message: "Lo sentimos, el cupo para esta misión está lleno." });
    }

    // 2. Insertar la inscripción
    await db.query("INSERT INTO inscripciones (id_usuario, id_actividad) VALUES ($1, $2)", [id_usuario, id_actividad]);
    
    // 3. Sumar 1 al contador de inscritos de la actividad
    await db.query("UPDATE actividades SET inscritos = inscritos + 1 WHERE id_actividad = $1", [id_actividad]);

    res.json({ message: "¡Inscripción exitosa! Ya puedes realizar la misión." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al inscribirse. Tal vez ya estás anotado." });
  }
});

// RUTA PARA SABER EN QUÉ ESTÁ INSCRITO EL USUARIO
router.get("/mis-inscripciones", verificarToken, async (req, res) => {
  try {
    const resId = await db.query("SELECT id_actividad FROM inscripciones WHERE id_usuario = $1", [req.usuarioId]);
    res.json(resId.rows);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener inscripciones" });
  }
});

// En tienda.routes.js
// En tu archivo de rutas del backend
router.get("/historial-admin", verificarToken, esAdmin, async (req, res) => {
  try {
    const query = `
      SELECT 
        h.id_canje, 
        u.nombre AS usuario, 
        r.nombre AS premio, 
        h.fecha_canje, 
        h.entregado,
        h.clave_entrega,
        h.foto_entrega_url -- <--- ¡AÑADE ESTA LÍNEA AQUÍ!
      FROM historial_canjes h
      JOIN usuarios u ON h.id_usuario = u.id
      JOIN recompensas r ON h.id_recompensa = r.id_recompensa
      ORDER BY h.fecha_canje DESC
    `;
    const result = await db.query(query);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener historial" });
  }
});

// Ruta para marcar como entregado
router.put("/entregar/:id", verificarToken, esAdmin, async (req, res) => {
  try {
    await db.query("UPDATE historial_canjes SET entregado = TRUE WHERE id_canje = $1", [req.params.id]);
    res.json({ message: "Premio marcado como entregado" });
  } catch (error) {
    res.status(500).json({ message: "Error al actualizar" });
  }
});

// Asegúrate de que esta ruta coincida exactamente con la que llama tu frontend
router.get("/historial", verificarToken, async (req, res) => {
  try {
    const query = `
      SELECT h.id_canje, r.nombre AS recompensa, h.puntos_gastados AS puntos, 
            h.fecha_canje, h.entregado, h.clave_entrega 
      FROM historial_canjes h
      JOIN recompensas r ON h.id_recompensa = r.id_recompensa
      WHERE h.id_usuario = $1
      ORDER BY h.fecha_canje DESC
    `;
    const result = await db.query(query, [req.usuarioId]);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener historial" });
  }
});

// En tu controlador o rutas de tienda
router.put("/confirmar-entrega-foto/:id", verificarToken, esAdmin, upload.single('foto'), async (req, res) => {
  try {
    const { id } = req.params;
    const fotoUrl = req.file ? req.file.filename : null;

    const query = `
      UPDATE historial_canjes 
      SET entregado = TRUE, foto_entrega_url = $1 
      WHERE id_canje = $2
    `;
    await db.query(query, [fotoUrl, id]);
    res.json({ message: "Entrega física documentada con éxito" });
  } catch (error) {
    res.status(500).json({ message: "Error al guardar evidencia de entrega" });
  }
});

module.exports = router;