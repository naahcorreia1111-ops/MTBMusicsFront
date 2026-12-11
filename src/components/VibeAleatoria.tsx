import { useNavigate } from "react-router-dom";
import { listarMusicas } from "../api/musicas";
import "./VibeAleatoria.css";

const DIAS_SEMANA = [
    "Domingou",
    "Segundou",
    "Terçou",
    "Quartou",
    "Quintou",
    "Sextou",
    "Sabadou"
];

function VibeAleatoria() {
    const navigate = useNavigate();
    const diaHoje = DIAS_SEMANA[new Date().getDay()];

    async function sortearVibe() {
        try {
            const resposta = await listarMusicas(1, 100, "");
            if (resposta.items.length === 0) return;

            const indice = Math.floor(Math.random() * resposta.items.length);
            const musicaSorteada = resposta.items[indice];
            navigate(`/detalhes/${musicaSorteada.idMusica}?autoplay=1`);
        } catch (err) {
            console.error("Erro ao sortear vibe aleatória:", err);
        }
    }

    return (
        <button
            type="button"
            className="botao-vibe-aleatoria"
            onClick={sortearVibe}
            title="Sortear uma música aleatória do catálogo"
        >
            <i className="fa-solid fa-dice"></i>
            <span>{diaHoje} / Vibe Aleatória</span>
        </button>
    );
}

export default VibeAleatoria;
