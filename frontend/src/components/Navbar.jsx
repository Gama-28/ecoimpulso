import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";
import confetti from 'canvas-confetti';
import Swal from 'sweetalert2';
import { FaTrophy, FaLeaf, FaStore, FaUserCircle } from "react-icons/fa";

function Navbar() {
  const navigate = useNavigate();
  const [puntos, setPuntos] = useState(0);
  const [nombre, setNombre] = useState("");
  const [rol, setRol] = useState(null); 
  const token = localStorage.getItem("token");

  // EFECTO 1: Cargar perfil (Tu código actual)
  useEffect(() => {
    if (token) {
      axios.get("http://localhost:3000/api/auth/perfil", {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(res => {
        setPuntos(res.data.puntos_totales);
        setNombre(res.data.nombre);
        setRol(res.data.id_rol); 
      })
      .catch(() => {
        localStorage.removeItem("token");
        navigate("/login");
      });
    }
  }, [token, navigate]);

  // EFECTO 2: Verificar puntos nuevos para celebrar
// En Navbar.jsx

useEffect(() => {
  const verificar = async () => {
    try {
      const res = await axios.get("http://localhost:3000/api/actividades/verificar-celebracion", {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Si el backend dice 'celebrar: true', el mensaje DEBE salir
      if (res.data.celebrar) {
        // 1. Efecto visual
        confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });

        // 2. Alerta de éxito (Asegúrate de que SweetAlert2 esté importado correctamente)
        await Swal.fire({
          title: "¡Misión Validada! 🌿",
          text: `Se han sumado ${res.data.puntos} ecopuntos a tu saldo. ¡Buen trabajo!`,
          icon: "success",
          confirmButtonColor: '#1b4332'
        });

        // 3. Actualizamos el Navbar con los puntos reales
        const perfil = await axios.get("http://localhost:3000/api/auth/perfil", {
          headers: { Authorization: `Bearer ${token}` }
        });
        setPuntos(perfil.data.puntos_totales);
      }
    } catch (err) {
      console.error("Error al verificar celebración");
    }
  };

  if (token && rol !== 1) {
    verificar();
  }
}, [token, rol]); // Verifica que no haya dependencias extra que reinicien el efecto 

  const handleLogout = () => {
    localStorage.removeItem("token");
    setRol(null);
    setNombre("");
    setPuntos(0);
    navigate("/login");
  };

return (
    <nav className="navbar navbar-expand-lg shadow-sm" style={{ backgroundColor: "#1b4332" }}>
      <div className="container">
        <Link className="navbar-brand text-white fw-bold d-flex align-items-center" to="/">
          <span className="fs-3 me-2">🌿</span> EcoImpulso
        </Link>
        
        <div className="d-flex align-items-center ms-auto">
          {token ? (
            <>
<ul className="navbar-nav ms-auto mb-2 mb-lg-0">
  <li className="nav-item">
    <Link className="nav-link fw-bold text-white d-flex align-items-center" to="/actividades">
      <FaLeaf className="me-1" /> Actividades
    </Link>
  </li>
  
  {/* NUEVO LINK AL RANKING */}
  <li className="nav-item">
    <Link className="nav-link fw-bold text-white d-flex align-items-center" to="/ranking">
      <FaTrophy className="me-1 text-warning" /> Ranking
    </Link>
  </li>

  <li className="nav-item">
    <Link className="nav-link fw-bold text-white d-flex align-items-center" to="/tienda">
      <FaStore className="me-1" /> Tienda
    </Link>
  </li>
</ul>
              
              {/* Botón de Admin si aplica */}
              {rol == 1 && (
                <Link className="btn btn-warning btn-sm rounded-pill me-3 fw-bold shadow-sm" to="/admin">
                  ⚙️ Admin
                </Link>
              )}

              {/* EL DROPDOWN DEL USUARIO */}
              <div className="dropdown">
                <button 
                  className="btn btn-outline-light dropdown-toggle d-flex align-items-center rounded-pill px-3 border-2" 
                  type="button" 
                  id="dropdownUser" 
                  data-bs-toggle="dropdown" 
                  aria-expanded="false"
                  style={{ transition: 'all 0.3s' }}
                >
                  <span className="me-2">👤</span>
                  <span className="fw-bold">{nombre}</span>
                </button>

                <ul className="dropdown-menu dropdown-menu-end shadow-lg border-0 mt-3 p-2" aria-labelledby="dropdownUser" style={{ borderRadius: '15px', minWidth: '220px' }}>
                  {/* Visualización de Ecopuntos dentro del menú */}
                  <li className="px-3 py-3 mb-2 rounded-3 text-center" style={{ backgroundColor: '#f0fff4' }}>
                    <div className="text-muted small fw-bold text-uppercase mb-1">Tu Saldo Actual</div>
                    <div className="h5 mb-0 text-success fw-bold">
                      💰 {puntos} Ecopuntos
                    </div>
                  </li>
                  
                  <li><hr className="dropdown-divider mx-2" /></li>
                  
                  {/* Opciones del menú */}
                  <li>
                    <Link className="dropdown-item rounded-2 py-2" to="/perfil">
                      ⚙️ Mi Perfil
                    </Link>
                  </li>
                  <li>
                    <Link className="dropdown-item rounded-2 py-2" to="/historial">
                      🏆 Mis Logros
                    </Link>
                  </li>
                  
                  <li><hr className="dropdown-divider mx-2" /></li>
                  
                  {/* Botón de Salir */}
                  <li>
                    <button className="dropdown-item rounded-2 py-2 text-danger fw-bold" onClick={handleLogout}>
                      🚪 Cerrar Sesión
                    </button>
                  </li>
                </ul>
              </div>
            </>
          ) : (
            <>
              <Link className="nav-link text-white me-3" to="/login">Entrar</Link>
              <Link className="btn btn-success rounded-pill px-4 fw-bold shadow-sm" to="/registro">Unirse</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;