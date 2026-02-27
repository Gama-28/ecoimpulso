import { useState } from "react";
import axios from "axios"; // <--- IMPORTACIÓN FUNDAMENTAL
import { useNavigate, Link } from "react-router-dom";
import Swal from 'sweetalert2';

function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nombre: "",
    apellido1: "",
    apellido2: "",
    telefono: "",
    nombre_usuario: "",
    correo: "",
    password: "",
  });

  const handleChange = (e) => {
    if (e.target.name === "telefono") {
      const value = e.target.value.replace(/\D/g, "").slice(0, 10);
      setForm({ ...form, [e.target.name]: value });
    } else {
      setForm({ ...form, [e.target.name]: e.target.value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Ahora sí, axios funcionará correctamente
      await axios.post("http://localhost:3000/api/auth/registro", form);
      
      Swal.fire({
        title: '¡Registro Exitoso! 🌱',
        text: 'Tu cuenta ha sido creada. Ahora puedes iniciar sesión.',
        icon: 'success',
        confirmButtonColor: '#2d6a4f'
      }).then(() => {
        navigate("/login");
      });
      
    } catch (error) {
      console.error("Error en registro:", error);
      Swal.fire({
        title: 'Oops...', 
        text: error.response?.data?.message || 'Hubo un problema con el registro. Intenta con otro correo o usuario.', 
        icon: 'error',
        confirmButtonColor: '#d33'
      });
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center my-5">
      <div className="card shadow-lg p-5" style={{ maxWidth: "600px", width: "100%" }}>
        <div className="text-center mb-4">
          <h2 className="fw-bold" style={{ color: "var(--eco-verde)" }}>Crea tu Cuenta</h2>
          <p className="text-muted">Únete a EcoImpulso y empieza a ganar puntos 🌿</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label fw-semibold">Nombre Completo</label>
            <input type="text" name="nombre" className="form-control border-0 bg-light p-3" 
              placeholder="Tu nombre" style={{ borderRadius: "10px" }} onChange={handleChange} required />
          </div>
          
          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="form-label fw-semibold">Primer Apellido</label>
              <input type="text" name="apellido1" className="form-control border-0 bg-light p-3" 
                style={{ borderRadius: "10px" }} onChange={handleChange} required />
            </div>
            <div className="col-md-6 mb-3">
              <label className="form-label fw-semibold">Segundo Apellido</label>
              <input type="text" name="apellido2" className="form-control border-0 bg-light p-3" 
                style={{ borderRadius: "10px" }} onChange={handleChange} />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label fw-semibold">Teléfono (10 dígitos)</label>
            <input type="text" name="telefono" className="form-control border-0 bg-light p-3" 
              value={form.telefono} style={{ borderRadius: "10px" }} onChange={handleChange} required />
          </div>

          <div className="mb-3">
            <label className="form-label fw-semibold">Nombre de Usuario</label>
            <input type="text" name="nombre_usuario" className="form-control border-0 bg-light p-3" 
              style={{ borderRadius: "10px" }} onChange={handleChange} required />
          </div>

          <div className="mb-3">
            <label className="form-label fw-semibold">Correo Electrónico</label>
            <input type="email" name="correo" className="form-control border-0 bg-light p-3" 
              placeholder="ejemplo@correo.com" style={{ borderRadius: "10px" }} onChange={handleChange} required />
          </div>

          <div className="mb-4">
            <label className="form-label fw-semibold">Contraseña</label>
            <input type="password" name="password" className="form-control border-0 bg-light p-3" 
              placeholder="********" style={{ borderRadius: "10px" }} onChange={handleChange} required />
          </div>

          <button type="submit" className="btn btn-eco w-100 fw-bold shadow-sm">
            Registrarse ahora
          </button>
        </form>

        <div className="text-center mt-4">
          <span className="text-muted small">¿Ya tienes cuenta? </span>
          <Link to="/login" className="fw-bold text-decoration-none" style={{ color: "var(--eco-tierra)" }}>
            Inicia sesión
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Register;