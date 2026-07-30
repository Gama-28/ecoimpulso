import React from 'react';
import { FaLeaf, FaFacebook, FaInstagram, FaEnvelope, FaMapMarkerAlt } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="text-white pt-5 pb-4 mt-auto shadow-lg" style={{ backgroundColor: "#1b4332" }}>
      <div className="container">
        <div className="row">
          {/* Columna 1: Logo y Eslogan (Igual que el primero) */}
          <div className="col-md-4 mb-4">
            <h5 className="text-uppercase fw-bold d-flex align-items-center" style={{ color: '#74c69d' }}>
              <FaLeaf className="me-2" /> EcoImpulso
            </h5>
            <p className="small mt-3 opacity-85">
              Transformando el Cerro Verde a través de acciones colectivas y recompensas sostenibles. ¡Cada ecopunto cuenta!
            </p>
          </div>

          {/* Columna 2: Enlaces Rápidos (Igual que el primero) */}
          <div className="col-md-2 mb-4">
            <h6 className="text-uppercase fw-bold mb-3 text-white">Mapa del Sitio</h6>
            <ul className="list-unstyled">
              <li className="mb-2"><a href="/" className="text-white text-decoration-none opacity-85 hover-opacity-100">Inicio</a></li>
              <li className="mb-2"><a href="/ranking" className="text-white text-decoration-none opacity-85">Ranking</a></li>
              <li className="mb-2"><a href="/sobre-nosotros" className="text-white text-decoration-none opacity-85">Nosotros</a></li>
            </ul>
          </div>

          {/* Columna 3: Contacto (Igual que el primero) */}
          <div className="col-md-4 mb-4">
            <h6 className="text-uppercase fw-bold mb-3 text-white">Contacto</h6>
            <p className="small opacity-90 mb-2">
              <FaMapMarkerAlt className="me-2" style={{ color: '#74c69d' }} /> Tulancingo de Bravo, Hidalgo
            </p>
            <p className="small opacity-90 mb-2">
              <FaEnvelope className="me-2" style={{ color: '#74c69d' }} /> ecoimpulso@gmail.com
            </p>
          </div>
        </div>

        {/* Línea divisoria sutil */}
        <hr style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }} />

        <div className="row align-items-center mt-3">
          <div className="col-md-7 small opacity-30">
            © 2026 EcoImpulso. Todos los derechos reservados.
          </div>
          <div className="col-md-5 text-end">
            <a href="#" className="text-white me-3 opacity-75"><FaFacebook size={20} /></a>
            <a href="#" className="text-white opacity-75"><FaInstagram size={20} /></a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;