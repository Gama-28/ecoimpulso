const express = require('express');
const cors = require('cors');
require('dotenv').config();
const pool = require('./config/db');

const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/actividades", require("./routes/actividad.routes"));
app.use("/api/tienda", require("./routes/tienda.routes"));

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