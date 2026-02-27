const db = require("../config/db");

// Obtener todas las misiones disponibles
const obtenerTodasActividades = async () => {
  const res = await db.query("SELECT * FROM actividades ORDER BY id_actividad ASC");
  return res.rows;
};

// Lógica para sumar puntos al usuario cuando completa una tarea
const sumarPuntosUsuario = async (id_usuario, puntos) => {
  const query = `
    UPDATE usuarios 
    SET puntos_totales = puntos_totales + $1 
    WHERE id = $2 
    RETURNING puntos_totales
  `;
  const res = await db.query(query, [puntos, id_usuario]);
  return res.rows[0];
};

module.exports = { obtenerTodasActividades, sumarPuntosUsuario };