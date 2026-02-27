import { useState, useEffect } from 'react';
import axios from 'axios';
import RankingPuntos from '../components/RankingPuntos';
import { FaCalendarAlt, FaHistory } from 'react-icons/fa';

function RankingPage() {
  const [ranking, setRanking] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modoHistorico, setModoHistorico] = useState(false);
  const [filtro, setFiltro] = useState({ 
    mes: new Date().getMonth() + 1, 
    anio: 2026 
  }); 

  const meses = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

useEffect(() => {
  const cargarDatos = async () => {
    // ESTE ES EL MURO: Si no es modo histórico y el mes no está listo, NO HAGAS NADA
    if (!modoHistorico && (!filtro.mes || filtro.mes === 'undefined')) {
        console.log("Petición bloqueada para evitar datos fantasmas");
        return;
    }

    setLoading(true);
    try {
      const url = "http://localhost:3000/api/auth/ranking";
      const params = !modoHistorico ? { mes: filtro.mes, anio: filtro.anio } : {};

      console.log("Enviando petición oficial:", params); // Verás esto una sola vez
      const res = await axios.get(url, { params });
      setRanking(res.data); 
    } catch (err) {
      console.error("Error al cargar", err);
    } finally {
      setLoading(false);
    }
  };
  cargarDatos();
}, [filtro.mes, modoHistorico]); // Solo reacciona a cambios reales

  return (
    <div className="container mt-5 pt-5">
      <div className="text-center mb-5">
        <h2 className="fw-bold display-5" style={{ color: '#1b4332' }}>🏆 Ranking de Eco-Líderes</h2>
        <p className="text-muted fs-5">Reconocimiento al impacto ambiental en el campus.</p>
      </div>

      <div className="d-flex justify-content-center flex-wrap gap-3 mb-5">
        <div className="input-group" style={{ maxWidth: '300px' }}>
          <span className="input-group-text bg-white border-end-0"><FaCalendarAlt className="text-success"/></span>
          <select 
            className="form-select border-start-0 shadow-none" 
            value={filtro.mes}
            disabled={modoHistorico}
            onChange={(e) => {
                setModoHistorico(false); // Apaga histórico al elegir mes
                setFiltro({...filtro, mes: e.target.value});
            }}
          >
            {meses.map((m, i) => <option key={i+1} value={i+1}>{m}</option>)}
          </select>
        </div>

        <button 
          className={`btn rounded-pill px-4 fw-bold shadow-sm ${modoHistorico ? 'btn-success' : 'btn-outline-success'}`}
          onClick={() => setModoHistorico(!modoHistorico)}
        >
          <FaHistory className="me-2" /> {modoHistorico ? "Viendo Histórico" : "Ver Histórico"}
        </button>
      </div>

      <div className="row justify-content-center">
        <div className="col-md-8">
          {loading ? (
            <div className="text-center p-5">
              <div className="spinner-border text-success" role="status"></div>
            </div>
          ) : ranking.length === 0 ? (
            <div className="text-center p-5 bg-white rounded shadow-sm border animate__animated animate__fadeIn">
              <span style={{ fontSize: '50px' }}>🌿</span>
              <h4 className="fw-bold mt-3" style={{ color: '#1b4332' }}>¡Pizarra Limpia!</h4>
              <p className="text-muted">Aún no hay ecopuntos registrados en este periodo.</p>
              <small className="text-success fw-bold">¡Sé el primero en liderar el campus Tulancingo!</small>
            </div>
          ) : (
            <RankingPuntos usuarios={ranking} />
          )}
        </div>
      </div>
    </div>
  );
}

export default RankingPage;