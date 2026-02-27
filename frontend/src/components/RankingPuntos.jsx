import React from 'react';
import { FaTrophy, FaMedal } from 'react-icons/fa';

function RankingPuntos({ usuarios }) {
  // Si la lista está vacía, no renderizamos nada (el padre mostrará el mensaje)
  if (!usuarios || usuarios.length === 0) return null;

  return (
    <div className="card border-0 shadow-sm p-4 animate__animated animate__fadeIn" style={{ borderRadius: '25px' }}>
      <h4 className="fw-bold mb-4 d-flex align-items-center" style={{ color: '#1b4332' }}>
        <FaTrophy className="me-2 text-warning" /> Top Eco-Líderes
      </h4>
      <div className="list-group list-group-flush">
        {usuarios.map((user, index) => (
          <div key={index} className="list-group-item d-flex justify-content-between align-items-center border-0 px-0 py-3">
            <div className="d-flex align-items-center">
              <span className="fw-bold me-3 text-muted" style={{ width: '25px' }}>
                {index === 0 ? <FaMedal className="text-warning" size={20} /> :
                 index === 1 ? <FaMedal className="text-secondary" size={20} /> :
                 index === 2 ? <FaMedal style={{ color: '#cd7f32' }} size={20} /> :
                 `#${index + 1}`}
              </span>
              <span className="fw-semibold text-dark">{user.nombre}</span>
            </div>
            <span className="badge rounded-pill bg-success bg-opacity-10 text-success fw-bold p-2 px-3">
              {user.puntos_totales} pts
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default RankingPuntos;