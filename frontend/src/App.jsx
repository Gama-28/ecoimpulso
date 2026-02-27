import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminPanel from "./pages/AdminPanel";
import Actividades from "./pages/Actividades"; 
import Tienda from "./pages/Tienda";
import Historial from "./pages/Historial";
import Perfil from "./components/Perfil"; // Asegúrate de moverlo a pages
import Home from "./pages/Home"; // Nuestra nueva página Pro
import RankingPage from "./pages/RankingPage";
import AdminParticipantes from './pages/AdminParticipantes';

function App() {
  return (
    <Router>
      <Navbar />
      {/* Eliminamos el 'container' de aquí para que el Home pueda ocupar todo el ancho si lo deseas, 
          el margen lo manejaremos dentro de cada página para mayor flexibilidad */}
      <div> 
        <Routes>
          {/* 1. RUTA PRINCIPAL ACTUALIZADA */}
          <Route path="/" element={<Home />} />

          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Register />} />
          <Route path="/actividades" element={<Actividades />} />
          <Route path="/historial" element={<Historial />} />
          <Route path="/admin" element={<AdminPanel />} />
          <Route path="/tienda" element={<Tienda />} />
          <Route path="/perfil" element={<Perfil />} />
          <Route path="/ranking" element={<RankingPage />} />
          <Route path="/admin/participantes" element={<AdminParticipantes />} />
        </Routes>
      </div>
    </Router>
  );
}



export default App;