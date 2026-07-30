import { useEffect, useState } from "react";
import axios from "axios";
import Swal from 'sweetalert2';
import { FaTrashAlt, FaCamera, FaClipboardList } from 'react-icons/fa';

function Actividades() {
  const [actividades, setActividades] = useState([]);
  const [misInscripciones, setMisInscripciones] = useState([]);
  const token = localStorage.getItem("token");

  // Extraemos el rol para saber si mostramos el botón de eliminar
  const rol = localStorage.getItem("rol") ? parseInt(localStorage.getItem("rol")) : null;
console.log("Tu rol actual es:", rol); // Presiona F12 en el navegador para ver esto

  useEffect(() => {
    axios.get("http://localhost:3000/api/actividades")
      .then(res => setActividades(res.data))
      .catch(err => console.error("Error al cargar actividades", err));
  }, []);

  // NUEVA FUNCIÓN: Envío de evidencia con Foto y Comentario
  const concluirActividad = async (idActividad) => {
    const { value: formValues } = await Swal.fire({
      title: 'Enviar Evidencia 📸',
      html:
        '<label class="form-label mt-2">Selecciona tu foto</label>' +
        '<input id="swal-input1" type="file" class="form-control" accept="image/*">' +
        '<label class="form-label mt-3">Comentario o reporte</label>' +
        '<textarea id="swal-input2" class="form-control" placeholder="Escribe aquí los detalles..."></textarea>',
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Enviar para validación',
      confirmButtonColor: '#2d6a4f',
      preConfirm: () => {
        const foto = document.getElementById('swal-input1').files[0];
        const comentario = document.getElementById('swal-input2').value;
        if (!foto) {
          Swal.showValidationMessage('¡La foto es obligatoria!');
        }
        return { foto, comentario };
      }
    });

    if (formValues) {
      const formData = new FormData();
      formData.append('foto', formValues.foto);
      formData.append('comentario', formValues.comentario);
      formData.append('id_actividad', idActividad);

      try {
        await axios.post("http://localhost:3000/api/actividades/evidencia", formData, {
          headers: { 
            'Content-Type': 'multipart/form-data',
            Authorization: `Bearer ${token}` 
          }
        });
        Swal.fire('¡Enviado! 🌿', 'El admin revisará tu foto para darte los puntos.', 'success');
      } catch (err) {
        Swal.fire('Error', 'No se pudo enviar la evidencia.', 'error');
      }
    }
  };

  const cargarDatos = async () => {
    try {
      const resAct = await axios.get("http://localhost:3000/api/actividades");
      setActividades(resAct.data);

      const resInsc = await axios.get("http://localhost:3000/api/actividades/mis-inscripciones", {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Convertimos el array de objetos a un array de simples IDs: [1, 4, 8]
      setMisInscripciones(resInsc.data.map(i => i.id_actividad));
    } catch (err) { console.error(err); }
  };

  useEffect(() => { cargarDatos(); }, []);

  // --- FUNCIÓN PARA ELIMINAR (Solo Admin) ---
  const handleEliminar = async (id, titulo) => {
    const confirmacion = await Swal.fire({
      title: `¿Eliminar "${titulo}"?`,
      text: "Esta acción se registrará en la bitácora y no se puede deshacer.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, borrar',
      cancelButtonText: 'Cancelar'
    });

    if (confirmacion.isConfirmed) {
      try {
        await axios.delete(`http://localhost:3000/api/actividades/eliminar/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        Swal.fire('¡Eliminado!', 'La misión ha sido eliminada.', 'success');
        cargarDatos(); // Refrescamos la lista
      } catch (err) {
        Swal.fire('Error', 'No se pudo eliminar. Verifica si hay usuarios participando.', 'error');
      }
    }
  };

const manejarInscripcion = async (id) => {
    if (!token) return Swal.fire("Inicia Sesión", "Debes estar logueado para participar", "info");
    
    try {
      await axios.post("http://localhost:3000/api/actividades/inscribir", 
        { id_actividad: id }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      Swal.fire("¡Éxito!", "Te has inscrito correctamente", "success");
      cargarDatos();
    } catch (err) {
      Swal.fire("Error", "No se pudo realizar la inscripción", "error");
    }
  };

  return (
    <div className="container mt-4">
      <h2 className="mb-4 fw-bold" style={{ color: "var(--eco-verde)" }}>Actividades Disponibles</h2>
      <div className="row">
        {actividades.map((act) => (
          <div className="col-md-4 mb-4" key={act.id_actividad}>
            <div className="card shadow-sm h-100 overflow-hidden border-0">
{/* --- COPIA ESTO --- */}
  {rol === 1 && (
    <button 
      onClick={() => handleEliminar(act.id_actividad, act.titulo)}
      className="btn btn-danger shadow"
      style={{ 
        position: 'absolute', 
        top: '10px', 
        right: '10px', 
        zIndex: 99, 
        borderRadius: '50%',
        width: '40px',
        height: '40px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
      title="Eliminar Actividad"
    >
      <FaTrashAlt />
    </button>
  )}
  {/* --- HASTA AQUÍ --- */}
              <div className="p-4 text-center d-flex justify-content-between align-items-center" style={{ backgroundColor: '#f0fff4' }}>
                {/* Badge de Modalidad */}
                <span className="badge bg-white text-dark shadow-sm">{act.modalidad === 'equipo' ? '👥 Equipo' : '👤 Individual'}</span>
                <span style={{ fontSize: '3rem' }}>{act.tipo === 'fisica' ? '🌳' : '💻'}</span>
                {/* Badge de Cupo */}
                <span className="badge bg-success">{act.inscritos}/{act.limite_participantes} cupos</span>
              </div>
              
              <div className="card-body">
                <h5 className="card-title fw-bold">{act.titulo}</h5>
                <p className="card-text text-muted small">{act.descripcion}</p>
                
                {/* Bloque de Logística */}
<div className="bg-light p-2 rounded-3 my-2 border-start border-success border-4">
  <div className="row g-0">
    <div className="col-12 mb-1">
      <small className="text-muted">📍 Lugar: </small>
      <span className="small fw-bold">{act.lugar || 'Por confirmar'}</span>
    </div>
    <div className="col-6">
      <small className="text-muted">📅 </small>
      <span className="small">{new Date(act.fecha_publicacion).toLocaleDateString()}</span>
    </div>
    <div className="col-6">
      <small className="text-muted">⏰ </small>
      <span className="small">{act.hora_actividad} hrs</span>
    </div>
  </div>
</div>

                <div className="d-flex justify-content-between align-items-center mt-3">
                  <span className="fw-bold text-success">+{act.puntos_recompensa} pts</span>
                  
{/* LÓGICA DE BOTONES UNIFICADA */}
{misInscripciones.includes(act.id_actividad) ? (
  <button 
    className="btn btn-eco btn-sm shadow-sm fw-bold animate__animated animate__pulse" 
    onClick={() => concluirActividad(act.id_actividad)}
  >
    ✅ Enviar Evidencia
  </button>
) : (
  <button 
    className="btn btn-eco btn-sm shadow-sm fw-bold" 
    onClick={() => manejarInscripcion(act.id_actividad)}
    disabled={act.inscritos >= act.limite_participantes}
  >
    {act.inscritos >= act.limite_participantes ? 'Cupo Lleno' : '📝 Inscribirme'}
  </button>
)}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Actividades;