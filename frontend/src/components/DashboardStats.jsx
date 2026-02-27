import React from 'react';

function DashboardStats({ puntos, actividadesCompletadas }) {
  // Cálculo de impacto: 0.1kg de PET por cada punto
  const impactoReciclaje = (puntos * 0.1).toFixed(1);

  return (
    <div className="row g-4 mb-5 mt-2">
      {/* Tarjeta de Puntos */}
      <div className="col-md-4">
        <div className="card h-100 border-0 shadow-sm text-center p-4" style={{ backgroundColor: '#e8f5e9', borderRadius: '20px' }}>
          <div className="fs-1 mb-2">🍃</div>
          <h6 className="text-muted fw-bold text-uppercase small">Ecopuntos Totales</h6>
          <h2 className="fw-bold text-success" style={{ fontSize: '2.5rem' }}>{puntos}</h2>
        </div>
      </div>

      {/* Tarjeta de Actividades */}
      <div className="col-md-4">
        <div className="card h-100 border-0 shadow-sm text-center p-4 text-white" style={{ backgroundColor: '#1b4332', borderRadius: '20px' }}>
          <div className="fs-1 mb-2">✅</div>
          <h6 className="text-white-50 fw-bold text-uppercase small">Misiones Logradas</h6>
          <h2 className="fw-bold" style={{ fontSize: '2.5rem' }}>{actividadesCompletadas}</h2>
        </div>
      </div>

      {/* Tarjeta de Impacto */}
      <div className="col-md-4">
        <div className="card h-100 border-0 shadow-sm text-center p-4" style={{ backgroundColor: '#f1f8f5', borderRadius: '20px' }}>
          <div className="fs-1 mb-2">🌎</div>
          <h6 className="text-muted fw-bold text-uppercase small">Impacto Ambiental</h6>
          <h2 className="fw-bold text-primary" style={{ fontSize: '2.5rem' }}>{impactoReciclaje} <span className="fs-4">kg</span></h2>
          <span className="text-muted small">PET gestionado</span>
        </div>
      </div>
    </div>
  );
}

export default DashboardStats;