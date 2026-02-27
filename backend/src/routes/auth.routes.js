const express = require("express");
const router = express.Router();
const { registro, login, obtenerPerfil, cambiarPassword, recuperarPassword, eliminarCuenta } = require("../controllers/auth.controller");
const { verificarToken } = require("../middlewares/auth.middleware");
const { esAdmin } = require("../middlewares/admin.middleware");
const db = require("../config/db");

router.post("/registro", registro);
router.post("/login", login);

// No olvides importar el controlador y el middleware de verificarToken
router.post("/cambiar-password", verificarToken, cambiarPassword);

// En auth.routes.js
router.post("/recuperar-password", recuperarPassword);

// Esta ruta ahora está PROTEGIDA por el middleware
router.get("/perfil", verificarToken, obtenerPerfil);

router.delete("/eliminar-cuenta", verificarToken, eliminarCuenta); 

// GET /api/auth/ranking?mes=02&anio=2026
// auth.routes.js
router.get('/ranking', async (req, res) => {
    try {
        const { mes, anio } = req.query;

        // Si el usuario elige un mes específico (ej. Marzo = 3)
        if (mes && anio && mes !== 'undefined') {
            const result = await db.query(`
                SELECT u.nombre, SUM(a.puntos_recompensa)::INTEGER as puntos_totales
                FROM usuarios u
                JOIN inscripciones i ON u.id = i.id_usuario
                JOIN actividades a ON i.id_actividad = a.id_actividad
                WHERE i.completada = true 
                  AND EXTRACT(MONTH FROM i.fecha_inscripcion) = $1
                  AND EXTRACT(YEAR FROM i.fecha_inscripcion) = $2
                GROUP BY u.id, u.nombre
                ORDER BY puntos_totales DESC
            `, [parseInt(mes), parseInt(anio)]);
            
            // Si marzo está vacío, aquí mandará un [] y termina la función
            return res.json(result.rows); 
        }

        // Si no hay filtros, mandamos el Histórico de toda la historia
        const resultHistorico = await db.query(`
            SELECT nombre, puntos_totales FROM usuarios 
            WHERE puntos_totales > 0 ORDER BY puntos_totales DESC LIMIT 10
        `);
        return res.json(resultHistorico.rows);

    } catch (err) {
        console.error("Error en ranking:", err.message);
        res.status(500).json({ error: "Error de servidor" });
    }
});

// Dentro de tu archivo de rutas (ej: auth.routes.js)
router.get('/admin/participantes-actividades', async (req, res) => {
    try {
        // La consulta a la vista que creamos con fecha_publicacion y correo
        const query = 'SELECT * FROM vista_participantes_actividad ORDER BY fecha_publicacion DESC';
        const result = await db.query(query);

        const agrupado = result.rows.reduce((acc, current) => {
            const { id_actividad, actividad_titulo, fecha_publicacion, usuario_nombre, usuario_correo, completada } = current;
            if (!acc[id_actividad]) {
                acc[id_actividad] = {
                    id: id_actividad,
                    titulo: actividad_titulo,
                    fecha: fecha_publicacion,
                    participantes: []
                };
            }
            if (usuario_nombre) {
                acc[id_actividad].participantes.push({
                    nombre: usuario_nombre,
                    correo: usuario_correo,
                    completada: completada
                });
            }
            return acc;
        }, {});

        res.json(Object.values(agrupado));
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: "Error al obtener participantes" });
    }
});

// C:\Users\Gama\ecoimpulso\backend\src\routes\auth.routes.js
router.get("/admin/stats", verificarToken, esAdmin, async (req, res) => {
  try {
    const statsQuery = `
      SELECT 
        (SELECT COUNT(*) FROM usuarios WHERE id_rol = 2) as total_usuarios, -- Cambié 'rol' por 'id_rol'
        (SELECT COUNT(*) FROM evidencias WHERE estado = 'pendiente') as evidencias_pendientes,
        (SELECT COUNT(*) FROM historial_canjes WHERE entregado = false) as entregas_pendientes,
        (SELECT COALESCE(SUM(a.puntos_recompensa), 0) FROM actividades a 
         JOIN inscripciones i ON a.id_actividad = i.id_actividad 
         WHERE i.completada = true) as impacto_puntos
    `;
    const result = await db.query(statsQuery);
    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error en servidor" });
  }
});

// Ruta para alimentar tu nueva Bitácora de Auditoría
// RUTA PARA CONSULTAR LA BITÁCORA EN EL HOME
router.get("/admin/auditoria", verificarToken, esAdmin, async (req, res) => {
  try {
    const query = `
      SELECT h.*, u.nombre as admin_nombre 
      FROM historial_auditoria h 
      JOIN usuarios u ON h.id_admin = u.id 
      ORDER BY h.fecha DESC 
      LIMIT 10
    `;
    const result = await db.query(query);
    res.json(result.rows);
  } catch (error) {
    console.error("Error al obtener bitácora:", error);
    res.status(500).json({ error: "Error en el servidor" });
  }
});
module.exports = router;