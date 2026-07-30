import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation } from 'swiper/modules';
import Swal from 'sweetalert2'; // Asegúrate de tenerlo instalado
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

import { 
  FaUsers, FaClock, FaGift, FaLeaf, FaHistory, 
  FaCheckCircle, FaTimesCircle, FaPlusCircle, 
  FaUsersCog, FaUserShield, FaUserEdit 
} from 'react-icons/fa'; 

import DashboardStats from '../components/DashboardStats';
import ActivityCard from '../components/ActivityCard';

function Home() {
  const [datos, setDatos] = useState({ id_usuario: null, nombre: '', puntos: 0, actividades: 0 });
  const [todasActividades, setTodasActividades] = useState([]);
  const [rol, setRol] = useState(null); 
  const [verDetalleUsuarios, setVerDetalleUsuarios] = useState(false);
  const [verDetalleBitacora, setVerDetalleBitacora] = useState(false);
  const [adminStats, setAdminStats] = useState({
    total_usuarios: 0,
    evidencias_pendientes: 0,
    entregas_pendientes: 0,
    impacto_puntos: 0
  });
  
  const [bitacora, setBitacora] = useState([]);
  const [listaUsuarios, setListaUsuarios] = useState([]); // Nuevo: Estado para Super Admin

  const token = localStorage.getItem("token");
  

const cargarDatosSuperAdmin = async () => {
  try {
    const res = await axios.get("http://localhost:3000/api/superadmin/usuarios", {
      headers: { Authorization: `Bearer ${token}` }
    });
    // Si llega aquí, todo bien
    setListaUsuarios(res.data);
  } catch (err) {
    console.error("Error capturado en el frontend:", err);
    // Ponemos una lista vacía para que la tabla no se quede "congelada"
    setListaUsuarios([]); 
    
    // Si es error 500, es problema del servidor
    if (err.response?.status === 500) {
      console.warn("⚠️ El servidor falló (Error 500). Revisa la terminal de Node.js");
    }
  }
};
  const handleCambioRol = async (idDestino, nuevoRol) => {
    const accionTexto = nuevoRol === 1 ? "ASCENDER a Administrador" : "DEGRADAR a Usuario";
    
    const confirmacion = await Swal.fire({
      title: '¿Confirmar cambio de rango?',
      text: `Vas a ${accionTexto} al usuario #${idDestino}`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#2d6a4f',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, ejecutar',
      cancelButtonText: 'Cancelar'
    });

    if (confirmacion.isConfirmed) {
      try {
       await axios.put("http://localhost:3000/api/superadmin/cambiar-rol", 
  { 
    id_usuario_destino: Number(idDestino), // Aseguramos que sea número
    nuevo_rol: Number(nuevoRol) 
  },
  { headers: { Authorization: `Bearer ${token}` } }
);
        Swal.fire("¡Éxito!", "El rol ha sido actualizado y registrado.", "success");
        cargarDatosSuperAdmin(); // Recargar la tabla
        
        // Recargar bitácora para ver el cambio reflejado inmediatamente
        const resBitacora = await axios.get("http://localhost:3000/api/auth/admin/auditoria", {
          headers: { Authorization: `Bearer ${token}` }
        });
        setBitacora(resBitacora.data);
        
      } catch (err) {
        Swal.fire("Error", "No se pudo realizar el cambio.", "error");
      }
    }
  };

  const handleEliminarUsuarioAdmin = async (id) => {
  const confirmacion = await Swal.fire({
    title: '¿Eliminar usuario definitivamente?',
    text: `Se borrará el usuario #${id} y todos sus registros asociados. Esta acción no se puede deshacer.`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#3085d6',
    confirmButtonText: 'Sí, borrar registro',
    cancelButtonText: 'Cancelar'
  });

  if (confirmacion.isConfirmed) {
    try {
      // Usamos la ruta que crearemos en el backend
      await axios.delete(`http://localhost:3000/api/superadmin/usuarios/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      Swal.fire('¡Eliminado!', 'El usuario ha sido borrado de la base de datos.', 'success');
      
      // RECARGAMOS LOS DATOS: Esto hará que el contador baje de 6 a 5 o 4
      cargarDatosSuperAdmin(); 
      
    } catch (err) {
      console.error(err);
      Swal.fire('Error', 'No se pudo eliminar el usuario. Revisa la consola.', 'error');
    }
  }
};

useEffect(() => {
  const cargarTodo = async () => {
    try {
      // 1. Cargar Perfil
      const resPerfil = await axios.get("http://localhost:3000/api/auth/perfil", {
        headers: { Authorization: `Bearer ${token}` }
      });

 // 1. Forzamos que ambos sean números reales
const currentRol = Number(resPerfil.data.id_rol) || 0;
const rawId = resPerfil.data.id_usuario || resPerfil.data.id;
const currentId = Number(rawId) || 0; // Si rawId es nulo o texto raro, esto da 0 en lugar de NaN

setRol(currentRol);
setDatos({
  id_usuario: currentId,
  nombre: resPerfil.data.nombre || "Usuario", // Por si el nombre viene vacío
  puntos: Number(resPerfil.data.puntos_totales) || 0,
  actividades: 0
});

// DEBUG: Para que veas en la consola si el ID ya es un número sano
console.log("ID de usuario procesado:", currentId);

      // 2. Si es Admin (Rol 1), cargar todo lo de admin SIN preguntar por el ID
      if (currentRol === 1) {
        console.log("Cargando módulos de administrador...");
        
        // Stats
        const resStats = await axios.get("http://localhost:3000/api/auth/admin/stats", {
          headers: { Authorization: `Bearer ${token}` }
        });
        setAdminStats(resStats.data);

        // Bitácora
        const resBitacora = await axios.get("http://localhost:3000/api/auth/admin/auditoria", {
          headers: { Authorization: `Bearer ${token}` }
        });
        setBitacora(resBitacora.data);

        // Tabla de Usuarios (La función que quieres ver)
        cargarDatosSuperAdmin();
      }

      // 3. Actividades generales
      const resAct = await axios.get("http://localhost:3000/api/actividades");
      setTodasActividades(resAct.data);

      // 4. Mis actividades
      const resMisAct = await axios.get("http://localhost:3000/api/actividades/mis-actividades", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDatos(prev => ({ ...prev, actividades: resMisAct.data.length || 0 }));

    } catch (err) {
      console.error("Error crítico en Home:", err.response?.data || err.message);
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

      {/* --- STATS DE ADMINISTRADOR --- */}
      {rol === 1 && (
        <div className="row g-4 mb-5 animate__animated animate__fadeIn">
          <div className="col-md-3">
            <div className="card border-0 shadow-sm p-3 text-center" style={{ borderRadius: '20px', background: '#f8f9fa' }}>
              <div className="text-success mb-2" style={{ fontSize: '2rem' }}><FaUsers /></div>
              <h6 className="text-uppercase small fw-bold text-muted">Comunidad</h6>
              <h2 className="fw-bold mb-0">{listaUsuarios.length}</h2>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card border-0 shadow-sm p-3 text-center" style={{ borderRadius: '20px', background: '#fff3cd' }}>
              <div className="text-warning mb-2" style={{ fontSize: '2rem' }}><FaClock /></div>
              <h6 className="text-uppercase small fw-bold text-muted">Por Validar</h6>
              <h2 className="fw-bold mb-0 text-warning">{adminStats.evidencias_pendientes}</h2>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card border-0 shadow-sm p-3 text-center" style={{ borderRadius: '20px', background: '#d1e7dd' }}>
              <div className="text-success mb-2" style={{ fontSize: '2rem' }}><FaGift /></div>
              <h6 className="text-uppercase small fw-bold text-muted">Por Entregar</h6>
              <h2 className="fw-bold mb-0 text-success">{adminStats.entregas_pendientes}</h2>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card border-0 shadow-sm p-3 text-center" style={{ borderRadius: '20px', background: '#2d6a4f', color: 'white' }}>
              <div className="mb-2" style={{ fontSize: '2rem' }}><FaLeaf /></div>
              <h6 className="text-uppercase small fw-bold opacity-75">Eco Impacto</h6>
              <h2 className="fw-bold mb-0">{adminStats.impacto_puntos}</h2>
            </div>
          </div>
        </div>
      )}

      {/* --- STATS DE USUARIO --- */}
      {rol !== 1 && rol !== null && (
        <DashboardStats puntos={datos.puntos} actividadesCompletadas={datos.actividades} />
      )}
{/* --- SECCIÓN 1: GESTIÓN DE USUARIOS (SUPER ADMIN) --- */}
{rol === 1 && (
  <div className="mt-5 animate__animated animate__fadeInUp">
    {!verDetalleUsuarios ? (
      /* TARJETA RESUMEN USUARIOS */
      <div 
        className="card shadow-lg border-0 info-card-hover" 
        onClick={() => setVerDetalleUsuarios(true)}
        style={{ 
          borderRadius: '25px', 
          cursor: 'pointer', 
          background: 'white',
          transition: 'transform 0.3s ease'
        }}
      >
        <div className="card-body p-4 d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center">
            <div className="p-3 rounded-circle me-4" style={{ backgroundColor: '#d8f3dc', color: '#1b4332' }}>
              <FaUsersCog size={35} />
            </div>
            <div>
              <h3 className="fw-bold m-0" style={{ color: '#1b4332' }}>Gestión de Usuarios</h3>
              <p className="text-muted m-0">{listaUsuarios.length} miembros registrados</p>
            </div>
          </div>
          <span className="badge rounded-pill bg-success px-4 py-2 shadow-sm">Administrar →</span>
        </div>
      </div>
    ) : (
      /* TABLA DETALLADA USUARIOS */
      <div className="animate__animated animate__fadeIn">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h3 className="fw-bold m-0" style={{ color: '#1b4332' }}><FaUsersCog className="me-2"/> Control de Miembros</h3>
          <button className="btn btn-sm btn-outline-danger fw-bold px-4 rounded-pill" onClick={() => setVerDetalleUsuarios(false)}>
            Cerrar Panel
          </button>
        </div>
        <div className="card shadow-lg border-0" style={{ borderRadius: '25px', overflow: 'hidden' }}>
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="bg-light">
                <tr>
                  <th className="ps-4">ID</th>
                  <th>Usuario</th>
                  <th>Correo</th>
                  <th>Rango</th>
                  <th className="text-end pe-4">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {listaUsuarios.map((u) => (
  <tr key={u.id}>
    <td className="ps-4 text-muted">#{u.id}</td>
    <td className="fw-bold">{u.nombre}</td>
    <td className="text-muted">{u.correo || u.email}</td>
    <td>
      <span className={`badge rounded-pill ${u.id_rol === 1 ? 'bg-success' : 'bg-light text-dark border'}`}>
        {u.id_rol === 1 ? 'ADMINISTRADOR' : 'USUARIO'}
      </span>
    </td>
    <td className="text-end pe-4">
      {/* Verificamos que no se pueda borrar a sí mismo ni al Super Admin ID 1 */}
      {u.id !== 1 && u.id !== datos.id_usuario ? (
        <div className="d-flex justify-content-end gap-2">
          {/* Botón de Cambio de Rol */}
          <button 
            className={`btn btn-sm fw-bold px-3 shadow-sm ${u.id_rol === 1 ? 'btn-outline-danger' : 'btn-outline-success'}`} 
            onClick={() => handleCambioRol(u.id, u.id_rol === 1 ? 2 : 1)}
            title={u.id_rol === 1 ? "Degradar a Usuario" : "Ascender a Admin"}
          >
            {u.id_rol === 1 ? '⬇️ Degradar' : '⬆️ Ascender'}
          </button>

          {/* BOTÓN DE ELIMINAR REGISTRO */}
          <button 
            className="btn btn-sm btn-outline-secondary shadow-sm"
            onClick={() => handleEliminarUsuarioAdmin(u.id)}
            title="Eliminar usuario permanentemente"
          >
            🗑️
          </button>
        </div>
      ) : (
        <span className="badge bg-dark px-3 shadow-sm">SUPER ADMIN</span>
      )}
    </td>
  </tr>
))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    )}
  </div>
)}

{/* --- SECCIÓN 2: BITÁCORA / ACTIVIDADES --- */}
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
    /* BITÁCORA DESPLEGABLE */
    !verDetalleBitacora ? (
      <div 
        className="card shadow-sm border-0 info-card-hover" 
        onClick={() => setVerDetalleBitacora(true)}
        style={{ borderRadius: '20px', cursor: 'pointer', background: '#f8f9fa' }}
      >
        <div className="card-body p-4 d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center text-muted">
            <FaHistory className="me-3" size={24} />
            <span>Haz clic para ver los últimos {bitacora.length} movimientos de administración</span>
          </div>
          <button className="btn btn-sm btn-dark rounded-pill px-3">Ver registros</button>
        </div>
      </div>
    ) : (
      <div className="card shadow-sm border-0 overflow-hidden animate__animated animate__fadeIn" style={{ borderRadius: '20px' }}>
        <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center py-3">
          <span className="fw-bold">Registros del Sistema</span>
          <button className="btn btn-sm btn-light rounded-pill fw-bold" onClick={() => setVerDetalleBitacora(false)}>Ocultar Bitácora</button>
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="bg-light text-muted small text-uppercase">
              <tr>
                <th className="ps-4">#</th>
                <th>👤 Administrador</th>
                <th>📝 Acción</th>
                <th className="text-end pe-4">📅 Fecha</th>
              </tr>
            </thead>
            <tbody>
              {bitacora.map((item, index) => (
                <tr key={item.id_log || index}>
                  <td className="ps-4 text-muted small">{index + 1}</td>
                  <td className="fw-bold text-secondary">{item.admin_nombre}</td>
                  <td>
                    {item.tipo === 'crear' && <FaPlusCircle className="text-primary me-2" />}
                    {item.tipo === 'aprobar' && <FaCheckCircle className="text-success me-2" />}
                    {item.tipo === 'rechazar' && <FaTimesCircle className="text-danger me-2" />}
                    {item.tipo === 'tienda' && <FaGift className="text-info me-2" />}
                    {item.accion_texto}
                  </td>
                  <td className="text-end pe-4 text-muted small">{new Date(item.fecha).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  ) : (
    /* CARRUSEL PARA USUARIOS */
    <Swiper
      spaceBetween={30}
      autoplay={{ delay: 3500 }}
      pagination={{ clickable: true }}
      modules={[Autoplay, Pagination, Navigation]}
      breakpoints={{ 768: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } }}
      className="pb-5"
    >
      {todasActividades.map(act => (
        <SwiperSlide key={act.id_actividad}><ActivityCard actividad={act} /></SwiperSlide>
      ))}
    </Swiper>
  )}
</div>
    </div>
  );
}

export default Home;