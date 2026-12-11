import { useEffect, useState, type FormEvent } from "react";
import MenuLateral from "../../components/MenuLateral";
import MenuUsuario from "../../components/MenuUsuario";
import {
    cadastrarUsuario,
    editarUsuario,
    excluirUsuario,
    listarUsuarios
} from "../../api/usuarios";
import { extrairMensagemErro } from "../../api/erroHelper";
import type { Usuario } from "../../types/usuario";
import "./Usuarios.css";

function Usuarios() {
    const [usuarios, setUsuarios] = useState<Usuario[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [busca, setBusca] = useState("");
    const [filtroTipo, setFiltroTipo] = useState("");
    const [filtroStatus, setFiltroStatus] = useState("");

    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [tipoUsuario, setTipoUsuario] = useState<"Admin" | "Usuario">("Usuario");
    const [idEdicao, setIdEdicao] = useState<number | null>(null);
    const [salvando, setSalvando] = useState(false);
    const [erroForm, setErroForm] = useState("");
    const [sucessoForm, setSucessoForm] = useState("");

    async function carregarUsuarios() {
        setCarregando(true);
        try {
            const resposta = await listarUsuarios();
            setUsuarios(resposta);
        } catch (err) {
            console.error("Erro ao carregar usuários:", err);
            setErroForm(extrairMensagemErro(err, "Não foi possível carregar os usuários."));
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        carregarUsuarios();
    }, []);

    const usuariosFiltrados = usuarios.filter((u) => {
        const correspondeBusca =
            u.nome.toLowerCase().includes(busca.toLowerCase()) ||
            u.email.toLowerCase().includes(busca.toLowerCase());

        const correspondeTipo = filtroTipo === "" || u.tipoUsuario === filtroTipo;
        const correspondeStatus = filtroStatus === "" || String(u.ativo) === filtroStatus;

        return correspondeBusca && correspondeTipo && correspondeStatus;
    });

    function limparFormulario() {
        setNome("");
        setEmail("");
        setSenha("");
        setTipoUsuario("Usuario");
        setIdEdicao(null);
        setErroForm("");
        setSucessoForm("");
    }

    async function salvarUsuario(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        if (salvando) return;
        setErroForm("");
        setSucessoForm("");

        try {
            setSalvando(true);
            if (idEdicao === null) {
                await cadastrarUsuario({ nome, email, senha, tipoUsuario });
                setSucessoForm("Usuário cadastrado com sucesso!");
            } else {
                await editarUsuario(idEdicao, {
                    nome,
                    email,
                    senha: senha.trim() || undefined
                });
                setSucessoForm("Usuário atualizado com sucesso!");
            }

            setNome("");
            setEmail("");
            setSenha("");
            setTipoUsuario("Usuario");
            setIdEdicao(null);
            await carregarUsuarios();
        } catch (err) {
            console.error("Erro ao salvar usuário:", err);
            setErroForm(extrairMensagemErro(err, "Não foi possível salvar o usuário."));
        } finally {
            setSalvando(false);
        }
    }

    function selecionarUsuario(u: Usuario) {
        setIdEdicao(u.idUsuario);
        setNome(u.nome);
        setEmail(u.email);
        setTipoUsuario(u.tipoUsuario);
        setSenha("");
        setErroForm("");
        setSucessoForm("");
    }

    async function removerUsuario(u: Usuario) {
        if (!confirm(`Deseja realmente desativar "${u.nome}"?`)) return;

        try {
            await excluirUsuario(u.idUsuario);
            await carregarUsuarios();
        } catch (err) {
            console.error("Erro ao excluir usuário:", err);
            setErroForm(extrairMensagemErro(err, "Não foi possível desativar o usuário."));
        }
    }

    return (
        <div className="layout-principal">
            <MenuLateral />

            <main className="conteudo-principal pagina-usuarios">
                <header className="cabecalho">
                    <div className="titulo-pagina">
                        <h1>Usuários</h1>
                        <p>Cadastre, edite ou remova usuários do sistema.</p>
                    </div>

                    <MenuUsuario />
                </header>

                <section className="secao-usuarios">
                    <h2>{idEdicao === null ? "Cadastrar Usuário" : "Editar Usuário"}</h2>

                    {erroForm && <p className="erro-formulario">{erroForm}</p>}
                    {sucessoForm && <p className="sucesso-formulario">{sucessoForm}</p>}

                    <form className="formulario-usuario" onSubmit={salvarUsuario} noValidate>
                        <div className="coluna-formulario">
                            <div className="campo-formulario">
                                <label htmlFor="nome">Nome</label>
                                <input
                                    type="text"
                                    id="nome"
                                    placeholder="Digite o nome completo"
                                    value={nome}
                                    onChange={(e) => setNome(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="campo-formulario">
                                <label htmlFor="email">E-mail</label>
                                <input
                                    type="email"
                                    id="email"
                                    placeholder="Digite o e-mail"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="coluna-formulario">
                            <div className="campo-formulario">
                                <label htmlFor="senha">
                                    Senha {idEdicao !== null ? "(opcional na edição)" : "(mínimo 8 caracteres)"}
                                </label>
                                <input
                                    type="password"
                                    id="senha"
                                    placeholder="Digite a senha (mín. 8 caracteres)"
                                    value={senha}
                                    onChange={(e) => setSenha(e.target.value)}
                                    required={idEdicao === null}
                                />
                            </div>

                            {idEdicao === null && (
                                <div className="campo-formulario">
                                    <label htmlFor="tipo">Tipo de usuário</label>
                                    <select
                                        id="tipo"
                                        value={tipoUsuario}
                                        onChange={(e) => setTipoUsuario(e.target.value as "Admin" | "Usuario")}
                                    >
                                        <option value="Usuario">Usuário</option>
                                        <option value="Admin">Administrador</option>
                                    </select>
                                </div>
                            )}

                            <div className="botoes-formulario">
                                <button type="button" className="botao-limpar" onClick={limparFormulario}>
                                    Limpar
                                </button>

                                <button type="submit" className="botao-salvar" disabled={salvando}>
                                    <i className="fa-solid fa-floppy-disk"></i>
                                    {salvando ? "Salvando..." : "Salvar Usuário"}
                                </button>
                            </div>
                        </div>
                    </form>
                </section>

                <section className="secao-usuarios usuarios-cadastrados">
                    <h2>Usuários Cadastrados</h2>

                    <div className="filtros-usuarios">
                        <div className="pesquisa-usuario">
                            <i className="fa-solid fa-magnifying-glass"></i>
                            <input
                                type="search"
                                placeholder="Buscar por nome ou e-mail"
                                value={busca}
                                onChange={(e) => setBusca(e.target.value)}
                            />
                        </div>

                        <div className="filtro-usuario">
                            <label htmlFor="filtro-tipo">Tipo de usuário</label>
                            <select
                                id="filtro-tipo"
                                value={filtroTipo}
                                onChange={(e) => setFiltroTipo(e.target.value)}
                            >
                                <option value="">Todos</option>
                                <option value="Admin">Administrador</option>
                                <option value="Usuario">Usuário</option>
                            </select>
                        </div>

                        <div className="filtro-usuario">
                            <label htmlFor="filtro-status">Status</label>
                            <select
                                id="filtro-status"
                                value={filtroStatus}
                                onChange={(e) => setFiltroStatus(e.target.value)}
                            >
                                <option value="">Todos</option>
                                <option value="true">Ativo</option>
                                <option value="false">Inativo</option>
                            </select>
                        </div>
                    </div>

                    <div className="tabela-usuarios">
                        <table>
                            <thead>
                                <tr>
                                    <th>Nome</th>
                                    <th>Email</th>
                                    <th>Tipo</th>
                                    <th>Status</th>
                                    <th>Ações</th>
                                </tr>
                            </thead>

                            <tbody>
                                {carregando && (
                                    <tr>
                                        <td colSpan={5}>Carregando usuários...</td>
                                    </tr>
                                )}

                                {!carregando && usuariosFiltrados.length === 0 && (
                                    <tr>
                                        <td colSpan={5}>Nenhum usuário encontrado.</td>
                                    </tr>
                                )}

                                {!carregando &&
                                    usuariosFiltrados.map((u) => (
                                        <tr key={u.idUsuario}>
                                            <td>{u.nome}</td>
                                            <td>{u.email}</td>
                                            <td>{u.tipoUsuario === "Admin" ? "Administrador" : "Usuário"}</td>
                                            <td className={u.ativo ? "status-ativo" : "status-inativo"}>
                                                {u.ativo ? "Ativo" : "Inativo"}
                                            </td>
                                            <td className="acoes">
                                                <button
                                                    type="button"
                                                    className="botao-acao"
                                                    title="Editar"
                                                    onClick={() => selecionarUsuario(u)}
                                                >
                                                    <i className="fa-regular fa-pen-to-square"></i>
                                                </button>

                                                <button
                                                    type="button"
                                                    className="botao-acao"
                                                    title="Desativar"
                                                    onClick={() => removerUsuario(u)}
                                                >
                                                    <i className="fa-regular fa-trash-can"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </main>
        </div>
    );
}

export default Usuarios;
