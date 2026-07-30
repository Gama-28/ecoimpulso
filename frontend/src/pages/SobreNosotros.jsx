import React from 'react';
import { FaLeaf, FaUsers, FaBullseye, FaHistory } from 'react-icons/fa';

const SobreNosotros = () => {
  return (
    <div className="container mt-5 pt-5 pb-5">
      {/* SECCIÓN 1: CABECERA */}
      <div className="text-center mb-5 animate__animated animate__fadeIn">
        <h1 className="display-4 fw-bold" style={{ color: '#1b4332' }}>Nuestra Misión Verde</h1>
        <p className="lead text-muted mx-auto" style={{ maxWidth: '700px' }}>
          EcoImpulso nació como un sueño para transformar la relación de los ciudadanos con su entorno natural, empezando por el corazón de nuestra región: Cerro Verde.
        </p>
      </div>

      {/* SECCIÓN 2: MISIÓN Y VISIÓN */}
      <div className="row g-4 mb-5">
        <div className="col-md-6">
          <div className="card h-100 border-0 shadow-sm p-4 text-center" style={{ borderRadius: '20px' }}>
            <div className="bg-success bg-opacity-10 rounded-circle d-inline-block p-3 mb-3 mx-auto">
              <FaBullseye className="text-success fs-2" />
            </div>
            <h3 className="fw-bold">Nuestra Misión</h3>
            <p className="text-muted">
              Impulsar la participación ciudadana activa mediante un sistema de incentivos que recompense acciones ecológicas reales, logrando un impacto medible en la conservación de áreas verdes.
            </p>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card h-100 border-0 shadow-sm p-4 text-center" style={{ borderRadius: '20px' }}>
            <div className="bg-success bg-opacity-10 rounded-circle d-inline-block p-3 mb-3 mx-auto">
              <FaLeaf className="text-success fs-2" />
            </div>
            <h3 className="fw-bold">Nuestra Visión</h3>
            <p className="text-muted">
              Convertirnos en la plataforma líder de sostenibilidad en la región, creando una comunidad de "Eco-Líderes" comprometidos con un futuro más limpio y consciente.
            </p>
          </div>
        </div>
      </div>

      {/* SECCIÓN 3: LA HISTORIA (LINEA DE TIEMPO) */}
      <div className="bg-light p-5 rounded-4 shadow-sm mb-5">
        <h2 className="text-center fw-bold mb-5"><FaHistory className="me-2 text-success"/> El Camino de EcoImpulso</h2>
        <div className="row justify-content-center">
          <div className="col-md-10">
            <div className="border-start border-success border-4 ps-4 ms-2">
              <div className="mb-4 position-relative">
                <span className="position-absolute start-0 translate-middle bg-success rounded-circle" style={{width: '15px', height: '15px', marginLeft: '-24px'}}></span>
                <h5 className="fw-bold text-success">El Origen - 2025</h5>
                <p>Identificamos la necesidad de proteger Cerro Verde debido al aumento de residuos sólidos en sus senderos.</p>
              </div>
              <div className="mb-4 position-relative">
                <span className="position-absolute start-0 translate-middle bg-success rounded-circle" style={{width: '15px', height: '15px', marginLeft: '-24px'}}></span>
                <h5 className="fw-bold text-success">El Desarrollo - 2026</h5>
                <p>Lanzamiento de la plataforma digital para conectar a ciudadanos con actividades de impacto ambiental.</p>
              </div>
              <div className="position-relative">
                <span className="position-absolute start-0 translate-middle bg-success rounded-circle" style={{width: '15px', height: '15px', marginLeft: '-24px'}}></span>
                <h5 className="fw-bold text-success">Hoy</h5>
                <p>Estamos formando una red de usuarios activos trabajando por una comunidad más sostenible.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SobreNosotros;