const db = require("../config/db"); // Tu conexión a la base de datos

// En admin.controller.js
const aprobarActividadYFinalizar = async (req, res) => {
  // 1. Extraemos y limpiamos los datos
  const id_evidencia = parseInt(req.body.id_evidencia);
  const id_usuario = parseInt(req.body.id_usuario);
  const id_actividad = parseInt(req.body.id_actividad); // El que agregamos al botón
  const puntos = parseInt(req.body.puntos) || 0;
  const { estado } = req.body;

  try {
    await db.query("BEGIN");

    // A. Actualizar la evidencia
    await db.query(
      "UPDATE evidencias SET estado = $1 WHERE id_evidencia = $2",
      [estado, id_evidencia]
    );

    if (estado === 'aprobado') {
      // B. Sumar puntos al usuario
      await db.query(
        "UPDATE usuarios SET puntos_totales = COALESCE(puntos_totales, 0) + $1 WHERE id = $2",
        [puntos, id_usuario]
      );

      // C. Marcar inscripción como completada
      await db.query(
        "UPDATE inscripciones SET completada = true WHERE id_usuario = $1 AND id_actividad = $2",
        [id_usuario, id_actividad]
      );

      // D. Finalizar la actividad original
      await db.query(
        "UPDATE actividades SET estado = 'finalizada' WHERE id_actividad = $1",
        [id_actividad]
      );
    }

    await db.query("COMMIT");
    res.json({ message: "Procesado correctamente" });

  } catch (error) {
    await db.query("ROLLBACK");
    console.error("DETALLE TÉCNICO DEL ERROR:", error.message);
    // Enviamos el mensaje real del error al frontend para saber qué falló
    res.status(500).json({ message: "Error en el servidor", error: error.message });
  }
};

module.exports = { aprobarActividadYFinalizar };