import { useState, type FormEvent } from "react";
import {
    alternarMusicaNaPlaylist,
    criarPlaylist,
    obterPlaylists,
    type PlaylistLocal
} from "../services/bibliotecaService";
import "./ModalPlaylist.css";

interface Props {
    tituloMusica: string;
    aoFechar: () => void;
}

function ModalPlaylist({ tituloMusica, aoFechar }: Props) {
    const [playlists, setPlaylists] = useState<PlaylistLocal[]>(obterPlaylists);
    const [novoNome, setNovoNome] = useState("");

    function clicarPlaylist(idPlaylist: string) {
        setPlaylists(alternarMusicaNaPlaylist(idPlaylist, tituloMusica));
    }

    function criarEAdicionar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        if (!novoNome.trim()) return;

        const atualizadas = criarPlaylist(novoNome.trim(), "", tituloMusica);
        setPlaylists(atualizadas);
        setNovoNome("");
    }

    return (
        <div className="modal-fundo" onClick={aoFechar}>
            <div className="modal-conteudo modal-playlist-box" onClick={(e) => e.stopPropagation()}>
                <div className="cabecalho-modal-playlist">
                    <div>
                        <h2>Salvar na playlist</h2>
                        <p className="subtitulo-modal-playlist">{tituloMusica}</p>
                    </div>
                    <button type="button" className="fechar-modal" onClick={aoFechar}>
                        <i className="fa-solid fa-xmark"></i>
                    </button>
                </div>

                <div className="lista-escolher-playlist">
                    {playlists.length === 0 && (
                        <p className="texto-sem-playlist">Nenhuma playlist criada ainda.</p>
                    )}

                    {playlists.map((pl) => {
                        const selecionada = pl.titulosMusicas.includes(tituloMusica);
                        return (
                            <button
                                key={pl.id}
                                type="button"
                                className={selecionada ? "opcao-playlist selecionada" : "opcao-playlist"}
                                onClick={() => clicarPlaylist(pl.id)}
                            >
                                <div>
                                    <strong>{pl.nome}</strong>
                                    <span>{pl.titulosMusicas.length} faixas</span>
                                </div>
                                <i className={selecionada ? "fa-solid fa-circle-check" : "fa-regular fa-circle"}></i>
                            </button>
                        );
                    })}
                </div>

                <form onSubmit={criarEAdicionar} className="form-criar-playlist-rapido">
                    <input
                        type="text"
                        placeholder="Ou digite o nome de uma nova playlist..."
                        value={novoNome}
                        onChange={(e) => setNovoNome(e.target.value)}
                    />
                    <button type="submit">Criar e adicionar</button>
                </form>
            </div>
        </div>
    );
}

export default ModalPlaylist;
