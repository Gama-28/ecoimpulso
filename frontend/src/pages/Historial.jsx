import { useEffect, useState } from "react";
import axios from "axios";
import { FaCheckCircle, FaClock, FaGift, FaLeaf, FaAward, FaShoppingBag } from "react-icons/fa";

function Historial() {
  const [canjes, setCanjes] = useState([]);
  const [actividades, setActividades] = useState([]);
  const [tabActiva, setTabActiva] = useState('actividades'); // Pestaña por defecto
  const token = localStorage.getItem("token");

  useEffect(() => {
    const cargarTodoElHistorial = async () => {
      try {
        // Ejecutamos ambas peticiones en paralelo para mayor velocidad
        const [resCanjes, resAct] = await Promise.allSettled([
          axios.get("http://localhost:3000/api/tienda/historial", {
            headers: { Authorization: `Bearer ${token}` }
          }),
          axios.get("http://localhost:3000/api/actividades/mis-actividades", {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);

        if (resCanjes.status === 'fulfilled') setCanjes(resCanjes.value.data);
        if (resAct.status === 'fulfilled') setActividades(resAct.value.data);

      } catch (err) {
        console.error("Error crítico al procesar el historial:", err);
      }
    };

    if (token) cargarTodoElHistorial();
  }, [token]);

  // Filtramos qué datos mostrar según la pestaña activa
  const logsAMostrar = tabActiva === 'actividades' ? actividades : canjes;

  return (
    <div className="container mt-5 pt-3" style={{ maxWidth: '900px' }}>
      <div className="text-center mb-4">
        <h2 className="fw-bold display-6" style={{ color: "#1b4332" }}>
          🏆 Mis Logros y Canjes
        </h2>
        <p className="text-muted">Gestiona tu impacto ambiental y tus recompensas obtenidas.</p>
      </div>

      {/* Selector de Pestañas Estilo UAEH */}
      <div className="d-flex justify-content-center mb-5 bg-light p-2 rounded-pill shadow-sm mx-auto" style={{ maxWidth: '450px' }}>
        <button 
          onClick={() => setTabActiva('actividades')}
          className={`btn rounded-pill px-4 py-2 w-50 fw-bold d-flex align-items-center justify-content-center transition-all ${tabActiva === 'actividades' ? 'btn-success shadow' : 'text-muted border-0'}`}
        >
          <FaAward className="me-2" /> Misiones
        </button>
        <button 
          onClick={() => setTabActiva('canjes')}
          className={`btn rounded-pill px-4 py-2 w-50 fw-bold d-flex align-items-center justify-content-center transition-all ${tabActiva === 'canjes' ? 'btn-success shadow' : 'text-muted border-0'}`}
        >
          <FaShoppingBag className="me-2" /> Canjes
        </button>
      </div>

      <div className="row g-3">
        {logsAMostrar.length === 0 ? (
          <div className="text-center py-5 bg-white shadow-sm rounded-4 border">
            <p className="text-muted fs-5">Aún no hay registros en esta sección. ¡Sigue impulsando el cambio! 🌿</p>
          </div>
        ) : (
          logsAMostrar.map((log, index) => (
            <div key={`${tabActiva}-${log.id || index}`} 
                 className="col-12 border-0 shadow-sm p-3 mb-2 bg-white d-flex align-items-center justify-content-between flex-wrap flex-md-nowrap animate__animated animate__fadeIn" 
                 style={{ 
                   borderRadius: '20px', 
                   borderLeft: tabActiva === 'actividades' ? '6px solid #2d6a4f' : (log.entregado ? '6px solid #1b4332' : '6px solid #ffb703') 
                 }}>
              
              {/* Sección Izquierda: Icono e Info */}
              <div className="d-flex align-items-center">
                <div className={`rounded-circle p-3 me-3 d-flex align-items-center justify-content-center ${tabActiva === 'canjes' ? 'bg-danger bg-opacity-10 text-danger' : 'bg-success bg-opacity-10 text-success'}`} 
                     style={{ width: '60px', height: '60px' }}>
                  {tabActiva === 'canjes' ? <FaGift size={24} /> : <FaLeaf size={24} />}
                </div>
                <div>
                  <h6 className="mb-0 fw-bold text-dark">{log.titulo || (tabActiva === 'canjes' ? "Premio Canjeado" : "Actividad Ecológica")}</h6>
                  <small className="text-muted d-block">
                    📅 {log.fecha ? new Date(log.fecha).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Reciente'}
                  </small>
                </div>
              </div>

              {/* Sección Central: Solo para Canjes */}
              {tabActiva === 'canjes' && (
                <div className="my-3 my-md-0 px-md-4 text-center">
                  {!log.entregado && log.clave_entrega ? (
                    <div className="px-3 py-1 bg-dark text-white rounded-3 shadow-sm" style={{ letterSpacing: '2px' }}>
                      <small className="d-block text-white-50 fw-bold" style={{ fontSize: '10px' }}>CLAVE:</small>
                      <span className="fw-bold fs-5">{log.clave_entrega}</span>
                    </div>
                  ) : (
                    <span className="text-muted small italic">{log.entregado ? "Canje completado" : "---"}</span>
                  )}
                </div>
              )}

              {/* Sección Derecha: Puntos y Estado */}
              <div className="text-end d-flex d-md-block align-items-center gap-3">
                <div className={`fw-bold fs-4 ${tabActiva === 'canjes' ? 'text-danger' : 'text-success'}`}>
                  {tabActiva === 'actividades' ? `+${log.puntos}` : `-${log.puntos}`}
                </div>
                <span className={`badge rounded-pill px-3 py-2 d-flex align-items-center gap-1 ${tabActiva === 'actividades' || log.entregado ? 'bg-success' : 'bg-warning text-dark'}`}>
                  {tabActiva === 'actividades' ? <><FaCheckCircle /> Completada</> : (log.entregado ? <><FaCheckCircle /> Entregado</> : <><FaClock /> Pendiente</>)}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="mt-5 p-4 bg-success bg-opacity-10 rounded-4 border border-success border-opacity-25 text-center shadow-sm">
        <p className="small mb-0 text-success fw-semibold">
          {tabActiva === 'actividades' 
            ? "💡 Las misiones aparecen aquí una vez que el administrador valida tu evidencia."
            : "📌 Importante: Muestra tu Clave de Entrega al administrador para recibir tu premio físico."}
        </p>
      </div>
    </div>
  );
}

export default Historial;