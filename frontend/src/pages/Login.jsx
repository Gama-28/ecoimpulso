import { useState } from "react";
import axios from "axios"; // <--- ESTE ERA EL IMPORT QUE FALTABA
import Swal from 'sweetalert2';
import { useNavigate, Link } from "react-router-dom";

function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    correo: "",
    password: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:3000/api/auth/login", form);

if (res.data.token) {
    localStorage.setItem("token", res.data.token);

    // BUSCAMOS LOS PUNTOS: El servidor suele mandarlos dentro de 'usuario'
    // En tu Login.jsx, dentro del handleSubmit exitoso
const pts = res.data.usuario?.puntos_totales || res.data.usuario?.puntos || 0;
localStorage.setItem("puntos_totales", pts.toString()); // <-- AQUÍ USAMOS LA VARIABLE PTS 

        Swal.fire({
          title: '¡Bienvenid@! 🌿',
          text: 'Sesión iniciada correctamente.',
          icon: 'success',
          confirmButtonColor: '#2d6a4f',
          timer: 1500,
          showConfirmButton: false
        }).then(() => {
          window.location.href = "/"; 
        });
      }

    } catch (error) {
      console.error("Error en login:", error);
      // Alerta de error si las credenciales fallan
      Swal.fire({
        title: 'Error',
        text: error.response?.data?.message || 'Correo o contraseña incorrectos',
        icon: 'error',
        confirmButtonColor: '#d33'
      });
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center vh-100">
      <div className="card shadow-lg p-5" style={{ maxWidth: "450px", width: "100%" }}>
        <div className="text-center mb-4">
          <h2 className="fw-bold" style={{ color: "var(--eco-verde)" }}>EcoImpulso</h2>
          <p className="text-muted">Inicia sesión para salvar el planeta 🌿</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label fw-semibold">Correo Electrónico</label>
            <input 
              type="email" 
              name="correo" 
              className="form-control border-0 bg-light p-3" 
              placeholder="nombre@ejemplo.com"
              style={{ borderRadius: "10px" }}
              onChange={handleChange} 
              required 
            />
          </div>

          <div className="mb-4">
            <label className="form-label fw-semibold">Contraseña</label>
            <input 
              type="password" 
              name="password" 
              className="form-control border-0 bg-light p-3" 
              placeholder="••••••••"
              style={{ borderRadius: "10px" }}
              onChange={handleChange} 
              required 
            />
          </div>

          <button type="submit" className="btn btn-eco w-100 fw-bold shadow-sm">
            Entrar al Sistema
          </button>
        </form>

        <div className="text-center mt-4">
          <span className="text-muted small">¿Eres nuevo aquí? </span>
          <Link to="/registro" className="fw-bold text-decoration-none" style={{ color: "var(--eco-tierra)" }}>
            Crea una cuenta
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Login;