const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // IMPORTANTE: Crea la carpeta 'uploads/evidencias' en la raíz de tu proyecto
    cb(null, 'uploads/evidencias/'); 
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

// Asegúrate de que la exportación sea así exactamente
module.exports = upload;

