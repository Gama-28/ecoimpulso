import { useEffect, useState } from "react";
import axios from "axios";
import Swal from 'sweetalert2';

function Tienda() {
  const [items, setItems] = useState([]);
  const token = localStorage.getItem("token");
  
  // 1. Obtenemos los puntos del usuario (asegúrate de guardarlos al hacer login)
  const puntosUsuario = parseInt(localStorage.getItem("puntos_totales")) || 0;

  useEffect(() => {
    axios.get("http://localhost:3000/api/tienda")
      .then(res => setItems(res.data))
      .catch(err => console.error("Error al cargar la tienda", err));
  }, []);

const comprar = async (id, costo, nombre) => {
  try {
    await axios.post("http://localhost:3000/api/tienda/canjear", 
      { id_recompensa: id, costo }, 
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    // ACTUALIZACIÓN DE PUNTOS EN VIVO
    const puntosActuales = parseInt(localStorage.getItem("puntos_totales"));
    const nuevosPuntos = puntosActuales - costo;
    localStorage.setItem("puntos_totales", nuevosPuntos.toString());

    Swal.fire('¡Canje realizado! 🎁', `Tu saldo actual es de ${nuevosPuntos} pts`, 'success')
      .then(() => {
        window.location.reload(); // Para refrescar stock y barras
      });

  } catch (err) {
    Swal.fire('Error', 'No tienes puntos suficientes o hubo un fallo', 'error');
  }
};

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold mb-0" style={{ color: "var(--eco-verde)" }}>Tienda de Recompensas 🎁</h2>
        {/* Mostramos los puntos actuales del usuario para mayor claridad */}
        <div className="bg-success text-white px-3 py-2 rounded-pill shadow-sm fw-bold">
          Mis Ecopuntos: {puntosUsuario}
        </div>
      </div>

      <div className="row">
        {items.map((prod) => {
          // 2. Lógica de cálculo de progreso
          const porcentaje = Math.min((puntosUsuario / prod.costo_puntos) * 100, 100);
          const faltan = prod.costo_puntos - puntosUsuario;

          return (
            <div className="col-md-4 mb-4" key={prod.id_recompensa}>
              <div className="card shadow-sm h-100 overflow-hidden border-0">
                <div className="p-4 text-center" style={{ backgroundColor: '#f0fff4' }}>
                  <span style={{ fontSize: '3rem' }}>🎁</span>
                </div>
                <div className="card-body d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <h5 className="card-title fw-bold text-dark mb-0">{prod.nombre}</h5>
                    <span className={`badge ${prod.stock > 5 ? 'bg-light text-dark border' : 'bg-warning text-dark'}`}>
                      {prod.stock} piezas
                    </span>
                  </div>
                  
                  <p className="card-text text-muted small mb-3">{prod.descripcion}</p>

                  {/* --- 3. NUEVA BARRA DE PROGRESO --- */}
                  <div className="mt-auto mb-3">
                    <div className="d-flex justify-content-between small mb-1">
                      <span className="text-muted">Progreso</span>
                      <span className="fw-bold text-success">{Math.floor(porcentaje)}%</span>
                    </div>
                    <div className="progress" style={{ height: '8px', borderRadius: '10px' }}>
                      <div 
                        className={`progress-bar progress-bar-striped progress-bar-animated ${porcentaje === 100 ? 'bg-success' : 'bg-warning'}`} 
                        role="progressbar" 
                        style={{ width: `${porcentaje}%` }}
                      ></div>
                    </div>
                    {porcentaje < 100 ? (
                      <small className="text-muted d-block mt-1">
                        Te faltan <strong>{faltan}</strong> pts para este premio
                      </small>
                    ) : (
                      <small className="text-success d-block mt-1 fw-bold">
                        ¡Tienes puntos suficientes! ✨
                      </small>
                    )}
                  </div>

                  <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                    <span className="fw-bold text-success fs-5">{prod.costo_puntos} pts</span>
                    <button 
                      className="btn btn-eco btn-sm shadow-sm px-3" 
                      onClick={() => comprar(prod.id_recompensa, prod.costo_puntos, prod.nombre)}
                      // 4. Bloqueamos si no tiene puntos suficientes o no hay stock
                      disabled={prod.stock <= 0 || puntosUsuario < prod.costo_puntos}
                    >
                      {prod.stock <= 0 ? 'Agotado' : (puntosUsuario < prod.costo_puntos ? 'Puntos insuficientes' : 'Canjear')}
                    </button>
                  </div>

                  {prod.stock <= 5 && prod.stock > 0 && (
                    <small className="text-danger mt-2 d-block fw-bold text-center animate__animated animate__pulse animate__infinite">
                      ⚡ ¡Solo quedan {prod.stock} disponibles!
                    </small>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Tienda;