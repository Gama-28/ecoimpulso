const db = require("../config/db"); // Asegúrate de tener el import de la DB si haces queries directas
const { obtenerTodasActividades, sumarPuntosUsuario } = require("../models/actividad.model");

// 1. Asegúrate de que el nombre sea EXACTO
const listarActividades = async (req, res) => {
  try {
    const actividades = await obtenerTodasActividades();
    res.json(actividades);
  } catch (error) {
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
  const { id_evidencia, estado, puntos, id_usuario } = req.body;

  try {
    await db.query("BEGIN");

    // 1. Cambiar estado de la evidencia para que salga de pendientes
    await db.query("UPDATE evidencias SET estado = $1 WHERE id_evidencia = $2", [estado, id_evidencia]);

// Dentro de tu función validarActividad en el Backend
if (estado === 'aprobado') {
    // 1. Sumar puntos al perfil del alumno (lo que ya hace el confeti)
    await db.query("UPDATE usuarios SET puntos_totales = puntos_totales + $1 WHERE id = $2", [puntos, id_usuario]);
    
    // 2. ACTUALIZAR LA INSCRIPCIÓN
    // Este es el switch que cambia el color de GRIS a VERDE en tu panel
    await db.query(`
        UPDATE inscripciones 
        SET completada = true 
        WHERE id_usuario = $1 AND id_actividad = (
            SELECT id_actividad FROM evidencias WHERE id_evidencia = $2
        )
    `, [id_usuario, id_evidencia]);
}

    await db.query("COMMIT");
    res.json({ message: `Actividad ${estado} con éxito.` });
  } catch (error) {
    await db.query("ROLLBACK");
    console.error("Error al validar:", error);
    res.status(500).json({ message: "Error al validar" });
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

    const query = `
      INSERT INTO actividades (titulo, descripcion, puntos_recompensa, modalidad, limite_participantes, fecha_publicacion, hora_actividad, lugar, personas_por_equipo) 
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`;
    
    const values = [titulo, descripcion, puntos_recompensa, modalidad, limite_participantes, fecha_publicacion, hora_actividad, lugar, personas_por_equipo || 1];
    
    const nuevaActividad = await db.query(query, values);
    res.status(201).json({ message: "Actividad creada", actividad: nuevaActividad.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al crear actividad" });
  }
};

const listarPendientes = async (req, res) => {
  try {
    const query = `
      SELECT e.*, u.nombre_usuario, a.titulo, a.puntos_recompensa 
      FROM evidencias e
      JOIN usuarios u ON e.id_usuario = u.id
      JOIN actividades a ON e.id_actividad = a.id_actividad
      WHERE e.estado = 'pendiente'`;
    const result = await db.query(query);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Error al listar pendientes" });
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
  validarEvidencia
};