const db = require("../config/db");

const listarRecompensas = async (req, res) => {
    // Traemos todas para que el admin pueda ver las de stock 0 también
    const result = await db.query("SELECT * FROM recompensas ORDER BY id_recompensa ASC");
    res.json(result.rows);
};

// ESTA ES LA FUNCIÓN DEFINITIVA QUE DEBES USAR EN TU RUTA
const canjearRecompensa = async (req, res) => {
    const { id_recompensa, costo } = req.body;
    const id_usuario = req.usuarioId;
    
    const client = await db.connect(); 
    
    try {
        await client.query('BEGIN');

        // 1. Verificar puntos
        const userRes = await client.query("SELECT puntos_totales FROM usuarios WHERE id = $1", [id_usuario]);
        
        if (!userRes.rows[0] || userRes.rows[0].puntos_totales < costo) {
            await client.query('ROLLBACK');
            // AGREGAMOS RETURN AQUÍ PARA DETENER LA EJECUCIÓN
            return res.status(400).json({ message: "No tienes suficientes ecopuntos" });
        }

        // 2. Restar puntos y stock
        await client.query("UPDATE usuarios SET puntos_totales = puntos_totales - $1 WHERE id = $2", [costo, id_usuario]);
        await client.query("UPDATE recompensas SET stock = stock - 1 WHERE id_recompensa = $1", [id_recompensa]);
        
        // 3. Generar clave y guardar historial
        const claveSecreta = Math.random().toString(36).substring(2, 8).toUpperCase();
        await client.query(
            "INSERT INTO historial_canjes (id_usuario, id_recompensa, puntos_gastados, clave_entrega) VALUES ($1, $2, $3, $4)", 
            [id_usuario, id_recompensa, costo, claveSecreta]
        );
        
        await client.query('COMMIT');
        
        // AQUÍ TAMBIÉN PODEMOS PONER RETURN POR BUENA PRÁCTICA
        return res.json({ message: "¡Canje exitoso!", clave: claveSecreta });

    } catch (e) {
        await client.query('ROLLBACK');
        console.error("Error en canje:", e);
        // SI NO HAY RETURN ANTES, ESTE RES.JSON PODRÍA CHOCAR CON OTRO
        if (!res.headersSent) {
            return res.status(500).json({ message: "Error en el servidor" });
        }
    } finally {
        client.release();
    }
};

// Función para crear producto con REGISTRO EN BITÁCORA
const crearRecompensa = async (req, res) => {
  try {
    const { nombre, descripcion, costo_puntos, stock } = req.body;
    
    // 1. Extraemos el ID del admin (viene del middleware verificarToken)
    const id_admin = req.usuarioId; 

    // 2. Insertar el producto en la tabla de recompensas
    const query = `
      INSERT INTO recompensas (nombre, descripcion, costo_puntos, stock) 
      VALUES ($1, $2, $3, $4) RETURNING *`;
    
    const result = await db.query(query, [nombre, descripcion, costo_puntos, stock]);

    // 3. 🔥 LO NUEVO: Registrar la acción en la Bitácora de Auditoría
    // Esto es lo que aparecerá en tu Home verde
    const logQuery = `
      INSERT INTO historial_auditoria (id_admin, accion_texto, tipo) 
      VALUES ($1, $2, $3)`;
    
    await db.query(logQuery, [
      id_admin, 
      `🛍️ Publicó nuevo producto: "${nombre}" (${costo_puntos} pts)`, 
      'tienda'
    ]);

    // 4. Respuesta al frontend
    res.status(201).json({ 
      message: "Producto creado y registrado en bitácora",
      recompensa: result.rows[0] 
    });

  } catch (error) {
    console.error("Error en crearRecompensa:", error);
    res.status(500).json({ message: "Error al crear producto" });
  }
};

// Función para editar producto
const actualizarRecompensa = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, stock, costo_puntos, descripcion } = req.body;
    const query = `
      UPDATE recompensas 
      SET nombre = $1, stock = $2, costo_puntos = $3, descripcion = $4 
      WHERE id_recompensa = $5`;
    await db.query(query, [nombre, stock, costo_puntos, descripcion, id]);
    res.json({ message: "Producto actualizado" });
  } catch (error) {
    res.status(500).json({ message: "Error al actualizar" });
  }
};

// En backend/src/controllers/tienda.controller.js

const confirmarEntregaConFoto = async (req, res) => {
  const { id } = req.params;
  
  try {
    // 1. Validar si llegó el archivo
    if (!req.file) {
      return res.status(400).json({ message: "Debes subir una foto de evidencia" });
    }

    const fotoUrl = req.file.filename;

    // 2. Ejecutar el UPDATE
    const query = `
      UPDATE historial_canjes 
      SET entregado = TRUE, foto_entrega_url = $1 
      WHERE id_canje = $2
    `;
    
    const result = await db.query(query, [fotoUrl, id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "No se encontró el registro de canje" });
    }

    return res.json({ 
      message: "¡Entrega documentada con éxito!", 
      foto: fotoUrl 
    });

  } catch (error) {
    // ESTO ES VITAL: Si falla, mira tu terminal negra para ver qué dice el error
    console.error("ERROR CRÍTICO EN ENTREGA:", error.message);
    return res.status(500).json({ message: "Error interno del servidor" });
  }
};

const registrarAuditoria = async (idAdmin, mensaje, tipo) => {
  try {
    await db.query(
      "INSERT INTO historial_auditoria (id_admin, accion_texto, tipo) VALUES ($1, $2, $3)",
      [idAdmin, mensaje, tipo]
    );
  } catch (err) {
    console.error("Error al registrar auditoría:", err);
  }
};

module.exports = { 
    listarRecompensas, 
    canjearRecompensa, 
    crearRecompensa, 
    actualizarRecompensa,
    confirmarEntregaConFoto,
    registrarAuditoria
};