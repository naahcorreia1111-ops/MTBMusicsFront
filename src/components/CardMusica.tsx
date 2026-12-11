import { useState } from "react";
import { Link } from "react-router-dom";
import type { Musica } from "../types/musica";
import { obterMidiaMusica } from "../services/clipeService";
import { alternarCurtida, obterCurtidas } from "../services/bibliotecaService";
import ModalPlaylist from "./ModalPlaylist";
import capaBrasil from "../assets/capa-brasil.jpg";
import capaEletronica from "../assets/capa-eletronica.jpg";
import capaRetro from "../assets/capa-retro.jpg";
import "./CardMusica.css";

interface Props {
    musica: Musica;
}

const capasPadrao = [capaRetro, capaBrasil, capaEletronica];

function formatarDuracao(segundos: number) {
    const min = Math.floor(segundos / 60);
    const seg = segundos % 60;
    return `${String(min).padStart(2, "0")}:${String(seg).padStart(2, "0")}`;
}

function CardMusica({ musica }: Props) {
    const [emHover, setEmHover] = useState(false);
    const [curtida, setCurtida] = useState(() => obterCurtidas().includes(musica.titulo));
    const [modalPlaylist, setModalPlaylist] = useState(false);

    const midiaFallback = obterMidiaMusica(musica.titulo);
    const capa = musica.capaUrl || midiaFallback?.capaUrl || capasPadrao[musica.idMusica % capasPadrao.length];
    const videoPreview = musica.videoUrl || midiaFallback?.videoUrl;
    const ehVideoMp4 = Boolean(videoPreview && !videoPreview.toLowerCase().endsWith(".m4a"));

    function clicarCurtir() {
        const novas = alternarCurtida(musica.titulo);
        setCurtida(novas.includes(musica.titulo));
    }

    return (
        <>
            <article
                className="musica"
                onMouseEnter={() => setEmHover(true)}
                onMouseLeave={() => setEmHover(false)}
            >
                <Link to={`/detalhes/${musica.idMusica}`} className="musica-capa-link">
                    {emHover && ehVideoMp4 ? (
                        <video
                            className="video-preview-card"
                            src={videoPreview}
                            autoPlay
                            muted
                            loop
                            playsInline
                        />
                    ) : (
                        <img
                            src={capa}
                            alt={musica.titulo}
                            className={emHover ? "capa-animada-canvas" : ""}
                        />
                    )}

                    <span className="badge-clipe">
                        <i className="fa-solid fa-film"></i> CLIPE
                    </span>

                    <span className="botao-play-card">
                        <i className="fa-solid fa-play"></i>
                    </span>
                </Link>

                <div className="musica-info">
                    <h3>{musica.titulo}</h3>
                    <p className="musica-artista">{musica.artista}</p>

                    <div className="musica-meta">
                        <span>{musica.dataLancamento.substring(0, 4)}</span>
                        <span>•</span>
                        <span>{formatarDuracao(musica.duracaoSegundos)}</span>
                        <span>•</span>
                        <span>#{String(musica.idMusica).padStart(3, "0")}</span>
                    </div>

                    <p className="musica-generos">
                        {musica.idGenero.map((g) => g.nome).join(" / ")}
                    </p>

                    <div className="musica-rodape">
                        <button
                            type="button"
                            className={curtida ? "acao-card curtida" : "acao-card"}
                            onClick={clicarCurtir}
                        >
                            <i className={curtida ? "fa-solid fa-heart" : "fa-regular fa-heart"}></i>
                            <span>{curtida ? "Curtida" : "Curtir"}</span>
                        </button>

                        <button
                            type="button"
                            className="acao-card"
                            onClick={() => setModalPlaylist(true)}
                        >
                            <i className="fa-solid fa-list-ul"></i>
                            <span>Playlist</span>
                        </button>
                    </div>
                </div>
            </article>

            {modalPlaylist && (
                <ModalPlaylist
                    tituloMusica={musica.titulo}
                    aoFechar={() => setModalPlaylist(false)}
                />
            )}
        </>
    );
}

export default CardMusica;
