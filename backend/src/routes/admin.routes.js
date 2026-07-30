const express = require("express");
const router = express.Router();
const db = require("../config/db"); // Asegúrate que la ruta a db sea correcta
const { verificarToken } = require("../middlewares/auth.middleware");
const { aprobarActividadYFinalizar } = require("../controllers/admin.controller");

// 1. Ruta para aprobar (la lógica pesada vive en el controlador)
router.post("/aprobar-actividad", verificarToken, aprobarActividadYFinalizar);

// 2. Ruta para obtener la lista de participantes (Lógica aquí mismo)
router.get('/participantes-actividades', verificarToken, async (req, res) => {
    try {
        // Traemos los datos de tu vista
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
        console.error("Error en backend:", err.message);
        res.status(500).send("Error al obtener los participantes");
    }
});

module.exports = router;