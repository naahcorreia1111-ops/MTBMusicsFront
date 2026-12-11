import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { sessaoValida } from "./services/sessaoService";
import Login from "./pages/Login/Login";
import Home from "./pages/Home/Home";
import RotaProtegida from "./routes/RotaProtegida";
import Detalhes from "./pages/Detalhes/Detalhes";
import Musicas from "./pages/Musicas/Musicas";
import Generos from "./pages/Generos/Generos";
import Usuarios from "./pages/Usuarios/Usuarios";
import Perfil from "./pages/Perfil/Perfil";
import Biblioteca from "./pages/Biblioteca/Biblioteca";
import AlbunsCompartilhados from "./pages/AlbunsCompartilhados/AlbunsCompartilhados";
import NaoEncontrada from "./pages/NaoEncontrada/NaoEncontrada";

function RotaInicial() {
  return sessaoValida() ? <Navigate to="/home" replace /> : <Login />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RotaInicial />} />

        <Route element={<RotaProtegida />}>
          <Route path="/home" element={<Home />} />
          <Route path="/biblioteca" element={<Biblioteca />} />
          <Route path="/albuns" element={<AlbunsCompartilhados />} />
          <Route path="/detalhes/:id" element={<Detalhes />} />
          <Route path="/perfil" element={<Perfil />} />
        </Route>

        <Route element={<RotaProtegida perfilPermitido="Admin" />}>
          <Route path="/musicas" element={<Musicas />} />
          <Route path="/generos" element={<Generos />} />
          <Route path="/usuarios" element={<Usuarios />} />
        </Route>

        <Route path="*" element={<NaoEncontrada />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
