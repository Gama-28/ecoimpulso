const express = require('express');
const router = express.Router();
const { obtenerUsuarios, cambiarRolUsuario, eliminarCualquierUsuario } = require('../controllers/superadmin.controller');
const { verificarToken } = require('../middlewares/auth.middleware'); 
// Agrega esto arriba de tus rutas si no lo tienes
const esSuperAdmin = (req, res, next) => {
    // Recuerda que el token guarda el ID en req.usuarioId
    if (Number(req.usuarioId) !== 1) {
        return res.status(403).json({ message: "Acceso denegado: Se requiere rango de Super Admin" });
    }
    next();
};

// Ahora sí puedes usarla:
router.delete("/usuarios/:id", verificarToken, esSuperAdmin, eliminarCualquierUsuario);
// 1. Usa 'verificarToken' (el nombre que importaste arriba)
// 2. Usa 'obtenerUsuarios' (el controlador que ya tienes para no escribir el SQL aquí)
router.get("/usuarios", verificarToken, obtenerUsuarios);

// Esta ya la tienes bien
router.put("/cambiar-rol", verificarToken, cambiarRolUsuario);

// Ruta: DELETE /api/superadmin/usuarios/:id
router.delete("/usuarios/:id", verificarToken, esSuperAdmin, eliminarCualquierUsuario);

module.exports = router;