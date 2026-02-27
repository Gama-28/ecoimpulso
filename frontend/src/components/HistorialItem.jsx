import React from 'react';
import { FaCheckCircle, FaLeaf, FaRecycle, FaTree } from 'react-icons/fa';

function HistorialItem({ actividad }) {
  // Función para elegir el icono según el tipo de actividad
  const getIcon = (tipo) => {
    switch(tipo?.toLowerCase()) {
      case 'reciclaje': return <FaRecycle className="text-success" />;
      case 'reforestacion': return <FaTree className="text-primary" />;
      default: return <FaLeaf className="text-success" />;
    }
  };

  return (
    <div className="d-flex align-items-center p-3 mb-3 bg-white shadow-sm border-start border-4 border-success" 
         style={{ borderRadius: '15px', transition: 'transform 0.2s' }}>
      
      {/* Icono de Categoría */}
      <div className="rounded-circle bg-light d-flex align-items-center justify-content-center me-3" 
           style={{ width: '50px', height: '50px', fontSize: '1.2rem' }}>
        {getIcon(actividad.tipo)}
      </div>
      
      {/* Detalles de la Misión */}
      <div className="flex-grow-1">
        <h6 className="mb-0 fw-bold text-dark">{actividad.titulo}</h6>
        <div className="d-flex align-items-center mt-1">
          <small className="text-muted me-3">
            📅 {new Date(actividad.fecha).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })}
          </small>
          <span className="badge bg-opacity-10 text-success fw-bold" style={{ backgroundColor: '#e8f5e9', fontSize: '0.7rem' }}>
            VERIFICADA <FaCheckCircle size={10} />
          </span>
        </div>
      </div>

      {/* Recompensa Visual */}
      <div className="text-end ms-3">
        <div className="fw-bold text-success" style={{ fontSize: '1.2rem' }}>
          +{actividad.puntos_recompensa}
        </div>
        <small className="text-muted fw-semibold">PUNTOS</small>
      </div>
    </div>
  );
}

export default HistorialItem;