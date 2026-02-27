import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FaUser, FaEnvelope, FaUserTag, FaCalendarAlt, FaTrash, FaLock, FaAward, FaHome } from "react-icons/fa";
import Swal from "sweetalert2";

function Perfil() {
  const [usuario, setUsuario] = useState(null);
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const obtenerNombreRol = (idRol) => {
  if (idRol === 1) return "Administrador"; // Si el ID es 1, es Admin
  return "Usuario"; // Para cualquier otro caso (como el ID 2), es Usuario
};
const handleCambiarPassword = async () => {
  // Guardamos el resultado completo del modal
  const result = await Swal.fire({
    title: 'Seguridad de tu Cuenta',
    icon: 'info',
    showCancelButton: true,
    confirmButtonText: 'Cambiar ahora',
    denyButtonText: 'Olvidé mi clave',
    showDenyButton: true,
    confirmButtonColor: '#1b4332',
    denyButtonColor: '#6c757d',
    html: `
      <p class="small text-muted">Ingresa tus datos para actualizar tu acceso</p>
      <input id="swal-input1" class="swal2-input" type="password" placeholder="Contraseña actual">
      <input id="swal-input2" class="swal2-input" type="password" placeholder="Nueva contraseña">
    `,
    preConfirm: () => {
      const p1 = document.getElementById('swal-input1').value;
      const p2 = document.getElementById('swal-input2').value;
      if (!p1 || !p2) {
        Swal.showValidationMessage('Por favor llena ambos campos');
        return false;
      }
      return [p1, p2];
    }
  });

  // CAMINO A: El usuario hizo clic en "Cambiar ahora"
  if (result.isConfirmed) {
    const [passwordActual, nuevaPassword] = result.value;
    try {
      const res = await axios.post("http://localhost:3000/api/auth/cambiar-password", 
        { passwordActual, nuevaPassword },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      Swal.fire('¡Éxito!', res.data.message, 'success');
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'No se pudo cambiar la contraseña', 'error');
    }
  } 
  
  // CAMINO B: El usuario hizo clic en "Olvidé mi clave"
  else if (result.isDenied) { 
    enviarCorreoRecuperacion(); // Ahora sí se ejecutará
  }
};

const enviarCorreoRecuperacion = async () => {
  Swal.fire({
    title: 'Enviando correo...',
    didOpen: () => { Swal.showLoading() }
  });

  try {
    await axios.post("http://localhost:3000/api/auth/recuperar-password", { correo: usuario.email });
    Swal.fire('¡Correo enviado!', 'Revisa tu bandeja de entrada.', 'success');
  } catch (error) {
    Swal.fire('Error', 'No pudimos enviar el correo de recuperación.', 'error');
  }
};

const handleEliminarCuenta = async () => {
  const confirmacion = await Swal.fire({
    title: '¿Estás completamente seguro?',
    text: "Esta acción es irreversible y perderás todos tus Ecopuntos acumulados.",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#1b4332',
    confirmButtonText: 'Sí, borrar mi cuenta',
    cancelButtonText: 'No, quiero quedarme'
  });

  if (confirmacion.isConfirmed) {
    try {
      const res = await axios.delete("http://localhost:3000/api/auth/eliminar-cuenta", {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      await Swal.fire('Eliminada', res.data.message, 'success');
      
      // Limpiamos el token y regresamos al inicio
      localStorage.removeItem("token");
      navigate("/login");
    } catch (err) {
      Swal.fire('Error', 'No pudimos procesar la solicitud', 'error');
    }
  }
};
  

  useEffect(() => {
    if (token) {
      axios.get("http://localhost:3000/api/auth/perfil", {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(res => setUsuario(res.data))
      .catch(() => navigate("/login"));
    }
  }, [token, navigate]);

  if (!usuario) return <div className="text-center mt-5">Cargando experiencia...</div>;



  return (
    <div className="container mt-5 d-flex justify-content-center">
      <div className="card shadow-lg border-0" style={{ width: "400px", borderRadius: "25px", overflow: "hidden" }}>
        {/* Cabecera Verde (Eco Style) */}
        <div className="p-4 text-white text-center" style={{ backgroundColor: "#1b4332" }}>
          <div className="bg-white d-inline-block rounded-circle p-3 mb-2 shadow">
             <FaUser size={40} color="#1b4332" />
          </div>
          <h3 className="mb-0 fw-bold">Mi Perfil</h3>
          <p className="opacity-75 small">Eco-Líder Activo</p>
        </div>

        {/* Cuerpo de la Tarjeta */}
        <div className="card-body bg-light px-4 py-4">
          <div className="bg-white rounded-4 p-3 shadow-sm mb-4">
            <div className="d-flex align-items-center mb-3">
              <FaUserTag className="text-success me-3" />
              <div>
                <small className="text-muted d-block">Usuario</small>
                <span className="fw-bold">{usuario.nombre}</span>
              </div>
            </div>
         <div className="d-flex align-items-center mb-3">
  <FaEnvelope className="text-success me-3" />
  <div>
    <small className="text-muted d-block">Correo</small>
    <span className="fw-bold">{usuario.email}</span> {/* Verifica que sea .email */}
  </div>
</div>
          <div className="d-flex align-items-center mb-3">
  <FaLock className="text-success me-3" />
  <div>
    <small className="text-muted d-block">Rol</small>
    <span className="fw-bold">{obtenerNombreRol(usuario.id_rol)}</span>
  </div>
</div>
          <div className="d-flex align-items-center">
  <FaCalendarAlt className="text-success me-3" />
  <div>
    <small className="text-muted d-block">Miembro desde</small>
    <span className="fw-bold">
      {usuario.fecha_registro ? new Date(usuario.fecha_registro).toLocaleDateString() : "No disponible"}
    </span>
  </div>
</div>
          </div>

          {/* Botones de Acción */}
          <div className="row g-2 mb-3">
            <div className="col-6">
             <button 
  onClick={handleCambiarPassword} // <--- ¡Añade esto!
  className="btn btn-outline-dark w-100 rounded-pill btn-sm d-flex align-items-center justify-content-center"
>
  <FaLock className="me-2" size={12}/> Contraseña
</button>
            </div>
            <div className="col-6">
             <button 
  onClick={handleEliminarCuenta} // <--- ¡Conectado!
  className="btn btn-danger w-100 rounded-pill btn-sm d-flex align-items-center justify-content-center"
>
  <FaTrash className="me-2" size={12}/> Borrar Cuenta
</button>
            </div>
          </div>

          {/* Navegación Inferior */}
          <div className="d-flex justify-content-between pt-2 border-top">
            <button onClick={() => navigate("/historial")} className="btn btn-success rounded-pill px-4 shadow-sm d-flex align-items-center">
              <FaAward className="me-2" /> Mis Logros
            </button>
            <button onClick={() => navigate("/")} className="btn btn-secondary rounded-pill px-4 shadow-sm d-flex align-items-center">
              <FaHome className="me-2" /> Inicio
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Perfil;