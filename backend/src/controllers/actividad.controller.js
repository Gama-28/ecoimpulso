const db = require("../config/db"); // Asegúrate de tener el import de la DB si haces queries directas
const { obtenerTodasActividades, sumarPuntosUsuario } = require("../models/actividad.model");

// 1. Asegúrate de que el nombre sea EXACTO
const listarActividades = async (req, res) => {
  try {
    // 🔍 Filtramos: Solo traemos las que están 'disponible' o no tienen estado definido
    const query = `
      SELECT * FROM actividades 
      WHERE estado = 'disponible' OR estado IS NULL 
      ORDER BY id_actividad DESC
    `;
    const result = await db.query(query);
    res.json(result.rows);
  } catch (error) {
    console.error("Error en listarActividades:", error);
    res.status(500).json({ message: "Error al cargar actividades" });
  }
};

// El usuario envía la evidencia
const enviarEvidencia = async (req, res) => {
  const { id_actividad, comentario } = req.body;
  const foto_url = req.file ? req.file.filename : null;

  try {
    await db.query(
      "INSERT INTO evidencias (id_usuario, id_actividad, foto_url, comentario) VALUES ($1, $2, $3, $4)",
      [req.usuarioId, id_actividad, foto_url, comentario]
    );
    res.json({ message: "Evidencia enviada. Espera la validación del admin." });
  } catch (error) {
    res.status(500).json({ message: "Error al enviar evidencia" });
  }
};

// El Admin valida y entrega puntos
const validarActividad = async (req, res) => {
  // 1. PRIMERO VEMOS QUÉ LLEGA (Esto es vital)
  console.log("--- DATOS RECIBIDOS DEL FRONTEND ---");
  console.log("ID Evidencia:", req.body.id_evidencia);
  console.log("ID Usuario:", req.body.id_usuario);
  console.log("Puntos:", req.body.puntos);
  console.log("Estado:", req.body.estado);
  console.log("------------------------------------");

  const { id_evidencia, id_usuario, puntos, estado } = req.body;

  try {
    // 2. VALIDACIÓN PREVIA: Si falta algo, detenemos todo antes de tocar la DB
    if (!id_evidencia || !id_usuario || !estado) {
      console.error("❌ ERROR: Faltan datos esenciales en el req.body");
      return res.status(400).json({ message: "Faltan datos (id_evidencia, id_usuario o estado)" });
    }

    await db.query("BEGIN");

    // 3. ACTUALIZAR EVIDENCIA
    const resEv = await db.query(
      "UPDATE evidencias SET estado = $1 WHERE id_evidencia = $2 RETURNING id_actividad",
      [estado, id_evidencia]
    );

    if (resEv.rowCount === 0) throw new Error("Evidencia no encontrada");
    const id_actividad = resEv.rows[0].id_actividad;

    if (estado === 'aprobado') {
      // 4. ACTUALIZAR PUNTOS
      await db.query("UPDATE usuarios SET puntos_totales = puntos_totales + $1 WHERE id = $2", [puntos || 0, id_usuario]);
      
      // 5. ACTUALIZAR INSCRIPCIÓN
      await db.query("UPDATE inscripciones SET completada = true WHERE id_usuario = $1 AND id_actividad = $2", [id_usuario, id_actividad]);

      // 6. FINALIZAR ACTIVIDAD
      await db.query("UPDATE actividades SET estado = 'finalizada' WHERE id_actividad = $1", [id_actividad]);
    }

    await db.query("COMMIT");
    console.log("✅ TODO SALIÓ BIEN");
    res.json({ message: "Éxito total" });

  } catch (error) {
    await db.query("ROLLBACK");
    console.error("❌ ERROR DE POSTGRES:", error.message);
    res.status(500).json({ error: error.message });
  }
};

const completarActividad = async (req, res) => {
  const { titulo, puntos } = req.body; // Recibimos el título también
  const client = await db.connect();

  try {
    await client.query('BEGIN');

    // 1. Sumar puntos al usuario
    await client.query(
      "UPDATE usuarios SET puntos_totales = puntos_totales + $1 WHERE id = $2",
      [puntos, req.usuarioId]
    );

    // 2. REGISTRAR EN EL HISTORIAL
    await client.query(
      "INSERT INTO historial_actividades (id_usuario, titulo_actividad, puntos_ganados) VALUES ($1, $2, $3)",
      [req.usuarioId, titulo, puntos]
    );

    await client.query('COMMIT');
    res.json({ message: "¡Misión registrada en tu historial!" });
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(500).json({ message: "Error al procesar la actividad" });
  } finally {
    client.release();
  }
};

// Nueva función para obtener el historial
const obtenerHistorial = async (req, res) => {
  try {
    const result = await db.query(
      "SELECT * FROM historial_actividades WHERE id_usuario = $1 ORDER BY fecha_completado DESC",
      [req.usuarioId]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener historial" });
  }
};

const crearNuevaActividad = async (req, res) => {
  try {
    const { 
      titulo, descripcion, puntos_recompensa, modalidad, 
      limite_participantes, fecha_publicacion, hora_actividad, lugar, personas_por_equipo 
    } = req.body;

    // 1. Extraemos el ID del administrador que está logueado
    const id_admin = req.usuarioId; 

    // Agrega 'disponible' al final de los valores
const query = `
  INSERT INTO actividades (titulo, descripcion, puntos_recompensa, modalidad, limite_participantes, fecha_publicacion, hora_actividad, lugar, personas_por_equipo, estado) 
  VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'disponible') RETURNING *`;

    const values = [titulo, descripcion, puntos_recompensa, modalidad, limite_participantes, fecha_publicacion, hora_actividad, lugar, personas_por_equipo || 1];
    
    const nuevaActividad = await db.query(query, values);

    // 2. 🔥 REGISTRO EN BITÁCORA DE AUDITORÍA
    // Usamos el 'id_admin' y el 'titulo' para que la bitácora sea clara
    const queryLog = `
      INSERT INTO historial_auditoria (id_admin, accion_texto, tipo) 
      VALUES ($1, $2, $3)`;
    
    await db.query(queryLog, [
      id_admin, 
      `📝 Creó la misión: "${titulo}" (${puntos_recompensa} pts)`, 
      'crear'
    ]);

    // 3. Respuesta al frontend
    res.status(201).json({ 
      message: "Actividad creada y registrada en bitácora", 
      actividad: nuevaActividad.rows[0] 
    });

  } catch (error) {
    console.error("Error en crearNuevaActividad:", error);
    res.status(500).json({ message: "Error al crear actividad" });
  }
};

const eliminarActividad = async (req, res) => {
  const { id } = req.params; // El ID de la actividad viene en la URL
  const id_admin = req.usuarioId;

  try {
    // 1. Primero buscamos el nombre de la actividad antes de borrarla
    const buscar = await db.query("SELECT titulo FROM actividades WHERE id_actividad = $1", [id]);
    
    if (buscar.rows.length === 0) {
      return res.status(404).json({ message: "La actividad no existe" });
    }

    const tituloActividad = buscar.rows[0].titulo;

    // 2. Eliminamos la actividad
    await db.query("DELETE FROM actividades WHERE id_actividad = $1", [id]);

    // 3. 🔥 REGISTRO EN BITÁCORA
    await db.query(
      "INSERT INTO historial_auditoria (id_admin, accion_texto, tipo) VALUES ($1, $2, $3)",
      [id_admin, `🗑️ Eliminó la misión: "${tituloActividad}"`, 'rechazar'] 
      // Usamos 'rechazar' para que salga el icono rojo en tu Home
    );

    res.json({ message: "Actividad eliminada correctamente" });

  } catch (error) {
    console.error("Error al eliminar:", error);
    res.status(500).json({ message: "No se pudo eliminar. Verifica si tiene evidencias ligadas." });
  }
};

const listarPendientes = async (req, res) => {
  try {
    const query = `
      SELECT 
        e.id_evidencia, 
        e.id_usuario, 
        e.foto_url, 
        e.comentario, 
        e.estado,
        u.nombre_usuario, 
        a.titulo, 
        a.puntos_recompensa,
        a.id_actividad  -- <--- ¡ESTA COLUMNA ES LA QUE FALTABA!
      FROM evidencias e
      JOIN usuarios u ON e.id_usuario = u.id
      JOIN actividades a ON e.id_actividad = a.id_actividad
      WHERE e.estado = 'pendiente'
    `;
    const result = await db.query(query);
    res.json(result.rows);
  } catch (error) {
    console.error("Error al listar:", error);
    res.status(500).json({ message: "Error al cargar la tabla" });
  }
};

const inscribirUsuario = async (req, res) => {
  const { id_actividad } = req.body;
  const id_usuario = req.usuarioId; 

  try {
    // 1. Guardamos la inscripción
    await db.query(
      "INSERT INTO inscripciones (id_usuario, id_actividad) VALUES ($1, $2)",
      [id_usuario, id_actividad]
    );
    
    // 2. Sumamos uno al contador de la misión
    await db.query(
      "UPDATE actividades SET inscritos = inscritos + 1 WHERE id_actividad = $1",
      [id_actividad]
    );

    res.json({ message: "¡Inscrito correctamente!" });
  } catch (error) {
    res.status(500).json({ message: "Error o ya estás inscrito" });
  }
};

const obtenerMisInscripciones = async (req, res) => {
  try {
    const result = await db.query(
      "SELECT id_actividad FROM inscripciones WHERE id_usuario = $1",
      [req.usuarioId]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener inscripciones" });
  }
};



const verificarCelebracion = async (req, res) => {
  try {
    const query = `
      SELECT e.id_evidencia, a.puntos_recompensa 
      FROM evidencias e
      JOIN actividades a ON e.id_actividad = a.id_actividad
      WHERE e.id_usuario = $1 
        AND e.estado = 'aprobado' 
        AND e.celebrado = FALSE
      LIMIT 1
    `;
    const result = await db.query(query, [req.usuarioId]);
    
    if (result.rows.length > 0) {
      // IMPORTANTE: Primero obtenemos los datos para el mensaje
      const puntos = result.rows[0].puntos_recompensa;
      const id = result.rows[0].id_evidencia;

      // Luego actualizamos la DB
      await db.query("UPDATE evidencias SET celebrado = TRUE WHERE id_evidencia = $1", [id]);
      
      // Enviamos la respuesta
      return res.json({ celebrar: true, puntos: puntos });
    }
    
    res.json({ celebrar: false });
  } catch (error) {
    res.status(500).json({ message: "Error en servidor" });
  }
};

const validarEvidencia = async (req, res) => {
  const { id_evidencia, estado, puntos, id_usuario } = req.body;

  try {
    // 1. Actualizamos el estado de la evidencia
    await db.query(
      "UPDATE evidencias SET estado = $1 WHERE id_evidencia = $2",
      [estado, id_evidencia]
    );

    // 2. SI ES APROBADO: Sumamos los puntos al perfil del usuario
    if (estado === 'aprobado') {
      await db.query(
        "UPDATE usuarios SET puntos_totales = puntos_totales + $1 WHERE id = $2",
        [puntos, id_usuario]
      );
    }

    res.json({ message: "Evidencia procesada correctamente" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al validar la evidencia" });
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
// 2. Verifica que estos nombres sean los mismos que definiste arriba
module.exports = { 
  listarActividades, 
  completarActividad, 
  crearNuevaActividad,
  obtenerHistorial,
  validarActividad,
  enviarEvidencia,
  listarPendientes,
  obtenerMisInscripciones,
  inscribirUsuario,
  verificarCelebracion,
  validarEvidencia, 
  registrarAuditoria,
  eliminarActividad
};          