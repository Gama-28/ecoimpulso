import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";
import confetti from 'canvas-confetti';
import Swal from 'sweetalert2';
import { FaTrophy, FaLeaf, FaStore, FaUserCircle, FaInfoCircle } from "react-icons/fa";

function Navbar() {
  const navigate = useNavigate();
  const [puntos, setPuntos] = useState(0);
  const [nombre, setNombre] = useState("");
  const [rol, setRol] = useState(null); 
  const token = localStorage.getItem("token");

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

  useEffect(() => {
    const verificar = async () => {
      try {
        const res = await axios.get("http://localhost:3000/api/actividades/verificar-celebracion", {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (res.data.celebrar) {
          confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
          await Swal.fire({
            title: "¡Misión Validada! 🌿",
            text: `Se han sumado ${res.data.puntos} ecopuntos a tu saldo. ¡Buen trabajo!`,
            icon: "success",
            confirmButtonColor: '#1b4332'
          });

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
  }, [token, rol]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setRol(null);
    setNombre("");
    setPuntos(0);
    navigate("/login");
  };

  return (
    <nav className="navbar navbar-expand-lg shadow-lg py-3" style={{ backgroundColor: "#1b4332" }}>
      <div className="container">
        {/* BRANDING MÁS GRANDE */}
        <Link className="navbar-brand text-white fw-bold d-flex align-items-center fs-2" to="/">
          <span className="me-2">🌿</span> ECOIMPULSO
        </Link>
        
        <button className="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#navbarMainContent">
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarMainContent">
          {token ? (
            <>
              {/* ENLACES CENTRALES CON FUENTE MÁS GRANDE */}
              <ul className="navbar-nav mx-auto mb-2 mb-lg-0 gap-lg-3" style={{ fontSize: '1.15rem' }}>
                <li className="nav-item">
                  <Link className="nav-link fw-bold text-white d-flex align-items-center opacity-90" to="/actividades">
                    <FaLeaf className="me-2 text-success" /> Actividades
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link fw-bold text-white d-flex align-items-center opacity-90" to="/ranking">
                    <FaTrophy className="me-2 text-warning" /> Ranking
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link fw-bold text-white d-flex align-items-center opacity-90" to="/tienda">
                    <FaStore className="me-2" style={{ color: '#aacc00' }} /> Tienda
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link fw-bold text-white d-flex align-items-center opacity-90" to="/sobre-nosotros">
                    <FaInfoCircle className="me-2" /> Nosotros
                  </Link>
                </li>
              </ul>
              
              <div className="d-flex align-items-center gap-3">
                {/* Botón de Admin */}
                {rol == 1 && (
                  <Link className="btn btn-warning fw-bold rounded-pill px-3 shadow-sm" to="/admin">
                    ⚙️ PANEL ADMIN
                  </Link>
                )}

                {/* DROPDOWN DE USUARIO MÁS ROBUSTO */}
                <div className="dropdown">
                  <button 
                    className="btn btn-outline-light dropdown-toggle d-flex align-items-center rounded-pill px-4 py-2 border-2 fw-bold" 
                    type="button" 
                    id="dropdownUser" 
                    data-bs-toggle="dropdown" 
                    aria-expanded="false"
                  >
                    <FaUserCircle className="me-2" size={22} />
                    {nombre}
                  </button>

                  <ul className="dropdown-menu dropdown-menu-end shadow-lg border-0 mt-3 p-3" aria-labelledby="dropdownUser" style={{ borderRadius: '20px', minWidth: '250px' }}>
                    <li className="px-3 py-3 mb-3 rounded-4 text-center" style={{ backgroundColor: '#f0fff4' }}>
                      <div className="text-muted small fw-bold text-uppercase mb-1">Tu Saldo</div>
                      <div className="h4 mb-0 text-success fw-bold">
                        {puntos} <small style={{ fontSize: '0.7em' }}>PTS</small>
                      </div>
                    </li>
                    
                    <li><Link className="dropdown-item rounded-3 py-2 mb-1 fw-semibold" to="/perfil">👤 Mi Perfil</Link></li>
                    <li><Link className="dropdown-item rounded-3 py-2 mb-2 fw-semibold" to="/historial">🏅 Mis Logros</Link></li>
                    
                    <li><hr className="dropdown-divider" /></li>
                    
                    <li>
                      <button className="dropdown-item rounded-3 py-2 text-danger fw-bold mt-2" onClick={handleLogout}>
                        Cerrar Sesión
                      </button>
                    </li>
                  </ul>
                </div>
              </div>
            </>
          ) : (
            <div className="ms-auto d-flex align-items-center gap-3">
              <Link className="nav-link text-white fw-bold fs-5" to="/login">Entrar</Link>
              <Link className="btn btn-success rounded-pill px-4 py-2 fw-bold shadow-lg fs-5" to="/registro">Unirse</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;