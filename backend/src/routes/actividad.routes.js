const express = require("express");
const router = express.Router();
const upload = require("../middlewares/upload.middleware");
const db = require("../config/db"); // Asegúrate de importar la DB aquí para el query de editar

const { 
  listarActividades, 
  enviarEvidencia, 
  validarActividad,
  listarPendientes,
  crearNuevaActividad,
  verificarCelebracion,
  eliminarActividad,// <--- ¡DEBES IMPORTAR ESTO!
} = require("../controllers/actividad.controller");

const { verificarToken } = require("../middlewares/auth.middleware");
const { esAdmin } = require("../middlewares/admin.middleware");
const { inscribirUsuario, obtenerMisInscripciones } = require("../controllers/actividad.controller");

router.get("/", listarActividades);
router.post("/evidencia", verificarToken, upload.single('foto'), enviarEvidencia);
router.post("/crear", verificarToken, esAdmin, crearNuevaActividad); //
router.post("/validar", verificarToken, esAdmin, validarActividad);
router.delete("/eliminar/:id", verificarToken, esAdmin, eliminarActividad);
router.get("/pendientes", verificarToken, esAdmin, listarPendientes);
router.post("/inscribir", verificarToken, inscribirUsuario);
router.get("/mis-inscripciones", verificarToken, obtenerMisInscripciones);
// En tu archivo de rutas del backend
router.get("/verificar-celebracion", verificarToken, verificarCelebracion);

// Actualiza la ruta de edición para incluir personas_por_equipo
router.put("/editar/:id", verificarToken, esAdmin, async (req, res) => {
  const { id } = req.params;
  const { lugar, puntos_recompensa, limite_participantes, descripcion, personas_por_equipo } = req.body;
  try {
    await db.query(
      "UPDATE actividades SET lugar = $1, puntos_recompensa = $2, limite_participantes = $3, descripcion = $4, personas_por_equipo = $5 WHERE id_actividad = $6",
      [lugar, puntos_recompensa, limite_participantes, descripcion, personas_por_equipo || 1, id]
    );
    res.json({ message: "Actividad actualizada" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al editar" });
  }
});

// Ruta: GET /api/actividades/mis-actividades
// En tu archivo de rutas del Backend
// Ruta: GET /api/actividades/mis-actividades
// Ruta: GET /api/actividades/mis-actividades
router.get('/mis-actividades', verificarToken, async (req, res) => {
    try {
        const usuarioId = req.usuarioId; 
        
const query = `
    SELECT 
        a.titulo, 
        a.puntos_recompensa as puntos, 
        i.fecha_inscripcion as fecha,
        'actividad' as tipo
    FROM inscripciones i
    INNER JOIN actividades a ON i.id_actividad = a.id_actividad
    WHERE i.id_usuario = $1
    -- Quitamos el filtro de 'completada' solo para probar

        `;
        
        const result = await db.query(query, [usuarioId]);
        res.json(result.rows);
    } catch (err) {
        console.error("Error detallado:", err.message);
        res.status(500).json({ error: "Error en la consulta de base de datos" });
    }
});

// Ejemplo de ruta para validar evidencias
router.post("/validar-evidencia", verificarToken, esAdmin, async (req, res) => {
  const { id_evidencia, estado, nombre_usuario } = req.body; // Suponiendo que recibes esto
  const id_admin = req.usuario.id; // El ID de quien está logueado (tú)

  try {
    // 1. Actualizas el estado en la tabla de evidencias
    await db.query("UPDATE evidencias SET estado = $1 WHERE id_evidencia = $2", [estado, id_evidencia]);

    // 2. REGISTRO EN BITÁCORA
    const accion = estado === 'aprobado' 
      ? `✅ Aprobó evidencia de ${nombre_usuario} (#${id_evidencia})` 
      : `❌ Rechazó evidencia de ${nombre_usuario} (#${id_evidencia})`;
    
    await guardarLog(id_admin, accion, estado === 'aprobado' ? 'aprobar' : 'rechazar');

    res.json({ message: "Decisión registrada con éxito" });
  } catch (error) {
    res.status(500).json({ error: "Error al procesar" });
  }
});

// Ejemplo de ruta para crear nuevas actividades
router.post("/nueva-actividad", verificarToken, esAdmin, async (req, res) => {
  const { titulo, puntos } = req.body;
  const id_admin = req.usuario.id;

  try {
    // 1. Insertar la actividad (tu código actual)
    await db.query("INSERT INTO actividades (titulo, ...) VALUES ($1, ...)", [titulo]);

    // 2. REGISTRO EN BITÁCORA
    await guardarLog(id_admin, `📝 Creó la misión: "${titulo}"`, 'crear');

    res.json({ message: "Actividad publicada y registrada en historial" });
  } catch (error) {
    res.status(500).json({ error: "Error al crear" });
  }
});
module.exports = router;