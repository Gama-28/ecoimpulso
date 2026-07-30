const express = require('express');
const cors = require('cors');
require('dotenv').config();
const pool = require('./config/db');
const superadminRoutes = require('./routes/superadmin.routes');

const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/actividades", require("./routes/actividad.routes"));
app.use("/api/tienda", require("./routes/tienda.routes"));
app.use('/api/superadmin', superadminRoutes);
app.use("/api/admin", require("./routes/admin.routes"));
// Importamos el controlador
const adminCtrl = require('./controllers/admin.controller');

// Registramos la ruta directamente en el objeto app
app.post("/api/admin/aprobar-actividad", (req, res, next) => {
    console.log("!!! PETICIÓN RECIBIDA EN APP.JS !!!");
    console.log("Body:", req.body);
    next();
}, adminCtrl.aprobarActividadYFinalizar);

const authRoutes = require("./routes/auth.routes");
// ... debajo de app.use(express.json());
app.use("/api/auth", authRoutes);

const path = require('path');

// Añade esta línea antes de tus rutas
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Probar conexión
pool.query('SELECT NOW()', (err, res) => {
  if (err) console.log("🔴 Error de conexión:", err);
  else console.log("🟢 Conectado a PostgreSQL");
});

const PORT = 3000;
app.listen(PORT, () => console.log(`🚀 Servidor en puerto ${PORT}`));