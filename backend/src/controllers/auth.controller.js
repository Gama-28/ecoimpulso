const db = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
// Añadimos obtenerUsuarioPorId a la importación
const { crearUsuario, obtenerUsuarioPorCorreo, obtenerUsuarioPorId } = require("../models/usuario.model");

const registro = async (req, res) => {
  try {
    const { nombre, apellido1, apellido2, telefono, nombre_usuario, correo, password } = req.body;
    
    const existe = await obtenerUsuarioPorCorreo(correo);
    if (existe) return res.status(400).json({ message: "El correo ya existe" });

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const nuevoUsuario = await crearUsuario({
      nombre, apellido1, apellido2, telefono, nombre_usuario, correo, password: passwordHash
    });

    res.status(201).json({ message: "Usuario creado con éxito", usuario: nuevoUsuario });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al registrar" });
  }
};

const login = async (req, res) => {
  try {
    const { correo, password } = req.body;

    const usuario = await obtenerUsuarioPorCorreo(correo);
    if (!usuario) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    const passwordValida = await bcrypt.compare(password, usuario.password);
    if (!passwordValida) {
      return res.status(401).json({ message: "Contraseña incorrecta" });
    }

    const token = jwt.sign(
      { id: usuario.id, correo: usuario.correo },
      process.env.JWT_SECRET || "clave_secreta_temporal",
      { expiresIn: "2h" }
    );

    res.json({
      message: "Login exitoso",
      token: token,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        puntos: usuario.puntos_totales
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error en el servidor durante el login" });
  }
};

// ESTO ES LO QUE TE HACE FALTA PARA EL NAVBAR
const obtenerPerfil = async (req, res) => {
  try {
    const usuario = await obtenerUsuarioPorId(req.usuarioId); 
    if (!usuario) return res.status(404).json({ message: "Usuario no encontrado" });
    
    // IMPORTANTE: Aquí agregamos los campos que te faltaban
    res.json({
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.correo, // <--- ¡Añadido!
      puntos_totales: usuario.puntos_totales,
      id_rol: usuario.id_rol,
      fecha_registro: usuario.fecha_registro // <--- ¡Añadido!
    });
  } catch (error) {
    console.error("Error en perfil:", error);
    res.status(500).json({ message: "Error al obtener perfil" });
  }
};

const cambiarPassword = async (req, res) => {
  try {
    const { passwordActual, nuevaPassword } = req.body;
    const usuarioId = req.usuarioId; // Obtenido del token

    // 1. Buscamos al usuario para obtener su contraseña actual encriptada
    const query = "SELECT password FROM usuarios WHERE id = $1";
    const result = await db.query(query, [usuarioId]);
    const usuario = result.rows[0];

    // 2. Comparamos con bcrypt
    const esValida = await bcrypt.compare(passwordActual, usuario.password);
    if (!esValida) {
      return res.status(401).json({ message: "La contraseña actual es incorrecta" });
    }

    // 3. Encriptamos la nueva contraseña
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(nuevaPassword, salt);

    // 4. Actualizamos en la base de datos
    await db.query("UPDATE usuarios SET password = $1 WHERE id = $2", [hash, usuarioId]);

    res.json({ message: "¡Contraseña actualizada con éxito!" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error interno al cambiar la contraseña" });
  }
};


const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "tenorioangel.2480@gmail.com", // El correo de EcoImpulso
    pass: "xngz dsmt bnke sjbn" // Clave especial de Google
  }
});

// 2. Esta es la función que llama el botón "Olvidé mi clave"
const recuperarPassword = async (req, res) => {
  const { correo } = req.body;

  try {
    const usuario = await obtenerUsuarioPorCorreo(correo);
    if (!usuario) return res.status(404).json({ message: "El correo no está registrado" });

    const tempPassword = Math.random().toString(36).slice(-8); 
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(tempPassword, salt);

    await db.query("UPDATE usuarios SET password = $1 WHERE correo = $2", [hash, correo]);

    // --- AQUÍ AGREGA EL BLOQUE QUE PREGUNTASTE ---
    const mailOptions = {
      from: '"EcoImpulso" <tenorioangel.2480@gmail.com>', // Quien envía
      to: correo, // El correo del usuario que lo olvidó
      subject: "Recuperación de Contraseña 🔑", // El asunto que verán en su bandeja
      html: `
        <div style="font-family: sans-serif; color: #1b4332; border: 1px solid #eee; padding: 20px; border-radius: 10px;">
          <h2 style="color: #1b4332;">¡Hola, ${usuario.nombre}!</h2>
          <p>Has solicitado recuperar tu acceso a <strong>EcoImpulso Tulancingo</strong>.</p>
          <p>Tu contraseña temporal es: <span style="font-size: 1.2em; font-weight: bold; background: #f4f4f4; padding: 5px 10px; border-radius: 5px;">${tempPassword}</span></p>
          <p style="color: #666; font-size: 0.9em;">Por seguridad, entra a tu perfil y cámbiala lo antes posible.</p>
          <hr style="border: 0; border-top: 1px solid #eee;">
          <p style="font-size: 0.8em; color: #999;">Si no solicitaste este cambio, ignora este correo.</p>
        </div>
      `
    };

    // Y justo después, le das la orden al transporter de enviarlo:
    await transporter.sendMail(mailOptions);
    // --------------------------------------------

    res.json({ message: "Correo enviado con éxito" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al procesar la recuperación" });
  }
};

const eliminarCuenta = async (req, res) => {
  try {
    const usuarioId = req.usuarioId; // Obtenido del token de sesión

    // Al ejecutar esta línea, PostgreSQL borrará al usuario y, gracias 
    // a los CASCADE que pusiste, limpiará las otras 5 tablas automáticamente.
    const resultado = await db.query("DELETE FROM public.usuarios WHERE id = $1", [usuarioId]);

    if (resultado.rowCount === 0) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    res.json({ message: "Tu cuenta y registros han sido eliminados. ¡Gracias por tu impacto positivo!" });
  } catch (error) {
    console.error("ERROR FINAL EN ELIMINAR:", error);
    res.status(500).json({ message: "Hubo un error al procesar la baja definitiva." });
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

const obtenerRanking = async (req, res) => {
  const { mes, anio } = req.query;

  try {
    let query = "";
    let params = [];

    if (mes && anio) {
      // 🏆 RANKING MENSUAL: Sumamos puntos de actividades aprobadas en ese mes
      query = `
        SELECT 
          u.nombre_usuario as nombre, 
          SUM(a.puntos_recompensa) as puntos_totales
        FROM evidencias e
        JOIN usuarios u ON e.id_usuario = u.id
        JOIN actividades a ON e.id_actividad = a.id_actividad
        WHERE e.estado = 'aprobado' 
          AND EXTRACT(MONTH FROM e.fecha_envio) = $1
          AND EXTRACT(YEAR FROM e.fecha_envio) = $2
        GROUP BY u.id, u.nombre_usuario
        ORDER BY puntos_totales DESC
        LIMIT 10;
      `;
      params = [mes, anio];
    } else {
      // 📜 RANKING HISTÓRICO: Puntos acumulados totales
      query = `
        SELECT 
          nombre_usuario as nombre, 
          puntos_totales
        FROM usuarios 
        WHERE rol = 'alumno'
        ORDER BY puntos_totales DESC
        LIMIT 10;
      `;
    }

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error("Error al obtener ranking:", error);
    res.status(500).json({ message: "Error en el servidor" });
  }
};

// No olvides exportar la nueva función
module.exports = { registro, login, obtenerPerfil, nodemailer, cambiarPassword, transporter, recuperarPassword, eliminarCuenta, registrarAuditoria, obtenerRanking };