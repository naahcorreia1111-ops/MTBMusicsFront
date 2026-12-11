import { useEffect, useState, type FormEvent } from "react";
import MenuLateral from "../../components/MenuLateral";
import MenuUsuario from "../../components/MenuUsuario";
import {
    cadastrarGenero,
    editarGenero,
    excluirGenero,
    listarGeneros
} from "../../api/generos";
import { extrairMensagemErro } from "../../api/erroHelper";
import type { Genero } from "../../types/genero";
import "./Generos.css";

function Generos() {
    const [generos, setGeneros] = useState<Genero[]>([]);
    const [busca, setBusca] = useState("");
    const [carregando, setCarregando] = useState(true);

    const [modalAberto, setModalAberto] = useState(false);
    const [idEdicao, setIdEdicao] = useState<number | null>(null);
    const [nome, setNome] = useState("");
    const [descricao, setDescricao] = useState("");
    const [salvando, setSalvando] = useState(false);
    const [erroModal, setErroModal] = useState("");

    async function carregarGeneros() {
        setCarregando(true);
        try {
            const lista = await listarGeneros();
            setGeneros(lista);
        } catch (err) {
            console.error("Erro ao carregar gêneros:", err);
            alert("Não foi possível carregar os gêneros.");
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        carregarGeneros();
    }, []);

    const generosFiltrados = generos.filter((g) =>
        g.nome.toLowerCase().includes(busca.toLowerCase())
    );

    function abrirModalCadastro() {
        setIdEdicao(null);
        setNome("");
        setDescricao("");
        setErroModal("");
        setModalAberto(true);
    }

    function abrirModalEdicao(genero: Genero) {
        setIdEdicao(genero.idGenero);
        setNome(genero.nome);
        setDescricao(genero.descricao ?? "");
        setErroModal("");
        setModalAberto(true);
    }

    async function salvarGenero(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        if (salvando) return;
        setErroModal("");

        try {
            setSalvando(true);
            if (idEdicao === null) {
                await cadastrarGenero(nome.trim(), descricao.trim() || undefined);
            } else {
                await editarGenero(idEdicao, nome.trim(), descricao.trim() || undefined);
            }

            setModalAberto(false);
            await carregarGeneros();
        } catch (err) {
            console.error("Erro ao salvar gênero:", err);
            setErroModal(extrairMensagemErro(err, "Não foi possível salvar o gênero."));
        } finally {
            setSalvando(false);
        }
    }

    async function removerGenero(genero: Genero) {
        if (!confirm(`Deseja realmente excluir o gênero "${genero.nome}"?`)) return;

        try {
            await excluirGenero(genero.idGenero);
            await carregarGeneros();
        } catch (err) {
            console.error("Erro ao excluir gênero:", err);
            alert("Não foi possível excluir o gênero (verifique se existem músicas vinculadas).");
        }
    }

    return (
        <div className="layout-principal">
            <MenuLateral />

            <main className="conteudo-principal">
                <header className="cabecalho">
                    <div className="titulo-pagina">
                        <h1>Gestão de Gêneros</h1>
                        <p>Cadastre e edite os gêneros musicais do acervo.</p>
                    </div>

                    <MenuUsuario />
                </header>

                <section className="barra-acoes-generos">
                    <div className="campo-pesquisa">
                        <i className="fa-solid fa-magnifying-glass"></i>
                        <input
                            type="search"
                            placeholder="Filtrar gêneros..."
                            value={busca}
                            onChange={(e) => setBusca(e.target.value)}
                        />
                    </div>

                    <button type="button" className="botao-novo-genero" onClick={abrirModalCadastro}>
                        <i className="fa-solid fa-plus"></i>
                        Novo Gênero
                    </button>
                </section>

                <section className="tabela-generos">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Gênero</th>
                                <th>Descrição</th>
                                <th>Ações</th>
                            </tr>
                        </thead>

                        <tbody>
                            {carregando && (
                                <tr>
                                    <td colSpan={4}>Carregando gêneros...</td>
                                </tr>
                            )}

                            {!carregando && generosFiltrados.length === 0 && (
                                <tr>
                                    <td colSpan={4}>Nenhum gênero encontrado.</td>
                                </tr>
                            )}

                            {!carregando &&
                                generosFiltrados.map((genero) => (
                                    <tr key={genero.idGenero}>
                                        <td className="id-genero">
                                            #{String(genero.idGenero).padStart(2, "0")}
                                        </td>
                                        <td>
                                            <strong>{genero.nome}</strong>
                                        </td>
                                        <td className="descricao-genero">
                                            {genero.descricao || "Sem descrição"}
                                        </td>
                                        <td className="acoes">
                                            <button
                                                type="button"
                                                className="botao-acao"
                                                title="Editar"
                                                onClick={() => abrirModalEdicao(genero)}
                                            >
                                                <i className="fa-regular fa-pen-to-square"></i>
                                            </button>

                                            <button
                                                type="button"
                                                className="botao-acao"
                                                title="Excluir"
                                                onClick={() => removerGenero(genero)}
                                            >
                                                <i className="fa-regular fa-trash-can"></i>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                        </tbody>
                    </table>
                </section>

                {modalAberto && (
                    <div className="modal-fundo">
                        <div className="modal-conteudo">
                            <h2>{idEdicao === null ? "Novo Gênero" : "Editar Gênero"}</h2>

                            {erroModal && <p className="erro-formulario">{erroModal}</p>}

                            <form onSubmit={salvarGenero} className="form-modal" noValidate>
                                <div className="campo-modal">
                                    <label htmlFor="nome-genero">Nome</label>
                                    <input
                                        id="nome-genero"
                                        type="text"
                                        value={nome}
                                        onChange={(e) => setNome(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="campo-modal">
                                    <label htmlFor="descricao-genero">Descrição</label>
                                    <textarea
                                        id="descricao-genero"
                                        rows={3}
                                        value={descricao}
                                        onChange={(e) => setDescricao(e.target.value)}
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

export default Generos;
