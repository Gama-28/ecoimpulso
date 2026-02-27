const db = require("../config/db");

// Función para registrar un nuevo usuario
const crearUsuario = async (u) => {
  const query = `
    INSERT INTO usuarios (
      nombre, apellido1, apellido2, telefono, nombre_usuario, correo, password, id_rol
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, (SELECT id_rol FROM roles WHERE nombre_rol = 'usuario'))
    RETURNING id, nombre_usuario;
  `;
  const values = [u.nombre, u.apellido1, u.apellido2, u.telefono, u.nombre_usuario, u.correo, u.password];
  const result = await db.query(query, values);
  return result.rows[0];
};

// Función para buscar por correo (usada en el Login)
const obtenerUsuarioPorCorreo = async (correo) => {
  const result = await db.query("SELECT * FROM usuarios WHERE correo = $1", [correo]);
  return result.rows[0];
};

// CORRECCIÓN AQUÍ: Ahora solicitamos id_rol para que el Navbar sepa quién es admin
// En ../models/usuario.model.js
const obtenerUsuarioPorId = async (id) => {
  // Asegúrate de incluir fecha_registro en la lista del SELECT
  const query = "SELECT id, nombre, correo, puntos_totales, id_rol, fecha_registro FROM usuarios WHERE id = $1";
  const result = await db.query(query, [id]);
  return result.rows[0];
};


module.exports = { crearUsuario, obtenerUsuarioPorCorreo, obtenerUsuarioPorId };