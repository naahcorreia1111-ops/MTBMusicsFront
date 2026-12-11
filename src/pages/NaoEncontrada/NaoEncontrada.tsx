import { Link } from "react-router-dom";
import "./NaoEncontrada.css";

function NaoEncontrada() {
    return (
        <main className="pagina-nao-encontrada">
            <h1>404</h1>
            <p>Ops! Página não encontrada no MTB Musics.</p>
            <Link to="/home" className="botao-voltar-home">
                Voltar para o catálogo
            </Link>
        </main>
    );
}

export default NaoEncontrada;
