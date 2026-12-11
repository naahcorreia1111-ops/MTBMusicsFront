import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import MenuLateral from "../../components/MenuLateral";
import MenuUsuario from "../../components/MenuUsuario";
import { listarMusicas } from "../../api/musicas";
import {
    alternarCurtida,
    criarPlaylist,
    excluirPlaylist,
    obterCurtidas,
    obterPlaylists,
    removerDaPlaylist,
    type PlaylistLocal
} from "../../services/bibliotecaService";
import { obterMidiaMusica } from "../../services/clipeService";
import type { Musica } from "../../types/musica";
import capaRetro from "../../assets/capa-retro.jpg";
import "./Biblioteca.css";

function formatarDuracao(segundos: number) {
    const min = Math.floor(segundos / 60);
    const seg = segundos % 60;
    return `${String(min).padStart(2, "0")}:${String(seg).padStart(2, "0")}`;
}

function Biblioteca() {
    const [musicasApi, setMusicasApi] = useState<Musica[]>([]);
    const [curtidas, setCurtidas] = useState<string[]>(obterCurtidas);
    const [playlists, setPlaylists] = useState<PlaylistLocal[]>(obterPlaylists);
    const [selecionada, setSelecionada] = useState<"curtidas" | string | null>(null);

    const [modalAberto, setModalAberto] = useState(false);
    const [nomePlaylist, setNomePlaylist] = useState("");
    const [descricaoPlaylist, setDescricaoPlaylist] = useState("");

    useEffect(() => {
        listarMusicas(1, 100, "")
            .then((res) => setMusicasApi(res.items))
            .catch((err) => console.error("Erro ao carregar músicas da biblioteca:", err));
    }, []);

    function salvarNovaPlaylist(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        if (!nomePlaylist.trim()) return;

        const atualizadas = criarPlaylist(nomePlaylist.trim(), descricaoPlaylist.trim());
        setPlaylists(atualizadas);
        setNomePlaylist("");
        setDescricaoPlaylist("");
        setModalAberto(false);
    }

    function buscarMusicaPorTitulo(titulo: string): Musica | undefined {
        return musicasApi.find((m) => m.titulo.toLowerCase() === titulo.toLowerCase());
    }

    function descurtir(titulo: string) {
        setCurtidas(alternarCurtida(titulo));
    }

    function tirarDaPlaylist(idPlaylist: string, titulo: string) {
        setPlaylists(removerDaPlaylist(idPlaylist, titulo));
    }

    function apagarPlaylist(idPlaylist: string, nome: string) {
        if (!confirm(`Deseja excluir a playlist "${nome}"?`)) return;
        setPlaylists(excluirPlaylist(idPlaylist));
        setSelecionada(null);
    }

    const playlistAberta =
        selecionada && selecionada !== "curtidas"
            ? playlists.find((p) => p.id === selecionada) ?? null
            : null;

    const titulosExibidos =
        selecionada === "curtidas"
            ? curtidas
            : playlistAberta
            ? playlistAberta.titulosMusicas
            : [];

    return (
        <div className="layout-principal">
            <MenuLateral />

            <main className="conteudo-principal">
                <header className="cabecalho">
                    <div className="titulo-pagina">
                        <h1>Sua Biblioteca</h1>
                        <p>Suas playlists criadas e músicas curtidas organizadas em um só lugar.</p>
                    </div>

                    <MenuUsuario />
                </header>

                {selecionada === null ? (
                    <>
                        <div className="acoes-biblioteca">
                            <button
                                type="button"
                                className="botao-nova-playlist"
                                onClick={() => setModalAberto(true)}
                            >
                                <i className="fa-solid fa-plus"></i>
                                Nova playlist
                            </button>
                        </div>

                        <section className="grade-biblioteca">
                            <button
                                type="button"
                                className="card-biblioteca card-curtidas"
                                onClick={() => setSelecionada("curtidas")}
                            >
                                <div className="capa-curtidas">
                                    <i className="fa-solid fa-heart"></i>
                                </div>
                                <h3>Músicas Curtidas</h3>
                                <p>{curtidas.length} faixas curtidas</p>
                                <ul className="lista-faixas-mini">
                                    {curtidas.slice(0, 4).map((titulo) => (
                                        <li key={titulo}>{titulo}</li>
                                    ))}
                                </ul>
                            </button>

                            {playlists.map((playlist) => {
                                const primeira = playlist.titulosMusicas[0];
                                const midia = primeira ? obterMidiaMusica(primeira) : undefined;
                                return (
                                    <button
                                        key={playlist.id}
                                        type="button"
                                        className="card-biblioteca"
                                        onClick={() => setSelecionada(playlist.id)}
                                    >
                                        <img
                                            className="capa-playlist"
                                            src={midia?.capaUrl || capaRetro}
                                            alt={playlist.nome}
                                        />
                                        <h3>{playlist.nome}</h3>
                                        <p>{playlist.descricao || `${playlist.titulosMusicas.length} faixas`}</p>
                                        <ul className="lista-faixas-mini">
                                            {playlist.titulosMusicas.slice(0, 5).map((titulo) => (
                                                <li key={titulo}>{titulo}</li>
                                            ))}
                                        </ul>
                                    </button>
                                );
                            })}
                        </section>
                    </>
                ) : (
                    <section className="detalhe-playlist">
                        <button
                            type="button"
                            className="botao-voltar-biblioteca"
                            onClick={() => setSelecionada(null)}
                        >
                            <i className="fa-solid fa-arrow-left"></i>
                            Voltar à Biblioteca
                        </button>

                        <div className="cabecalho-playlist">
                            {selecionada === "curtidas" ? (
                                <div className="capa-playlist-grande capa-curtidas">
                                    <i className="fa-solid fa-heart"></i>
                                </div>
                            ) : (
                                <img
                                    className="capa-playlist-grande"
                                    src={
                                        (playlistAberta?.titulosMusicas[0] &&
                                            obterMidiaMusica(playlistAberta.titulosMusicas[0])?.capaUrl) ||
                                        capaRetro
                                    }
                                    alt={playlistAberta?.nome || "Playlist"}
                                />
                            )}

                            <div className="info-playlist">
                                <span className="tag-playlist">
                                    {selecionada === "curtidas" ? "COLEÇÃO AUTOMÁTICA" : "PLAYLIST PESSOAL"}
                                </span>
                                <h2>{selecionada === "curtidas" ? "Músicas Curtidas" : playlistAberta?.nome}</h2>
                                <p>
                                    {selecionada === "curtidas"
                                        ? "Todas as faixas que você favoritou no catálogo MTB Musics."
                                        : playlistAberta?.descricao}
                                </p>
                                <span className="contagem-playlist">
                                    {titulosExibidos.length} músicas
                                </span>

                                {playlistAberta && (
                                    <button
                                        type="button"
                                        className="botao-excluir-playlist"
                                        onClick={() => apagarPlaylist(playlistAberta.id, playlistAberta.nome)}
                                    >
                                        <i className="fa-regular fa-trash-can"></i>
                                        Excluir playlist
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="lista-faixas-playlist">
                            {titulosExibidos.length === 0 && (
                                <p className="vazio-playlist">Nenhuma música nesta lista ainda.</p>
                            )}

                            {titulosExibidos.map((titulo, index) => {
                                const musica = buscarMusicaPorTitulo(titulo);
                                const midia = obterMidiaMusica(titulo);
                                return (
                                    <div key={titulo} className="item-faixa-playlist">
                                        <span className="numero-faixa">
                                            {String(index + 1).padStart(2, "0")}
                                        </span>

                                        <img
                                            src={musica?.capaUrl || midia?.capaUrl || capaRetro}
                                            alt={titulo}
                                            className="thumb-faixa"
                                        />

                                        <div className="dados-faixa-playlist">
                                            {musica ? (
                                                <Link to={`/detalhes/${musica.idMusica}`}>
                                                    <strong>{musica.titulo}</strong>
                                                </Link>
                                            ) : (
                                                <strong>{titulo}</strong>
                                            )}
                                            <span>
                                                {musica
                                                    ? `${musica.artista} • ${musica.idGenero
                                                          .map((g) => g.nome)
                                                          .join(", ")}`
                                                    : "Faixa do catálogo"}
                                            </span>
                                        </div>

                                        <span className="duracao-faixa">
                                            {musica ? formatarDuracao(musica.duracaoSegundos) : "--:--"}
                                        </span>

                                        <div className="acoes-faixa-playlist">
                                            {musica && (
                                                <Link
                                                    to={`/detalhes/${musica.idMusica}`}
                                                    className="botao-tocar-faixa"
                                                    title="Abrir player"
                                                >
                                                    <i className="fa-solid fa-play"></i>
                                                </Link>
                                            )}

                                            <button
                                                type="button"
                                                className="botao-remover-faixa"
                                                title="Remover"
                                                onClick={() =>
                                                    selecionada === "curtidas"
                                                        ? descurtir(titulo)
                                                        : playlistAberta &&
                                                          tirarDaPlaylist(playlistAberta.id, titulo)
                                                }
                                            >
                                                <i
                                                    className={
                                                        selecionada === "curtidas"
                                                            ? "fa-solid fa-heart"
                                                            : "fa-regular fa-trash-can"
                                                    }
                                                ></i>
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                )}

                {modalAberto && (
                    <div className="modal-fundo">
                        <div className="modal-conteudo">
                            <h2>Nova Playlist</h2>

                            <form onSubmit={salvarNovaPlaylist} className="form-modal">
                                <div className="campo-modal">
                                    <label htmlFor="nome-pl">Nome da playlist</label>
                                    <input
                                        id="nome-pl"
                                        type="text"
                                        value={nomePlaylist}
                                        onChange={(e) => setNomePlaylist(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="campo-modal">
                                    <label htmlFor="desc-pl">Descrição</label>
                                    <textarea
                                        id="desc-pl"
                                        rows={3}
                                        value={descricaoPlaylist}
                                        onChange={(e) => setDescricaoPlaylist(e.target.value)}
                                    />
                                </div>

                                <div className="botoes-modal">
                                    <button
                                        type="button"
                                        className="botao-cancelar"
                                        onClick={() => setModalAberto(false)}
                                    >
                                        Cancelar
                                    </button>
                                    <button type="submit" className="botao-salvar">
                                        Criar
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

export default Biblioteca;
