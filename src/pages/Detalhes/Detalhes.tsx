import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import MenuLateral from "../../components/MenuLateral";
import MenuUsuario from "../../components/MenuUsuario";
import ModalPlaylist from "../../components/ModalPlaylist";
import { buscarMusicaId, registrarReproducao } from "../../api/musicas";
import { buscarLetraExterna } from "../../api/letras";
import {
    cadastrarComentario,
    excluirComentario,
    listarComentariosPorMusica,
    type ComentarioItem
} from "../../api/comentarios";
import { extrairMensagemErro } from "../../api/erroHelper";
import { obterMidiaMusica } from "../../services/clipeService";
import { alternarCurtida, obterCurtidas } from "../../services/bibliotecaService";
import { obterUsuario } from "../../services/sessaoService";
import type { Musica } from "../../types/musica";
import capaRetro from "../../assets/capa-retro.jpg";
import "./Detalhes.css";

declare global {
    interface Window {
        YT?: {
            Player: new (
                element: HTMLElement,
                options: {
                    height: string;
                    width: string;
                    videoId: string;
                    playerVars?: Record<string, number | string>;
                    events?: {
                        onReady?: (event: { target: YTPlayer }) => void;
                        onStateChange?: (event: { data: number }) => void;
                        onError?: () => void;
                    };
                }
            ) => YTPlayer;
        };
        onYouTubeIframeAPIReady?: () => void;
    }
}

interface YTPlayer {
    playVideo: () => void;
    pauseVideo: () => void;
    seekTo: (seconds: number, allowSeekAhead: boolean) => void;
    setVolume: (volume: number) => void;
    getCurrentTime: () => number;
    getDuration: () => number;
    destroy: () => void;
}

function formatarTempo(segundos: number) {
    const s = Math.floor(segundos);
    const min = Math.floor(s / 60);
    const resto = s % 60;
    return `${String(min).padStart(2, "0")}:${String(resto).padStart(2, "0")}`;
}

function formatarDataBr(iso: string | null) {
    if (!iso) return "--/--/----";
    return iso.substring(0, 10).split("-").reverse().join("/");
}

function Detalhes() {
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const deveAutoplay = searchParams.get("autoplay") === "1";

    const usuarioAtual = obterUsuario();

    const [musica, setMusica] = useState<Musica | null>(null);
    const [comentarios, setComentarios] = useState<ComentarioItem[]>([]);
    const [novoComentario, setNovoComentario] = useState("");
    const [erroComentario, setErroComentario] = useState("");
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    const [tocando, setTocando] = useState(false);
    const [tempoAtual, setTempoAtual] = useState(0);
    const [duracaoTotal, setDuracaoTotal] = useState(30);
    const [volume, setVolume] = useState(1);
    const [curtida, setCurtida] = useState(false);
    const [modoClipe, setModoClipe] = useState(false);
    const [modalPlaylist, setModalPlaylist] = useState(false);
    const [usandoFallback30s, setUsandoFallback30s] = useState(false);
    const [letraApi, setLetraApi] = useState<string | null>(null);
    const [carregandoLetra, setCarregandoLetra] = useState(false);

    const videoRef = useRef<HTMLVideoElement | null>(null);
    const ytContainerRef = useRef<HTMLDivElement | null>(null);
    const ytPlayerRef = useRef<YTPlayer | null>(null);
    const ytProntoRef = useRef(false);
    const deveTocarQuandoProntoRef = useRef(false);
    const contouPlayRef = useRef(false);

    async function carregarComentarios(idMusica: number) {
        try {
            const lista = await listarComentariosPorMusica(idMusica);
            setComentarios(lista);
        } catch (err) {
            console.error("Erro ao carregar comentários:", err);
        }
    }

    useEffect(() => {
        async function carregarMusica() {
            setCarregando(true);
            setErro("");
            setTocando(false);
            setTempoAtual(0);
            setModoClipe(false);
            setUsandoFallback30s(false);
            setLetraApi(null);
            setCarregandoLetra(false);
            contouPlayRef.current = false;

            try {
                const idNum = Number(id);
                const resposta = await buscarMusicaId(idNum);
                setMusica(resposta);
                setDuracaoTotal(resposta.duracaoSegundos);
                setCurtida(obterCurtidas().includes(resposta.titulo));
                await carregarComentarios(idNum);
            } catch (err) {
                console.error("Erro ao carregar música:", err);
                setErro("Não foi possível carregar os detalhes da música.");
            } finally {
                setCarregando(false);
            }
        }

        if (id) {
            carregarMusica();
        }
    }, [id]);

    useEffect(() => {
        let cancelado = false;

        async function carregarLetra() {
            if (!musica) return;
            if (musica.letra && musica.letra.trim().length > 0) {
                setLetraApi(null);
                setCarregandoLetra(false);
                return;
            }

            setCarregandoLetra(true);
            const encontrada = await buscarLetraExterna(musica.titulo, musica.artista);
            if (!cancelado) {
                setLetraApi(encontrada);
                setCarregandoLetra(false);
            }
        }

        carregarLetra();

        return () => {
            cancelado = true;
        };
    }, [musica?.idMusica]);

    const midia = musica ? obterMidiaMusica(musica.titulo) : undefined;
    const capa = musica?.capaUrl || midia?.capaUrl || capaRetro;
    const videoUrl30s = musica?.videoUrl || midia?.videoUrl;
    const youtubeId = musica?.youtubeId || midia?.youtubeId;

    function contabilizarReproducao() {
        if (!musica || contouPlayRef.current) return;
        contouPlayRef.current = true;
        registrarReproducao(musica.idMusica)
            .then((res) => {
                setMusica((atual) => (atual ? { ...atual, reproducoes: res.reproducoes } : atual));
            })
            .catch(() => {});
    }

    // Inicializa YouTube IFrame API em um container seguro para tocar a música completa no modo Vinil
    useEffect(() => {
        if (carregando || !musica || !youtubeId || modoClipe || usandoFallback30s || !ytContainerRef.current) return;

        let intervalo: number | undefined;
        let cancelado = false;
        ytProntoRef.current = false;

        function criarPlayer() {
            if (cancelado || !window.YT?.Player || !ytContainerRef.current) return;

            if (ytPlayerRef.current) {
                try {
                    ytPlayerRef.current.destroy();
                } catch {}
                ytPlayerRef.current = null;
            }

            ytContainerRef.current.innerHTML = "";
            const elementoInterno = document.createElement("div");
            ytContainerRef.current.appendChild(elementoInterno);

            ytPlayerRef.current = new window.YT.Player(elementoInterno, {
                height: "135",
                width: "240",
                videoId: youtubeId!,
                playerVars: {
                    autoplay: deveAutoplay || deveTocarQuandoProntoRef.current ? 1 : 0,
                    controls: 0,
                    rel: 0,
                    origin: window.location.origin
                },
                events: {
                    onReady: (event) => {
                        if (cancelado) return;
                        ytProntoRef.current = true;
                        event.target.setVolume(Math.round(volume * 100));
                        const dur = event.target.getDuration();
                        if (dur > 0) setDuracaoTotal(dur);

                        if (deveAutoplay || deveTocarQuandoProntoRef.current) {
                            deveTocarQuandoProntoRef.current = false;
                            event.target.playVideo();
                            setTocando(true);
                            contabilizarReproducao();
                        }
                    },
                    onStateChange: (event) => {
                        if (cancelado) return;
                        if (event.data === 1) {
                            setTocando(true);
                            const dur = ytPlayerRef.current?.getDuration() ?? 0;
                            if (dur > 0) setDuracaoTotal(dur);
                        } else if (event.data === 2 || event.data === 0) {
                            setTocando(false);
                        }
                    },
                    onError: () => {
                        if (cancelado) return;
                        ytProntoRef.current = false;
                        setUsandoFallback30s(true);
                        if (videoRef.current && videoUrl30s) {
                            videoRef.current.volume = volume;
                            videoRef.current.play().then(() => setTocando(true)).catch(() => setTocando(false));
                        } else {
                            setTocando(false);
                        }
                    }
                }
            });
        }

        if (window.YT?.Player) {
            criarPlayer();
        } else {
            const scriptJaExiste = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
            if (!scriptJaExiste) {
                const tag = document.createElement("script");
                tag.src = "https://www.youtube.com/iframe_api";
                document.body.appendChild(tag);
            }
            const anterior = window.onYouTubeIframeAPIReady;
            window.onYouTubeIframeAPIReady = () => {
                if (typeof anterior === "function") anterior();
                criarPlayer();
            };
        }

        intervalo = window.setInterval(() => {
            if (ytPlayerRef.current && ytProntoRef.current && typeof ytPlayerRef.current.getCurrentTime === "function") {
                const t = ytPlayerRef.current.getCurrentTime();
                if (!Number.isNaN(t)) setTempoAtual(t);
            }
        }, 400);

        return () => {
            cancelado = true;
            ytProntoRef.current = false;
            if (intervalo) clearInterval(intervalo);
            if (ytPlayerRef.current) {
                try {
                    ytPlayerRef.current.destroy();
                } catch {}
                ytPlayerRef.current = null;
            }
            if (ytContainerRef.current) {
                ytContainerRef.current.innerHTML = "";
            }
        };
    }, [carregando, musica?.idMusica, youtubeId, modoClipe, usandoFallback30s, deveAutoplay]);

    // Autoplay para fallback de 30s quando vem da Vibe Aleatória
    useEffect(() => {
        if (!musica || !deveAutoplay || modoClipe) return;
        if ((!youtubeId || usandoFallback30s) && videoRef.current && videoUrl30s) {
            videoRef.current.volume = volume;
            videoRef.current
                .play()
                .then(() => {
                    setTocando(true);
                    contabilizarReproducao();
                })
                .catch(() => {});
        }
    }, [musica, deveAutoplay, youtubeId, usandoFallback30s, modoClipe, videoUrl30s]);

    // Quando alterna para a aba Clipe, só dá play no vídeo local se não houver YouTube
    useEffect(() => {
        if (modoClipe && !youtubeId && videoRef.current && videoUrl30s) {
            videoRef.current.volume = volume;
            videoRef.current.currentTime = 0;
            videoRef.current
                .play()
                .then(() => contabilizarReproducao())
                .catch(() => {});
        }
        if (modoClipe && youtubeId) {
            contabilizarReproducao();
        }
    }, [modoClipe, youtubeId, videoUrl30s]);

    function alternarPlay() {
        if (!modoClipe && youtubeId && !usandoFallback30s) {
            if (!ytPlayerRef.current || !ytProntoRef.current) {
                deveTocarQuandoProntoRef.current = !tocando;
                setTocando(!tocando);
                return;
            }
            if (tocando) {
                ytPlayerRef.current.pauseVideo();
                setTocando(false);
            } else {
                ytPlayerRef.current.playVideo();
                setTocando(true);
                contabilizarReproducao();
            }
            return;
        }

        const el = videoRef.current;
        if (!el) return;

        if (tocando) {
            el.pause();
            setTocando(false);
        } else {
            el.play().catch((err) => console.error("Erro ao reproduzir:", err));
            setTocando(true);
            contabilizarReproducao();
        }
    }

    function reiniciarFaixa() {
        setTempoAtual(0);
        if (youtubeId && !usandoFallback30s && ytPlayerRef.current) {
            ytPlayerRef.current.seekTo(0, true);
        } else if (videoRef.current) {
            videoRef.current.currentTime = 0;
        }
    }

    function alterarProgresso(novoTempo: number) {
        setTempoAtual(novoTempo);
        if (youtubeId && !usandoFallback30s && ytPlayerRef.current) {
            ytPlayerRef.current.seekTo(novoTempo, true);
        } else if (videoRef.current) {
            videoRef.current.currentTime = novoTempo;
        }
    }

    function alterarVolume(novoVol: number) {
        setVolume(novoVol);
        if (ytPlayerRef.current) {
            ytPlayerRef.current.setVolume(Math.round(novoVol * 100));
        }
        if (videoRef.current) {
            videoRef.current.volume = novoVol;
        }
    }

    function trocarModo(clipe: boolean) {
        setTocando(false);
        setTempoAtual(0);
        deveTocarQuandoProntoRef.current = false;
        if (ytPlayerRef.current && clipe) {
            try {
                ytPlayerRef.current.pauseVideo();
            } catch {}
        }
        if (videoRef.current && !clipe) {
            videoRef.current.pause();
        }
        if (!clipe && musica) {
            setDuracaoTotal(musica.duracaoSegundos);
        } else if (clipe) {
            setDuracaoTotal(30);
        }
        setModoClipe(clipe);
    }

    function clicarCurtir() {
        if (!musica) return;
        const novas = alternarCurtida(musica.titulo);
        setCurtida(novas.includes(musica.titulo));
    }

    async function enviarComentario(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErroComentario("");
        if (!musica || !novoComentario.trim()) return;

        try {
            await cadastrarComentario(musica.idMusica, novoComentario.trim());
            setNovoComentario("");
            await carregarComentarios(musica.idMusica);
        } catch (err) {
            console.error("Erro ao enviar comentário:", err);
            setErroComentario(extrairMensagemErro(err, "Não foi possível enviar o comentário."));
        }
    }

    async function apagarComentario(idComentario: number) {
        if (!musica) return;
        try {
            await excluirComentario(idComentario);
            await carregarComentarios(musica.idMusica);
        } catch (err) {
            console.error("Erro ao excluir comentário:", err);
        }
    }

    const letraExibida = musica?.letra?.trim() ? musica.letra : letraApi;
    const linhasLetra = letraExibida
        ? letraExibida.split("\n").filter((l) => l.trim().length > 0).length
        : 0;
    const estrofesLetra = letraExibida
        ? letraExibida
              .split(/\n{2,}/)
              .map((e) => e.trim())
              .filter(Boolean)
        : [];
    const percentual = duracaoTotal > 0 ? Math.min(100, Math.round((tempoAtual / duracaoTotal) * 100)) : 0;

    return (
        <div className="layout-principal">
            <MenuLateral />

            <main className="conteudo-principal">
                <header className="cabecalho">
                    <Link to="/home" className="botao-voltar">
                        <i className="fa-solid fa-arrow-left"></i>
                        Voltar ao catálogo
                    </Link>

                    <MenuUsuario />
                </header>

                {carregando && <p>Carregando detalhes...</p>}
                {erro && <p>{erro}</p>}

                {!carregando && !erro && musica && (
                    <>
                        <div className="grade-detalhes">
                            {/* COLUNA ESQUERDA: PLAYER DE VINIL + FICHA TÉCNICA */}
                            <div className="coluna-esquerda-detalhes">
                                <section className="card-player-vinil">
                                    <div className="abas-player">
                                        <button
                                            type="button"
                                            className={!modoClipe ? "ativo" : ""}
                                            onClick={() => trocarModo(false)}
                                        >
                                            Vinil
                                        </button>
                                        {(videoUrl30s || youtubeId) && (
                                            <button
                                                type="button"
                                                className={modoClipe ? "ativo" : ""}
                                                onClick={() => trocarModo(true)}
                                            >
                                                Clipe
                                            </button>
                                        )}
                                    </div>

                                    {/* Container fixo para o YouTube não conflitar com o DOM do React */}
                                    <div ref={ytContainerRef} className="yt-oculto"></div>

                                    {videoUrl30s && (
                                        <video
                                            ref={videoRef}
                                            src={videoUrl30s}
                                            controls={modoClipe && !youtubeId}
                                            className={modoClipe && !youtubeId ? "video-clipe-detalhe" : "video-oculto"}
                                            playsInline
                                            onPlay={contabilizarReproducao}
                                            onTimeUpdate={(e) => {
                                                if ((modoClipe && !youtubeId) || usandoFallback30s || !youtubeId) {
                                                    setTempoAtual(e.currentTarget.currentTime);
                                                }
                                            }}
                                            onLoadedMetadata={(e) => {
                                                if ((usandoFallback30s || !youtubeId) && e.currentTarget.duration) {
                                                    setDuracaoTotal(e.currentTarget.duration);
                                                }
                                            }}
                                            onEnded={() => setTocando(false)}
                                        />
                                    )}

                                    {modoClipe && youtubeId && (
                                        <iframe
                                            className="video-clipe-detalhe"
                                            src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0`}
                                            title={`Clipe oficial - ${musica.titulo}`}
                                            allow="autoplay; encrypted-media"
                                            allowFullScreen
                                        ></iframe>
                                    )}

                                    {!modoClipe && (
                                        <div className="palco-vinil">
                                            <div className={tocando ? "disco-vinil girando" : "disco-vinil"}>
                                                <img src={capa} alt={musica.titulo} className="selo-vinil" />
                                            </div>
                                            <div className={tocando ? "braco-vinil ativo" : "braco-vinil"}></div>
                                        </div>
                                    )}

                                    <span className="subtitulo-faixa">
                                        Faixa #{String(musica.idMusica).padStart(3, "0")} •{" "}
                                        {modoClipe ? "Clipe" : "Vinil"}
                                    </span>
                                    <h1>{musica.titulo}</h1>
                                    <p className="artista-player">{musica.artista}</p>

                                    {!modoClipe && (
                                        <>
                                            <div className="barra-progresso-area">
                                                <input
                                                    type="range"
                                                    min={0}
                                                    max={duracaoTotal}
                                                    step={0.5}
                                                    value={tempoAtual}
                                                    onChange={(e) => alterarProgresso(Number(e.target.value))}
                                                    className="slider-progresso"
                                                />
                                                <div className="tempos-progresso">
                                                    <span>{formatarTempo(tempoAtual)}</span>
                                                    <span>{percentual}%</span>
                                                    <span>{formatarTempo(duracaoTotal)}</span>
                                                </div>
                                            </div>

                                            <div className="controles-player">
                                                <button
                                                    type="button"
                                                    className="botao-icone-player"
                                                    title="Reiniciar"
                                                    onClick={reiniciarFaixa}
                                                >
                                                    <i className="fa-solid fa-rotate-left"></i>
                                                </button>

                                                <button
                                                    type="button"
                                                    className="botao-tocar-vinil"
                                                    onClick={alternarPlay}
                                                    disabled={!youtubeId && !videoUrl30s}
                                                >
                                                    <i className={tocando ? "fa-solid fa-pause" : "fa-solid fa-play"}></i>
                                                    {tocando ? "Pausar Vinil" : "Tocar Vinil"}
                                                </button>

                                                <button
                                                    type="button"
                                                    className={curtida ? "botao-icone-player curtido" : "botao-icone-player"}
                                                    title="Curtir"
                                                    onClick={clicarCurtir}
                                                >
                                                    <i className={curtida ? "fa-solid fa-heart" : "fa-regular fa-heart"}></i>
                                                </button>

                                                <button
                                                    type="button"
                                                    className="botao-icone-player"
                                                    title="Salvar na playlist"
                                                    onClick={() => setModalPlaylist(true)}
                                                >
                                                    <i className="fa-solid fa-list-ul"></i>
                                                </button>
                                            </div>

                                            <div className="controle-volume">
                                                <i className="fa-solid fa-volume-high"></i>
                                                <input
                                                    type="range"
                                                    min={0}
                                                    max={1}
                                                    step={0.05}
                                                    value={volume}
                                                    onChange={(e) => alterarVolume(Number(e.target.value))}
                                                    className="slider-volume"
                                                />
                                                <span>{Math.round(volume * 100)}%</span>
                                            </div>
                                        </>
                                    )}
                                </section>

                                <section className="card-ficha-tecnica">
                                    <h2>Ficha Técnica</h2>

                                    <div className="grade-ficha">
                                        <div>
                                            <span>
                                                <i className="fa-regular fa-calendar"></i> Lançamento
                                            </span>
                                            <strong>{formatarDataBr(musica.dataLancamento)}</strong>
                                        </div>

                                        <div>
                                            <span>
                                                <i className="fa-regular fa-clock"></i> Duração
                                            </span>
                                            <strong>
                                                {formatarTempo(musica.duracaoSegundos)} ({musica.duracaoSegundos}s)
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Data de Cadastro</span>
                                            <strong>{formatarDataBr(musica.dataCadastro)}</strong>
                                        </div>

                                        <div>
                                            <span>Reproduções</span>
                                            <strong>{musica.reproducoes ?? 0}</strong>
                                        </div>
                                    </div>

                                    <div className="ficha-generos">
                                        <span>Gêneros Vinculados</span>
                                        <div className="badges-generos-ficha">
                                            {musica.idGenero.map((g) => (
                                                <span key={g.idGenero} className="badge-genero-ficha">
                                                    {g.nome}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </section>
                            </div>

                            {/* COLUNA DIREITA: LETRA DA MÚSICA */}
                            <section className="card-letra">
                                <div className="cabecalho-letra">
                                    <div>
                                        <i className="fa-regular fa-file-lines"></i>
                                        <h2>Letra da Música</h2>
                                    </div>
                                    <span>{linhasLetra} linhas</span>
                                </div>

                                <div className="conteudo-letra">
                                    {estrofesLetra.length > 0 ? (
                                        estrofesLetra.map((estrofe, idx) => (
                                            <p key={idx} className="estrofe-letra">
                                                {estrofe}
                                            </p>
                                        ))
                                    ) : carregandoLetra ? (
                                        <p className="sem-letra">
                                            Buscando letra na API...
                                        </p>
                                    ) : (
                                        <p className="sem-letra">
                                            Letra não encontrada na API para esta faixa.
                                        </p>
                                    )}
                                </div>
                            </section>
                        </div>

                        {/* COMENTÁRIOS */}
                        <section className="card-comentarios">
                            <h2>Comentários ({comentarios.length})</h2>

                            <form onSubmit={enviarComentario} className="form-comentario">
                                <input
                                    type="text"
                                    placeholder="Escreva um comentário sobre essa música..."
                                    value={novoComentario}
                                    onChange={(e) => setNovoComentario(e.target.value)}
                                    maxLength={500}
                                    required
                                />
                                <button type="submit">Comentar</button>
                            </form>

                            {erroComentario && <p className="erro-formulario">{erroComentario}</p>}

                            <div className="lista-comentarios">
                                {comentarios.length === 0 && (
                                    <p className="sem-comentarios">Nenhum comentário ainda. Seja o primeiro!</p>
                                )}

                                {comentarios.map((c) => {
                                    const podeExcluir =
                                        usuarioAtual?.tipoUsuario === "Admin" ||
                                        usuarioAtual?.idUsuario === c.idUsuario;
                                    return (
                                        <div key={c.idComentario} className="item-comentario">
                                            <div>
                                                <strong>{c.nomeUsuario}</strong>
                                                <small>{formatarDataBr(c.dataCadastro)}</small>
                                                <p>{c.texto}</p>
                                            </div>
                                            {podeExcluir && (
                                                <button
                                                    type="button"
                                                    className="btn-excluir-comentario"
                                                    onClick={() => apagarComentario(c.idComentario)}
                                                    title="Excluir comentário"
                                                >
                                                    <i className="fa-regular fa-trash-can"></i>
                                                </button>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    </>
                )}

                {modalPlaylist && musica && (
                    <ModalPlaylist
                        tituloMusica={musica.titulo}
                        aoFechar={() => setModalPlaylist(false)}
                    />
                )}
            </main>
        </div>
    );
}

export default Detalhes;
