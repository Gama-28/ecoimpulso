import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminPanel from "./pages/AdminPanel";
import Actividades from "./pages/Actividades"; 
import Tienda from "./pages/Tienda";
import Historial from "./pages/Historial";
import Perfil from "./components/Perfil"; 
import Home from "./pages/Home"; 
import RankingPage from "./pages/RankingPage";
import AdminParticipantes from './pages/AdminParticipantes';
import Footer from './components/Footer';
import SobreNosotros from './pages/SobreNosotros';

function App() {
  return (
    <Router>
      <div className="d-flex flex-column min-vh-100"> 
        {/* SOLUCIÓN: Solo dejamos UNA vez el Navbar */}
        <Navbar />

        <main className="flex-grow-1 pb-5 mb-5"> 
          <Routes>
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
            <Route path="/sobre-nosotros" element={<SobreNosotros />} />
          </Routes>         
        </main>

        <Footer />
      </div>
    </Router>
  );
}

export default App;