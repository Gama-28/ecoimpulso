const { obtenerUsuarioPorId } = require("../models/usuario.model");

const esAdmin = async (req, res, next) => {
  try {
    // Buscamos al usuario usando el ID que el primer middleware (verificarToken) ya nos dio
    const usuario = await obtenerUsuarioPorId(req.usuarioId);

    // En tu DB, el id_rol 1 es Administrador
    if (usuario && usuario.id_rol === 1) {
      next(); // Es admin, puede pasar
    } else {
      return res.status(403).json({ message: "Acceso denegado: Se requieren permisos de administrador" });
    }
  } catch (error) {
    res.status(500).json({ message: "Error al verificar permisos" });
  }
};

module.exports = { esAdmin };