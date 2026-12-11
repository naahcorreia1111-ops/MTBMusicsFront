import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import MenuLateral from "../../components/MenuLateral";
import MenuUsuario from "../../components/MenuUsuario";
import {
    buscarMusicaId,
    cadastrarMusica,
    editarMusica,
    excluirMusica,
    listarMusicas
} from "../../api/musicas";
import { cadastrarGenero, listarGeneros } from "../../api/generos";
import { extrairMensagemErro } from "../../api/erroHelper";
import { obterUsuario } from "../../services/sessaoService";
import type { Musica } from "../../types/musica";
import type { Genero } from "../../types/genero";
import "./Musicas.css";

function Musicas() {
    const usuario = obterUsuario();
    const ehAdmin = usuario?.tipoUsuario === "Admin";

    const [musicas, setMusicas] = useState<Musica[]>([]);
    const [generos, setGeneros] = useState<Genero[]>([]);
    const [busca, setBusca] = useState("");
    const [pagina, setPagina] = useState(1);
    const [total, setTotal] = useState(0);
    const tamanhoPagina = 10;

    const [carregando, setCarregando] = useState(true);
    const [modalAberto, setModalAberto] = useState(false);
    const [idEdicao, setIdEdicao] = useState<number | null>(null);

    const [titulo, setTitulo] = useState("");
    const [artista, setArtista] = useState("");
    const [dataLancamento, setDataLancamento] = useState("");
    const [duracaoSegundos, setDuracaoSegundos] = useState("");
    const [capaUrl, setCapaUrl] = useState("");
    const [videoUrl, setVideoUrl] = useState("");
    const [youtubeId, setYoutubeId] = useState("");
    const [letra, setLetra] = useState("");
    const [generosSelecionados, setGenerosSelecionados] = useState<number[]>([]);
    const [textoGenero, setTextoGenero] = useState("");
    const [salvando, setSalvando] = useState(false);
    const [erroModal, setErroModal] = useState("");

    async function carregarMusicas() {
        setCarregando(true);
        try {
            const resposta = await listarMusicas(pagina, tamanhoPagina, busca);
            setMusicas(resposta.items);
            setTotal(resposta.total);
        } catch (err) {
            console.error("Erro ao carregar músicas:", err);
            alert("Não foi possível carregar as músicas.");
        } finally {
            setCarregando(false);
        }
    }

    async function carregarGeneros() {
        try {
            const lista = await listarGeneros();
            setGeneros(lista);
        } catch (err) {
            console.error("Erro ao carregar gêneros:", err);
        }
    }

    useEffect(() => {
        carregarMusicas();
    }, [pagina, busca]);

    useEffect(() => {
        carregarGeneros();
    }, []);

    function abrirModalCadastro() {
        setIdEdicao(null);
        setTitulo("");
        setArtista("");
        setDataLancamento("");
        setDuracaoSegundos("");
        setCapaUrl("");
        setVideoUrl("");
        setYoutubeId("");
        setLetra("");
        setGenerosSelecionados([]);
        setTextoGenero("");
        setErroModal("");
        setModalAberto(true);
    }

    async function abrirModalEdicao(id: number) {
        try {
            const musica = await buscarMusicaId(id);
            setIdEdicao(musica.idMusica);
            setTitulo(musica.titulo);
            setArtista(musica.artista);
            setDataLancamento(musica.dataLancamento.substring(0, 10));
            setDuracaoSegundos(String(musica.duracaoSegundos));
            setCapaUrl(musica.capaUrl ?? "");
            setVideoUrl(musica.videoUrl ?? "");
            setYoutubeId(musica.youtubeId ?? "");
            setLetra(musica.letra ?? "");
            setGenerosSelecionados(musica.idGenero.map((g) => g.idGenero));
            setTextoGenero("");
            setErroModal("");
            setModalAberto(true);
        } catch (err) {
            console.error("Erro ao buscar música:", err);
            alert("Não foi possível carregar a música para edição.");
        }
    }

    function removerGeneroSelecionado(idGenero: number) {
        setGenerosSelecionados((atual) => atual.filter((id) => id !== idGenero));
    }

    async function adicionarGeneroDigitado() {
        const nomeLimpo = textoGenero.trim();
        if (!nomeLimpo) return;

        const existente = generos.find(
            (g) => g.nome.toLowerCase() === nomeLimpo.toLowerCase()
        );

        if (existente) {
            if (!generosSelecionados.includes(existente.idGenero)) {
                setGenerosSelecionados((atual) => [...atual, existente.idGenero]);
            }
            setTextoGenero("");
            return;
        }

        try {
            const criado = await cadastrarGenero(nomeLimpo);
            setGeneros((atual) => [...atual, criado]);
            setGenerosSelecionados((atual) => [...atual, criado.idGenero]);
            setTextoGenero("");
        } catch (err) {
            console.error("Erro ao cadastrar gênero:", err);
            alert("Não foi possível adicionar o gênero.");
        }
    }

    async function salvarMusica(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        if (salvando) return;
        setErroModal("");

        if (generosSelecionados.length === 0) {
            setErroModal("Digite e adicione pelo menos um gênero antes de salvar.");
            return;
        }

        const matchYt = youtubeId.trim().match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/);
        const ytFinal = matchYt ? matchYt[1] : youtubeId.trim() || null;

        const dados = {
            titulo,
            artista,
            dataLancamento,
            duracaoSegundos: Number(duracaoSegundos),
            capaUrl: capaUrl.trim() || null,
            videoUrl: videoUrl.trim() || null,
            youtubeId: ytFinal,
            letra: letra.trim() || null,
            idGeneros: generosSelecionados
        };

        try {
            setSalvando(true);
            if (idEdicao === null) {
                await cadastrarMusica(dados);
            } else {
                await editarMusica(idEdicao, dados);
            }

            setModalAberto(false);
            await carregarMusicas();
        } catch (err) {
            console.error("Erro ao salvar música:", err);
            setErroModal(extrairMensagemErro(err, "Não foi possível salvar a música."));
        } finally {
            setSalvando(false);
        }
    }

    async function removerMusica(id: number, nome: string) {
        if (!confirm(`Deseja realmente excluir "${nome}"?`)) return;

        try {
            await excluirMusica(id);
            await carregarMusicas();
        } catch (err) {
            console.error("Erro ao excluir música:", err);
            alert("Não foi possível excluir a música.");
        }
    }

    const totalPaginas = Math.max(1, Math.ceil(total / tamanhoPagina));

    return (
        <div className="layout-principal">
            <MenuLateral />

            <main className="conteudo-principal">
                <header className="cabecalho">
                    <div className="titulo-pagina">
                        <h1>Gestão de Músicas</h1>
                        <p>Cadastre, edite e gerencie faixas e seus vínculos com gêneros musicais.</p>
                    </div>

                    <MenuUsuario />
                </header>

                <section className="barra-acoes-musicas">
                    <div className="campo-pesquisa">
                        <i className="fa-solid fa-magnifying-glass"></i>
                        <input
                            type="search"
                            placeholder="Buscar na tabela..."
                            value={busca}
                            onChange={(e) => {
                                setBusca(e.target.value);
                                setPagina(1);
                            }}
                        />
                    </div>

                    {ehAdmin && (
                        <button type="button" className="botao-nova-musica" onClick={abrirModalCadastro}>
                            <i className="fa-solid fa-plus"></i>
                            Nova Música
                        </button>
                    )}
                </section>

                <section className="tabela-musicas">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Título / Artista</th>
                                <th>Gêneros</th>
                                <th>Lançamento</th>
                                <th>Duração</th>
                                <th>Ações</th>
                            </tr>
                        </thead>

                        <tbody>
                            {carregando && (
                                <tr>
                                    <td colSpan={6}>Carregando músicas...</td>
                                </tr>
                            )}

                            {!carregando && musicas.length === 0 && (
                                <tr>
                                    <td colSpan={6}>Nenhuma música encontrada.</td>
                                </tr>
                            )}

                            {!carregando &&
                                musicas.map((musica) => (
                                    <tr key={musica.idMusica}>
                                        <td className="coluna-id">
                                            #{String(musica.idMusica).padStart(3, "0")}
                                        </td>
                                        <td>
                                            <Link to={`/detalhes/${musica.idMusica}`} className="titulo-tabela">
                                                <strong>{musica.titulo}</strong>
                                                <span>{musica.artista}</span>
                                            </Link>
                                        </td>
                                        <td>{musica.idGenero.map((g) => g.nome).join(" • ")}</td>
                                        <td>{musica.dataLancamento.substring(0, 10).split("-").reverse().join("/")}</td>
                                        <td>
                                            {String(Math.floor(musica.duracaoSegundos / 60)).padStart(2, "0")}:
                                            {String(musica.duracaoSegundos % 60).padStart(2, "0")}
                                        </td>
                                        <td className="acoes">
                                            {ehAdmin && (
                                                <>
                                                    <button
                                                        type="button"
                                                        className="botao-acao"
                                                        title="Editar"
                                                        onClick={() => abrirModalEdicao(musica.idMusica)}
                                                    >
                                                        <i className="fa-regular fa-pen-to-square"></i>
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="botao-acao"
                                                        title="Excluir"
                                                        onClick={() => removerMusica(musica.idMusica, musica.titulo)}
                                                    >
                                                        <i className="fa-regular fa-trash-can"></i>
                                                    </button>
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                        </tbody>
                    </table>
                </section>

                <div className="paginacao">
                    <button
                        type="button"
                        disabled={pagina <= 1}
                        onClick={() => setPagina(pagina - 1)}
                    >
                        Anterior
                    </button>
                    <span>
                        Página {pagina} de {totalPaginas}
                    </span>
                    <button
                        type="button"
                        disabled={pagina >= totalPaginas}
                        onClick={() => setPagina(pagina + 1)}
                    >
                        Próxima
                    </button>
                </div>

                {modalAberto && (
                    <div className="modal-fundo">
                        <div className="modal-conteudo">
                            <h2>{idEdicao === null ? "Cadastrar Música" : "Editar Música"}</h2>

                            {erroModal && <p className="erro-formulario">{erroModal}</p>}

                            <form onSubmit={salvarMusica} className="form-modal" noValidate>
                                <div className="campo-modal">
                                    <label htmlFor="titulo">Título</label>
                                    <input
                                        id="titulo"
                                        type="text"
                                        value={titulo}
                                        onChange={(e) => setTitulo(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="campo-modal">
                                    <label htmlFor="artista">Artista</label>
                                    <input
                                        id="artista"
                                        type="text"
                                        value={artista}
                                        onChange={(e) => setArtista(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="linha-dupla">
                                    <div className="campo-modal">
                                        <label htmlFor="dataLancamento">Data de Lançamento</label>
                                        <input
                                            id="dataLancamento"
                                            type="date"
                                            value={dataLancamento}
                                            onChange={(e) => setDataLancamento(e.target.value)}
                                            required
                                        />
                                    </div>

                                    <div className="campo-modal">
                                        <label htmlFor="duracao">Duração (segundos)</label>
                                        <input
                                            id="duracao"
                                            type="number"
                                            min={1}
                                            value={duracaoSegundos}
                                            onChange={(e) => setDuracaoSegundos(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="campo-modal">
                                    <label htmlFor="capaUrl">URL da Capa (opcional)</label>
                                    <input
                                        id="capaUrl"
                                        type="url"
                                        placeholder="https://..."
                                        value={capaUrl}
                                        onChange={(e) => setCapaUrl(e.target.value)}
                                    />
                                </div>

                                <div className="campo-modal">
                                    <label htmlFor="videoUrl">URL do Clipe 30s (opcional)</label>
                                    <input
                                        id="videoUrl"
                                        type="url"
                                        placeholder="https://..."
                                        value={videoUrl}
                                        onChange={(e) => setVideoUrl(e.target.value)}
                                    />
                                </div>

                                <div className="campo-modal">
                                    <label htmlFor="youtubeId">Link ou ID do YouTube (para música completa no Vinil)</label>
                                    <input
                                        id="youtubeId"
                                        type="text"
                                        placeholder="Ex: https://www.youtube.com/watch?v=... ou fJ9rUzIMcZQ"
                                        value={youtubeId}
                                        onChange={(e) => setYoutubeId(e.target.value)}
                                    />
                                </div>

                                <div className="campo-modal">
                                    <label htmlFor="genero-digitavel">Gêneros (digite e adicione)</label>

                                    <div className="novo-genero-linha">
                                        <input
                                            id="genero-digitavel"
                                            list="lista-generos-sugestao"
                                            type="text"
                                            placeholder="Ex: Pagodão Baiano, K-Pop, Pop..."
                                            value={textoGenero}
                                            onChange={(e) => setTextoGenero(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter") {
                                                    e.preventDefault();
                                                    adicionarGeneroDigitado();
                                                }
                                            }}
                                        />
                                        <datalist id="lista-generos-sugestao">
                                            {generos.map((g) => (
                                                <option key={g.idGenero} value={g.nome} />
                                            ))}
                                        </datalist>
                                        <button type="button" onClick={adicionarGeneroDigitado}>
                                            Adicionar
                                        </button>
                                    </div>

                                    <div className="chips-generos">
                                        {generosSelecionados.map((idG) => {
                                            const gen = generos.find((g) => g.idGenero === idG);
                                            if (!gen) return null;
                                            return (
                                                <span key={idG} className="chip-genero">
                                                    {gen.nome}
                                                    <button
                                                        type="button"
                                                        onClick={() => removerGeneroSelecionado(idG)}
                                                        title="Remover"
                                                    >
                                                        ×
                                                    </button>
                                                </span>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="campo-modal">
                                    <label htmlFor="letra">Letra (opcional)</label>
                                    <textarea
                                        id="letra"
                                        rows={4}
                                        value={letra}
                                        onChange={(e) => setLetra(e.target.value)}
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
                                    <button type="submit" className="botao-salvar" disabled={salvando}>
                                        {salvando ? "Salvando..." : "Salvar"}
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

export default Musicas;
