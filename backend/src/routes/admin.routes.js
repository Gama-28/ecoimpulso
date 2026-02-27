const db = require("../config/db");

// Ruta para obtener la lista de participantes agrupada por actividad
router.get('/admin/participantes-actividades', async (req, res) => {
    try {
        const query = 'SELECT * FROM vista_participantes_actividad ORDER BY fecha_publicacion DESC';
        const result = await db.query(query);

        // Agrupamos para que el Frontend reciba una tarjeta por actividad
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
        res.status(500).send("Error al obtener los participantes");
    }
});