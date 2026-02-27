import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
// Añadimos FaHistory para el icono de la bitácora
import { FaUsers, FaClock, FaGift, FaLeaf, FaHistory, FaCheckCircle, FaTimesCircle, FaEdit, FaPlusCircle } from 'react-icons/fa'; 

import DashboardStats from '../components/DashboardStats';
import ActivityCard from '../components/ActivityCard';

function Home() {
  const [datos, setDatos] = useState({ nombre: '', puntos: 0, actividades: 0 });
  const [todasActividades, setTodasActividades] = useState([]);
  const [rol, setRol] = useState(null); 
  const [adminStats, setAdminStats] = useState({
    total_usuarios: 0,
    evidencias_pendientes: 0,
    entregas_pendientes: 0,
    impacto_puntos: 0
  });
  
  // NUEVO: Estado para almacenar los registros de la bitácora
  const [bitacora, setBitacora] = useState([]);

  const token = localStorage.getItem("token");

  useEffect(() => {
    const cargarTodo = async () => {
      try {
        const resPerfil = await axios.get("http://localhost:3000/api/auth/perfil", {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        const currentRol = resPerfil.data.id_rol; 
        setRol(currentRol);
        setDatos(prev => ({ ...prev, nombre: resPerfil.data.nombre, puntos: resPerfil.data.puntos_totales || 0 }));

        if (currentRol === 1) {
          // 1. Cargamos estadísticas globales
          const resStats = await axios.get("http://localhost:3000/api/auth/admin/stats", {
            headers: { Authorization: `Bearer ${token}` }
          });
          setAdminStats(resStats.data);

          // 2. NUEVO: Cargamos los datos de la bitácora de auditoría
          const resBitacora = await axios.get("http://localhost:3000/api/auth/admin/auditoria", {
            headers: { Authorization: `Bearer ${token}` }
          });
          setBitacora(resBitacora.data);
        }

        const resAct = await axios.get("http://localhost:3000/api/actividades");
        setTodasActividades(resAct.data);

        const resMisActividades = await axios.get("http://localhost:3000/api/actividades/mis-actividades", {
          headers: { Authorization: `Bearer ${token}` }
        });
        setDatos(prev => ({ ...prev, actividades: resMisActividades.data.length || 0 }));

      } catch (err) {
        console.error("Error al sincronizar Home:", err);
      }
    };

    if (token) cargarTodo();
  }, [token]);

  return (
    <div className="container mt-5 pt-3">
      <h1 className="fw-bold display-5 mb-1" style={{ color: '#1b4332' }}>
        ¡Bienvenid@ {datos.nombre || 'Eco-Líder'}!
      </h1>
      <p className="text-muted fs-5 mb-4">
        {rol === 1 ? 'Resumen operativo de la plataforma:' : 'Tu impacto en EcoImpulso hoy:'}
      </p>

      {/* --- VISTA PARA ADMINISTRADOR (id_rol 1) --- */}
      {rol === 1 && (
        <div className="row g-4 mb-5 animate__animated animate__fadeIn">
          {/* Tarjetas de Stats que ya tenías */}
          <div className="col-md-3">
            <div className="card border-0 shadow-sm p-3 text-center" style={{ borderRadius: '20px', background: '#f8f9fa' }}>
              <div className="text-success mb-2" style={{ fontSize: '2rem' }}><FaUsers /></div>
              <h6 className="text-uppercase small fw-bold text-muted">Comunidad</h6>
              <h2 className="fw-bold mb-0">{adminStats.total_usuarios}</h2>
              <small className="text-secondary">Usuarios registrados</small>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card border-0 shadow-sm p-3 text-center" style={{ borderRadius: '20px', background: '#fff3cd' }}>
              <div className="text-warning mb-2" style={{ fontSize: '2rem' }}><FaClock /></div>
              <h6 className="text-uppercase small fw-bold text-muted">Por Validar</h6>
              <h2 className="fw-bold mb-0 text-warning">{adminStats.evidencias_pendientes}</h2>
              <small className="text-secondary">Evidencias en espera</small>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card border-0 shadow-sm p-3 text-center" style={{ borderRadius: '20px', background: '#d1e7dd' }}>
              <div className="text-success mb-2" style={{ fontSize: '2rem' }}><FaGift /></div>
              <h6 className="text-uppercase small fw-bold text-muted">Por Entregar</h6>
              <h2 className="fw-bold mb-0 text-success">{adminStats.entregas_pendientes}</h2>
              <small className="text-secondary">Canjes pendientes</small>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card border-0 shadow-sm p-3 text-center" style={{ borderRadius: '20px', background: '#2d6a4f', color: 'white' }}>
              <div className="mb-2" style={{ fontSize: '2rem' }}><FaLeaf /></div>
              <h6 className="text-uppercase small fw-bold opacity-75">Eco Impacto</h6>
              <h2 className="fw-bold mb-0">{adminStats.impacto_puntos}</h2>
              <small className="opacity-75">Puntos totales generados</small>
            </div>
          </div>
        </div>
      )}

      {/* --- VISTA PARA USUARIO GENERAL --- */}
      {rol !== 1 && rol !== null && (
        <DashboardStats puntos={datos.puntos} actividadesCompletadas={datos.actividades} />
      )}

      {/* --- SECCIÓN INFERIOR: BITÁCORA (Admin) O CARRUSEL (Usuario) --- */}
      <div className="mt-5 pt-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h3 className="fw-bold m-0" style={{ color: '#1b4332' }}>
            {rol === 1 ? <><FaHistory className="me-2"/> Bitácora de Auditoría</> : 'Explora Actividades'}
          </h3>
          <Link to={rol === 1 ? "/admin" : "/actividades"} className="text-success text-decoration-none fw-bold">
            {rol === 1 ? "Ir al Centro de Mando →" : "Ver mapa →"}
          </Link>
        </div>

        {rol === 1 ? (
          /* NUEVO: Tabla de Bitácora Estilo Profesional */
          <div className="card shadow-sm border-0 overflow-hidden" style={{ borderRadius: '20px' }}>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="bg-light">
                  <tr>
                    <th className="ps-4">#</th>
                    <th>👤 Administrador</th>
                    <th>📝 Acción realizada</th>
                    <th className="text-end pe-4">📅 Fecha</th>
                  </tr>
                </thead>
                <tbody>
                  {bitacora.length === 0 ? (
                    <tr><td colSpan="4" className="text-center py-4 text-muted">No hay acciones registradas aún.</td></tr>
                  ) : (
                    bitacora.map((item, index) => (
                      <tr key={item.id_log}>
                        <td className="ps-4 text-muted small">{index + 1}</td>
                        <td className="fw-bold">{item.admin_nombre}</td>
                        <td>
                          {item.tipo === 'crear' && <FaPlusCircle className="text-primary me-2" />}
                          {item.tipo === 'aprobar' && <FaCheckCircle className="text-success me-2" />}
                          {item.tipo === 'rechazar' && <FaTimesCircle className="text-danger me-2" />}
                          {item.tipo === 'editar' && <FaEdit className="text-warning me-2" />}
                          {item.accion_texto}
                        </td>
                        <td className="text-end pe-4 text-muted small">
                          {new Date(item.fecha).toLocaleDateString('es-MX', { 
                            day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' 
                          })}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* Carrusel Original para Usuarios */
          <Swiper
            spaceBetween={30}
            autoplay={{ delay: 3500, disableOnInteraction: false }}
            pagination={{ clickable: true }}
            navigation={true}
            modules={[Autoplay, Pagination, Navigation]}
            breakpoints={{
              640: { slidesPerView: 1 },
              768: { slidesPerView: 2 },
              1024: { slidesPerView: 3 },
            }}
            className="mySwiper pb-5"
          >
            {todasActividades.map(act => (
              <SwiperSlide key={act.id_actividad}>
                <ActivityCard actividad={act} />
              </SwiperSlide>
            ))}
          </Swiper>
        )}
      </div>
    </div>
  );
}

export default Home;