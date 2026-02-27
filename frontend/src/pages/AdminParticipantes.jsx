import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaUsers, FaCalendarAlt, FaCheckCircle, FaTimesCircle, FaEnvelope } from 'react-icons/fa';

function AdminParticipantes() {
  const [actividades, setActividades] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const obtenerParticipantes = async () => {
      try {
        // Llamada a la nueva ruta que creamos en el Backend
        const res = await axios.get("http://localhost:3000/api/auth/admin/participantes-actividades");
        setActividades(res.data);
      } catch (err) {
        console.error("Error al cargar participantes", err);
      } finally {
        setLoading(false);
      }
    };
    obtenerParticipantes();
  }, []);

  if (loading) return (
    <div className="text-center p-5">
      <div className="spinner-border text-success" role="status"></div>
      <p className="mt-2 text-muted">Cargando gestión de campus...</p>
    </div>
  );

  return (
    <div className="container mt-5 pt-4">
      <h2 className="fw-bold mb-4" style={{ color: '#1b4332' }}>
        <FaUsers className="me-2" /> Control de Participantes
      </h2>

      {actividades.length === 0 ? (
        <div className="alert alert-info">No hay actividades con inscritos actualmente.</div>
      ) : (
        actividades.map((actividad) => (
          <div key={actividad.id} className="card border-0 shadow-sm mb-4" style={{ borderRadius: '15px' }}>
            {/* Encabezado de la Actividad (Estilo EcoImpulso) */}
            <div className="card-header bg-success text-white p-3 border-0" style={{ borderRadius: '15px 15px 0 0' }}>
              <h5 className="mb-1 fw-bold">{actividad.titulo}</h5>
              <small className="d-flex align-items-center opacity-75">
                <FaCalendarAlt className="me-2" /> 
                Publicado el: {new Date(actividad.fecha).toLocaleDateString()}
              </small>
            </div>

            {/* Lista de Participantes */}
            <div className="card-body p-4">
              <h6 className="fw-bold text-muted mb-3">Participantes inscritos:</h6>
              <div className="list-group list-group-flush">
                {actividad.participantes.map((p, index) => (
                  <div key={index} className="list-group-item d-flex justify-content-between align-items-center border-0 px-0 py-2">
                    <div className="d-flex flex-column">
                      <span className="fw-bold text-dark">{p.nombre}</span>
                      <small className="text-muted">
                        <FaEnvelope className="me-1" /> {p.correo}
                      </small>
                    </div>
                    
                    {/* Badge de Estatus (Aprobada / Sin Entrega) */}
                    <div>
                      {p.completada ? (
                        <span className="badge rounded-pill bg-success bg-opacity-10 text-success p-2 px-3 fw-bold">
                          <FaCheckCircle className="me-1" /> Aprobada
                        </span>
                      ) : (
                        <span className="badge rounded-pill bg-secondary bg-opacity-10 text-secondary p-2 px-3 fw-bold">
                          <FaTimesCircle className="me-1" /> Sin entrega
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default AdminParticipantes;