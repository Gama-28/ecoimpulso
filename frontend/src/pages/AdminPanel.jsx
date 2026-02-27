import { useState, useEffect } from "react";
import axios from "axios";
import Swal from 'sweetalert2';
import confetti from 'canvas-confetti';
import { FaUsers, FaCalendarAlt, FaEnvelope, FaCheckCircle, FaTimesCircle, FaTrophy, FaLeaf, FaClock, FaGift } from 'react-icons/fa';

function AdminPanel() {
  const [tab, setTab] = useState("misiones");
  const [recompensas, setRecompensas] = useState([]);
  const [evidencias, setEvidencias] = useState([]);
  const [actividades, setActividades] = useState([]); 
  const [historial, setHistorial] = useState([]);
  const [participantesActividad, setParticipantesActividad] = useState([]);
  const [stats, setStats] = useState({
    total_alumnos: 0,
    evidencias_pendientes: 0,
    entregas_pendientes: 0,
    impacto_puntos: 0
  });
  const token = localStorage.getItem("token");

  // Estados de formularios
  const [formMision, setFormMision] = useState({ 
    titulo: "", descripcion: "", puntos_recompensa: 10, 
    modalidad: "individual", limite_participantes: 20,
    fecha_publicacion: "", hora_actividad: "", lugar: "" 
  });

  const [formTienda, setFormTienda] = useState({ 
    nombre: "", descripcion: "", costo_puntos: 100, stock: 10 
  });

  // --- EFECTO UNIFICADO DE CARGA DE DATOS ---
  useEffect(() => {
    if (!token) return;

    // Cargar estadísticas globales (KPIs) siempre que cambie la pestaña principal
    const cargarStats = () => {
      axios.get("http://localhost:3000/api/auth/admin/stats", {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(res => setStats(res.data))
      .catch(err => console.error("Error al cargar stats:", err));
    };

    if (tab === "misiones") {
      cargarStats();
      axios.get("http://localhost:3000/api/actividades").then(res => setActividades(res.data));
    } else if (tab === "tienda") {
      axios.get("http://localhost:3000/api/tienda").then(res => setRecompensas(res.data));
    } else if (tab === "validaciones") {
      axios.get("http://localhost:3000/api/actividades/pendientes", {
        headers: { Authorization: `Bearer ${token}` }
      }).then(res => setEvidencias(res.data));
    } else if (tab === "entregas") {
      axios.get("http://localhost:3000/api/tienda/historial-admin", {
        headers: { Authorization: `Bearer ${token}` }
      }).then(res => setHistorial(res.data));
    } else if (tab === "participantes") {
      axios.get("http://localhost:3000/api/auth/admin/participantes-actividades", {
        headers: { Authorization: `Bearer ${token}` }
      }).then(res => setParticipantesActividad(res.data));
    }
  }, [tab, token]);

  // --- FUNCIONES DE GESTIÓN ---

  const revisarEvidencia = async (id_evidencia, estado, puntos, id_usuario) => {
    try {
      await axios.post("http://localhost:3000/api/actividades/validar", 
        { id_evidencia, estado, puntos, id_usuario }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (estado === 'aprobado') {
        confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 }, colors: ['#2d6a4f', '#52b788', '#95d5b2'] });
        Swal.fire({ title: "¡Puntos Otorgados! 🌿", icon: "success", confirmButtonColor: '#2d6a4f' });
        
        // Actualizar estadísticas inmediatamente tras aprobar
        const resStats = await axios.get("http://localhost:3000/api/auth/admin/stats", {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStats(resStats.data);
      }
      setEvidencias(evidencias.filter(ev => ev.id_evidencia !== id_evidencia));
    } catch (error) { Swal.fire("Error", "Fallo al validar.", "error"); }
  };

  const validarEntregaConClave = async (id_canje, claveCorrecta) => {
    const { value: claveIngresada } = await Swal.fire({
      title: 'Paso 1: Validar Clave 🔑',
      input: 'text',
      inputLabel: 'Ingresa la clave del alumno',
      showCancelButton: true,
      confirmButtonColor: '#2d6a4f'
    });

    if (claveIngresada && claveIngresada.toUpperCase() === claveCorrecta.toUpperCase()) {
      const { value: file } = await Swal.fire({
        title: 'Paso 2: Foto de Entrega 📸',
        text: 'Sube la foto con el alumno para finalizar',
        input: 'file',
        inputAttributes: { 'accept': 'image/*', 'aria-label': 'Subir foto' },
        showCancelButton: true,
        confirmButtonText: 'Finalizar Entrega',
        confirmButtonColor: '#2d6a4f'
      });

      if (file) {
        const formData = new FormData();
        formData.append('foto', file);
        try {
          await axios.put(`http://localhost:3000/api/tienda/confirmar-entrega-foto/${id_canje}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${token}` }
          });
          Swal.fire('¡Logro Completado!', 'Entrega guardada 🎁', 'success');
          
          // Refrescar historial y estadísticas
          const resH = await axios.get("http://localhost:3000/api/tienda/historial-admin", {
            headers: { Authorization: `Bearer ${token}` }
          });
          setHistorial(resH.data);
          const resS = await axios.get("http://localhost:3000/api/auth/admin/stats", {
            headers: { Authorization: `Bearer ${token}` }
          });
          setStats(resS.data);
        } catch (err) { Swal.fire('Error', 'No se pudo subir la foto', 'error'); }
      }
    } else if (claveIngresada) { Swal.fire('Error', 'Clave incorrecta', 'error'); }
  };

  const handleSubmitMision = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:3000/api/actividades/crear", formMision, {
        headers: { Authorization: `Bearer ${token}` }
      });
      Swal.fire("¡Éxito!", "Misión publicada 🌿", "success");
      const res = await axios.get("http://localhost:3000/api/actividades");
      setActividades(res.data);
      setFormMision({ titulo: "", descripcion: "", puntos_recompensa: 10, modalidad: "individual", limite_participantes: 20, fecha_publicacion: "", hora_actividad: "", lugar: "" });
    } catch (error) { Swal.fire("Error", "No se pudo crear.", "error"); }
  };

  const handleSubmitTienda = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:3000/api/tienda/crear", formTienda, {
        headers: { Authorization: `Bearer ${token}` }
      });
      Swal.fire("¡Éxito!", "Producto añadido 🎁", "success");
      setRecompensas([...recompensas, res.data.recompensa]);
      setFormTienda({ nombre: "", descripcion: "", costo_puntos: 100, stock: 10 });
    } catch (error) { Swal.fire("Error", "No se pudo crear.", "error"); }
  };

  const editarProducto = async (prod) => {
    const { value: formValues } = await Swal.fire({
      title: `Editar: ${prod.nombre}`,
      html: `<label>Nombre</label><input id="swal-nombre" class="swal2-input" value="${prod.nombre}">` +
            `<label>Stock</label><input id="swal-stock" type="number" class="swal2-input" value="${prod.stock}">` +
            `<label>Costo</label><input id="swal-costo" type="number" class="swal2-input" value="${prod.costo_puntos}">`,
      preConfirm: () => ({
        nombre: document.getElementById('swal-nombre').value,
        stock: document.getElementById('swal-stock').value,
        costo_puntos: document.getElementById('swal-costo').value
      })
    });
    if (formValues) {
      try {
        await axios.put(`http://localhost:3000/api/tienda/editar/${prod.id_recompensa}`, formValues, {
          headers: { Authorization: `Bearer ${token}` }
        });
        Swal.fire("¡Éxito!", "Actualizado", "success");
        const res = await axios.get("http://localhost:3000/api/tienda");
        setRecompensas(res.data);
      } catch (err) { Swal.fire("Error", "Error al editar.", "error"); }
    }
  };

  const editarActividad = async (act) => {
    const { value: formValues } = await Swal.fire({
      title: `Editar: ${act.titulo}`,
      html: `<label class="fw-bold">Lugar</label><input id="edit-lugar" class="swal2-input" value="${act.lugar || ''}">` +
            `<label class="fw-bold">Puntos</label><input id="edit-puntos" type="number" class="swal2-input" value="${act.puntos_recompensa}">` +
            `<label class="fw-bold">Cupo</label><input id="edit-cupo" type="number" class="swal2-input" value="${act.limite_participantes}">` +
            `<label class="fw-bold">Descripción</label><textarea id="edit-desc" class="swal2-textarea">${act.descripcion}</textarea>`,
      preConfirm: () => ({
        lugar: document.getElementById('edit-lugar').value,
        puntos_recompensa: document.getElementById('edit-puntos').value,
        limite_participantes: document.getElementById('edit-cupo').value,
        descripcion: document.getElementById('edit-desc').value
      })
    });
    if (formValues) {
      try {
        await axios.put(`http://localhost:3000/api/actividades/editar/${act.id_actividad}`, formValues, { headers: { Authorization: `Bearer ${token}` } });
        Swal.fire("¡Actualizado!", "Misión modificada.", "success");
        const res = await axios.get("http://localhost:3000/api/actividades");
        setActividades(res.data);
      } catch (err) { Swal.fire("Error", "No se pudo actualizar.", "error"); }
    }
  };

  const verImagenCompleta = (url, titulo) => {
    Swal.fire({ title: titulo, imageUrl: url, width: 'auto', showConfirmButton: false, showCloseButton: true });
  };

  return (
    <div className="container mt-4 pb-5">
      <h2 className="fw-bold mb-4" style={{ color: "#1b4332" }}>Centro de Mando ⚙️</h2>
      
      {/* MENÚ DE NAVEGACIÓN */}
      <div className="btn-group mb-4 shadow-sm w-100">
        <button className={`btn ${tab === 'misiones' ? 'btn-success' : 'btn-outline-success'}`} onClick={() => setTab("misiones")}>Actividades</button>
        <button className={`btn ${tab === 'participantes' ? 'btn-success' : 'btn-outline-success'}`} onClick={() => setTab("participantes")}>👥 Participantes</button>
        <button className={`btn ${tab === 'tienda' ? 'btn-success' : 'btn-outline-success'}`} onClick={() => setTab("tienda")}>Tienda</button>
        <button className={`btn ${tab === 'validaciones' ? 'btn-success' : 'btn-outline-success'}`} onClick={() => setTab("validaciones")}>🔔 Validaciones</button>
        <button className={`btn ${tab === 'entregas' ? 'btn-success' : 'btn-outline-success'}`} onClick={() => setTab("entregas")}>📦 Entregas</button>
      </div>

      

      {/* SECCIÓN MISIONES */}
      {tab === "misiones" && (
        <>
          <div className="card shadow p-4 border-0">
            <h4 className="text-success mb-3 fw-bold">Crear Nueva Actividad</h4>
            <form onSubmit={handleSubmitMision}>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label fw-bold">Título</label>
                  <input type="text" className="form-control bg-light border-0" value={formMision.titulo} onChange={(e) => setFormMision({...formMision, titulo: e.target.value})} required />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label fw-bold">Lugar</label>
                  <input type="text" className="form-control bg-light border-0" placeholder="Ej: Auditorio ICEA" value={formMision.lugar} onChange={(e) => setFormMision({...formMision, lugar: e.target.value})} required />
                </div>
              </div>
              <div className="mb-3">
                <label className="form-label fw-bold">Descripción</label>
                <textarea className="form-control bg-light border-0" value={formMision.descripcion} onChange={(e) => setFormMision({...formMision, descripcion: e.target.value})} required />
              </div>
              <div className="row bg-white p-3 rounded shadow-sm mb-3 mx-1 border">
                <div className="col-md-4 mb-3"><label className="fw-bold">📅 Fecha</label><input type="date" className="form-control" value={formMision.fecha_publicacion} onChange={(e) => setFormMision({...formMision, fecha_publicacion: e.target.value})} required /></div>
                <div className="col-md-4 mb-3"><label className="fw-bold">⏰ Hora</label><input type="time" className="form-control" value={formMision.hora_actividad} onChange={(e) => setFormMision({...formMision, hora_actividad: e.target.value})} required /></div>
                <div className="col-md-4 mb-3"><label className="fw-bold text-primary">💰 Puntos</label><input type="number" className="form-control" value={formMision.puntos_recompensa} onChange={(e) => setFormMision({...formMision, puntos_recompensa: e.target.value})} required /></div>
              </div>
              <button type="submit" className="btn btn-success w-100 rounded-pill fw-bold shadow-sm">Publicar Misión</button>
            </form>
          </div>
          <div className="card shadow p-4 border-0 mt-4">
            <h4 className="text-secondary mb-3 fw-bold">📋 Misiones Activas</h4>
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead><tr><th>Título</th><th>Lugar</th><th>Puntos</th><th>Cupo</th><th>Acción</th></tr></thead>
                <tbody>
                  {actividades.map(act => (
                    <tr key={act.id_actividad}>
                      <td className="fw-bold">{act.titulo}</td><td>{act.lugar}</td><td className="text-success">+{act.puntos_recompensa}</td>
                      <td>{act.inscritos}/{act.limite_participantes}</td>
                      <td><button className="btn btn-outline-primary btn-sm" onClick={() => editarActividad(act)}>✏️ Editar</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* SECCIÓN PARTICIPANTES */}
      {tab === "participantes" && (
        <div className="card shadow p-4 border-0 animate__animated animate__fadeIn">
          <h4 className="text-success mb-4 fw-bold">👥 Inscritos por Actividad</h4>
          {participantesActividad.length === 0 ? (
            <p className="text-muted text-center py-5">No hay alumnos inscritos aún. 🌿</p>
          ) : (
            <div className="row">
              {participantesActividad.map((act) => (
                <div key={act.id} className="col-12 mb-4">
                  <div className="card border-0 shadow-sm overflow-hidden" style={{ borderRadius: '15px' }}>
                    <div className="card-header bg-success text-white p-3 border-0 d-flex justify-content-between align-items-center">
                      <div><h5 className="mb-0 fw-bold">{act.titulo}</h5></div>
                      <span className="badge bg-white text-success rounded-pill px-3">{act.participantes.length} inscritos</span>
                    </div>
                    <div className="card-body bg-white p-4">
                      <div className="list-group list-group-flush">
                        {act.participantes.map((p, idx) => (
                          <div key={idx} className="list-group-item d-flex justify-content-between align-items-center border-0 px-0 py-2">
                            <div className="d-flex align-items-center">
                              <div className="bg-light p-2 rounded-circle me-3"><FaUsers className="text-success"/></div>
                              <div><span className="fw-bold d-block text-dark">{p.nombre}</span><small className="text-muted">{p.correo}</small></div>
                            </div>
                            <span className={`badge rounded-pill ${p.completada ? 'bg-success' : 'bg-secondary'} bg-opacity-10 ${p.completada ? 'text-success' : 'text-secondary'} fw-bold p-2 px-3`}>
                              {p.completada ? <FaCheckCircle /> : <FaTimesCircle />} {p.completada ? 'Aprobada' : 'Sin entrega'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SECCIÓN TIENDA */}
      {tab === "tienda" && (
        <>
          <div className="card shadow p-4 border-0 mb-4">
           <h3 className="card-title fw-bold" style={{ color: '#1b4332' }}>Nuevo Artículo</h3>
            <form onSubmit={handleSubmitTienda}>
              <div className="mb-3"><label className="fw-bold">Nombre</label><input type="text" className="form-control" value={formTienda.nombre} onChange={(e) => setFormTienda({...formTienda, nombre: e.target.value})} required /></div>
              <div className="mb-3"><label className="fw-bold">Descripción</label><textarea className="form-control" value={formTienda.descripcion} onChange={(e) => setFormTienda({...formTienda, descripcion: e.target.value})} required /></div>
              <div className="row">
                <div className="col-md-6 mb-3"><label>Costo</label><input type="number" className="form-control" value={formTienda.costo_puntos} onChange={(e) => setFormTienda({...formTienda, costo_puntos: e.target.value})} /></div>
                <div className="col-md-6 mb-3"><label>Stock</label><input type="number" className="form-control" value={formTienda.stock} onChange={(e) => setFormTienda({...formTienda, stock: e.target.value})} /></div>
              </div>
              <button className="btn btn-success btn-lg w-100 rounded-pill fw-bold" type="submit">
  Publicar en Tienda
</button>
            </form>
          </div>
          <div className="card shadow p-4 border-0">
            <h4 className="text-secondary mb-3 fw-bold">📦 Gestión de Stock</h4>
            <table className="table table-hover">
              <thead><tr><th>Producto</th><th>Costo</th><th>Stock</th><th>Acción</th></tr></thead>
              <tbody>
                {recompensas.map(r => (
                  <tr key={r.id_recompensa}><td>{r.nombre}</td><td>{r.costo_puntos} pts</td><td>{r.stock} pzas</td>
                  <td><button className="btn btn-outline-primary btn-sm" onClick={() => editarProducto(r)}>✏️ Editar</button></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* SECCIÓN VALIDACIONES */}
      {tab === "validaciones" && (
        <div className="card shadow p-4 border-0">
          <h4 className="text-warning mb-4 fw-bold">🔔 Evidencias por Validar</h4>
          {evidencias.length === 0 && <p className="text-muted text-center py-5">No hay evidencias pendientes. ☕</p>}
          <div className="row">
            {evidencias.map(ev => (
              <div className="col-md-6 mb-4" key={ev.id_evidencia}>
                <div className="card border-0 shadow-sm p-3 h-100 text-center">
                  <img src={`http://localhost:3000/uploads/evidencias/${ev.foto_url}`} className="img-fluid rounded mb-2 shadow-sm" style={{maxHeight: "200px", objectFit: "cover", cursor: "zoom-in"}} onClick={() => verImagenCompleta(`http://localhost:3000/uploads/evidencias/${ev.foto_url}`, ev.titulo)} alt="Evidencia" />
                  <h6>Usuario: <span className="text-muted fw-normal">{ev.nombre_usuario}</span></h6>
                  <h6>Actividad: <span className="text-muted fw-normal">{ev.titulo}</span></h6>
                  <p className="small text-secondary bg-light p-2 rounded">"{ev.comentario}"</p>
                  <div className="d-flex gap-2 mt-3">
                    <button className="btn btn-success btn-sm flex-grow-1 fw-bold" onClick={() => revisarEvidencia(ev.id_evidencia, 'aprobado', ev.puntos_recompensa, ev.id_usuario)}>Aprobar</button>
                    <button className="btn btn-danger btn-sm flex-grow-1 fw-bold" onClick={() => revisarEvidencia(ev.id_evidencia, 'rechazado')}>Rechazar</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECCIÓN ENTREGAS */}
      {tab === "entregas" && (
        <div className="card shadow p-4 border-0">
          <h4 className="text-success mb-4 fw-bold">📦 Premios por Entregar</h4>
          {historial.length === 0 ? <p className="text-muted text-center py-5">No hay canjes aún. 🎁</p> : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead><tr><th>Alumno</th><th>Premio</th><th>Fecha</th><th>Estado</th><th>Acción</th><th>Evidencia</th></tr></thead>
                <tbody>
                  {historial.map((h) => (
                    <tr key={h.id_canje}>
                      <td>{h.usuario}</td><td className="fw-bold">{h.premio}</td><td>{h.fecha_canje ? new Date(h.fecha_canje).toLocaleDateString() : '---'}</td>
                      <td><span className={`badge ${h.entregado ? 'bg-success' : 'bg-warning text-dark'}`}>{h.entregado ? 'Entregado' : 'Pendiente'}</span></td>
                      <td>{!h.entregado && <button className="btn btn-sm btn-outline-success fw-bold" onClick={() => validarEntregaConClave(h.id_canje, h.clave_entrega)}>🔑 Validar</button>}</td>
                      <td>{h.foto_entrega_url && <img src={`http://localhost:3000/uploads/evidencias/${h.foto_entrega_url}`} className="rounded" style={{ width: '40px', height: '40px', objectFit: 'cover', cursor: 'pointer' }} onClick={() => verImagenCompleta(`http://localhost:3000/uploads/evidencias/${h.foto_entrega_url}`, 'Entrega')} />}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default AdminPanel;