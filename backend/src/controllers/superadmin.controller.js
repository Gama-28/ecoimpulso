const db = require("../config/db"); // Tu conexión a Neon

const obtenerUsuarios = async (req, res) => {
  try {
    // Usamos 'id' que es el nombre real en tu Postgres
    const query = 'SELECT id, nombre, correo, id_rol FROM usuarios ORDER BY id ASC';
    const result = await db.query(query);
    
    // Enviamos las filas directamente
    res.json(result.rows);
  } catch (error) {
    console.error("❌ ERROR EN POSTGRES:", error.message);
    res.status(500).json({ error: "Error de base de datos" });
  }
};

const cambiarRolUsuario = async (req, res) => {
    const { id_usuario_destino, nuevo_rol } = req.body;
    
    // 1. LEER EL ID QUE TU MIDDLEWARE GUARDÓ:
    const id_superadmin = req.usuarioId; 

    console.log("ID del Admin detectado:", id_superadmin);

    // 2. Verificamos si existe el ID (si no es undefined)
    if (!id_superadmin) {
        return res.status(401).json({ 
            message: "No se encontró el ID del administrador. Revisa el middleware." 
        });
    }

    // 3. Verificamos si es el Super Admin (ID 1)
    if (Number(id_superadmin) !== 1) {
        return res.status(403).json({ 
            message: `Acceso denegado. Tu ID es ${id_superadmin} y se requiere el ID 1.` 
        });
    }

    try {
        // Ejecutar el cambio en Postgres (columna 'id')
        await db.query("UPDATE usuarios SET id_rol = $1 WHERE id = $2", [nuevo_rol, id_usuario_destino]);
        
        // Registrar en bitácora (opcional, pero recomendado)
        const accion = nuevo_rol === 1 ? `Ascendió a ID #${id_usuario_destino}` : `Degradó a ID #${id_usuario_destino}`;
        await db.query(
            "INSERT INTO historial_auditoria (id_admin, accion_texto, tipo) VALUES ($1, $2, $3)",
            [id_superadmin, accion, nuevo_rol === 1 ? 'aprobar' : 'rechazar']
        );

        res.json({ message: "¡Rol actualizado con éxito!" });
    } catch (error) {
        console.error("❌ Error SQL:", error.message);
        res.status(500).json({ message: "Error en la base de datos al cambiar el rol" });
    }
};
const eliminarCualquierUsuario = async (req, res) => {
  const { id } = req.params;

  try {
    // Iniciamos la transacción para que no queden datos a medias
    await db.query("BEGIN");

    // 1. Borramos historiales y registros donde el usuario es el protagonista
    await db.query("DELETE FROM historial_actividades WHERE id_usuario = $1", [id]);
    await db.query("DELETE FROM historial_canjes WHERE id_usuario = $1", [id]);
    await db.query("DELETE FROM inscripciones WHERE id_usuario = $1", [id]);
    await db.query("DELETE FROM evidencias WHERE id_usuario = $1", [id]);
    
    // 2. Borramos registros de auditoría si el usuario hizo acciones como admin
    await db.query("DELETE FROM historial_auditoria WHERE id_admin = $1", [id]);

    // 3. Borramos sus ecopuntos acumulados
    await db.query("DELETE FROM ecopuntos WHERE id_usuario = $1", [id]);

    // 4. Finalmente, borramos al usuario de la tabla principal
    const resultado = await db.query("DELETE FROM usuarios WHERE id = $1", [id]);

    // Si todo salió bien, guardamos los cambios
    await db.query("COMMIT");

    if (resultado.rowCount === 0) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    res.json({ message: "Usuario y todos sus registros asociados eliminados con éxito." });

  } catch (error) {
    // Si algo falla, deshacemos todo para no romper la base de datos
    await db.query("ROLLBACK");
    console.error("ERROR DETALLADO:", error.message);
    res.status(500).json({ 
      message: "Error al eliminar: el registro tiene demasiadas dependencias.",
      error: error.message 
    });
  }
};

module.exports = { obtenerUsuarios, cambiarRolUsuario, eliminarCualquierUsuario };