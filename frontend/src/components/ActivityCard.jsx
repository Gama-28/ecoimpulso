import React from 'react';
import { Link } from 'react-router-dom';

function ActivityCard({ actividad }) {
  return (
    <div className="card h-100 border-0 shadow-sm" style={{ borderRadius: '20px', overflow: 'hidden' }}>
      <div style={{ height: '180px', backgroundColor: '#e8f5e9', display: 'flex', alignItems: 'center', justifyCenter: 'center' }}>
        {/* Aquí podrías poner una imagen real de la DB */}
        <span style={{ fontSize: '4rem' }}>{actividad.tipo === 'Reciclaje' ? '♻️' : '🌳'}</span>
      </div>
      <div className="card-body">
        <h5 className="card-title fw-bold">{actividad.titulo}</h5>
        <p className="card-text text-muted small">{actividad.descripcion?.substring(0, 80)}...</p>
        <div className="d-flex justify-content-between align-items-center mt-3">
          <span className="badge rounded-pill bg-success-soft text-success" style={{ backgroundColor: '#e8f5e9' }}>
            +{actividad.puntos_recompensa} pts
          </span>
          <Link to={`/actividades`} className="btn btn-success btn-sm rounded-pill px-3">
            Ver más
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ActivityCard;