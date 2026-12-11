import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import LogoIcone from "../../assets/logo-mtb-icone.jpg";
import fundoLogin from "../../assets/fundo-login.jpg";
import { fazerLogin } from "../../api/autenticacao";
import { cadastrarUsuario } from "../../api/usuarios";
import { extrairMensagemErro } from "../../api/erroHelper";
import { salvarSessao } from "../../services/sessaoService";
import "./Login.css";

function Login() {
    const [modoCadastro, setModoCadastro] = useState(false);
    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");
    const [carregando, setCarregando] = useState(false);

    const navigate = useNavigate();

    async function gerenciarSubmit(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErro("");
        setSucesso("");
        setCarregando(true);

        try {
            if (modoCadastro) {
                await cadastrarUsuario({ nome, email, senha });
                setSucesso("Conta criada com sucesso! Agora faça login.");
                setModoCadastro(false);
                setSenha("");
            } else {
                const resposta = await fazerLogin(email, senha);
                salvarSessao(resposta);
                navigate("/home", { replace: true });
            }
        } catch (err) {
            console.error("Erro:", err);
            setErro(
                extrairMensagemErro(
                    err,
                    modoCadastro ? "Não foi possível criar a conta." : "E-mail ou senha inválidos."
                )
            );
        } finally {
            setCarregando(false);
        }
    }

    return (
        <main className="area-login">
            <section className="coluna-imagem-login">
                <img src={fundoLogin} alt="Discos de vinil e fones de estúdio" />
                <div className="overlay-imagem-login">
                    <span className="tag-hero-login">
                        <i className="fa-solid fa-compact-disc"></i> Sua cena, seu som
                    </span>
                    <h2>Dê o play na sua próxima obsessão.</h2>
                    <p>
                        Dos clássicos que nunca morrem aos hits do Brasil. Monte suas playlists,
                        acompanhe a letra e sinta o grave.
                    </p>
                </div>
            </section>

            <section className="coluna-formulario-login">
                <div className="conteudo-login">
                    <div className="marca-login">
                        <img src={LogoIcone} alt="MTB Musics" />
                        <span>
                            MTB <strong>Musics</strong>
                        </span>
                    </div>

                    <h1>{modoCadastro ? "Criar conta" : "Entrar na plataforma"}</h1>

                    <form onSubmit={gerenciarSubmit} noValidate autoComplete="off">
                        {modoCadastro && (
                            <div className="grupo-campo">
                                <label htmlFor="nome">Nome</label>
                                <div className="campo">
                                    <i className="fa-regular fa-user"></i>
                                    <input
                                        id="nome"
                                        type="text"
                                        placeholder="Seu nome completo"
                                        value={nome}
                                        onChange={(e) => setNome(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                        )}

                        <div className="grupo-campo">
                            <label htmlFor="email">E-mail</label>
                            <div className="campo">
                                <i className="fa-regular fa-envelope"></i>
                                <input
                                    id="email"
                                    type="email"
                                    name="mtb-usuario-email"
                                    autoComplete="off"
                                    placeholder="voce@email.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="grupo-campo">
                            <label htmlFor="senha">
                                Senha {modoCadastro ? "(mínimo 8 caracteres)" : ""}
                            </label>
                            <div className="campo">
                                <i className="fa-solid fa-lock"></i>
                                <input
                                    id="senha"
                                    type="password"
                                    name="mtb-usuario-senha"
                                    autoComplete="new-password"
                                    placeholder="Digite sua senha"
                                    value={senha}
                                    onChange={(e) => setSenha(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        {erro && <p className="erro-login">{erro}</p>}
                        {sucesso && <p className="sucesso-formulario">{sucesso}</p>}

                        <button type="submit" className="botao-entrar" disabled={carregando}>
                            {carregando
                                ? "Aguarde..."
                                : modoCadastro
                                ? "Criar minha conta"
                                : "Entrar no Catálogo"}
                        </button>
                    </form>

                    <p className="alternar-modo-login">
                        {modoCadastro ? "Já tem uma conta?" : "Ainda não tem uma conta?"}{" "}
                        <button
                            type="button"
                            onClick={() => {
                                setModoCadastro(!modoCadastro);
                                setErro("");
                                setSucesso("");
                            }}
                        >
                            {modoCadastro ? "Fazer login" : "Criar conta"}
                        </button>
                    </p>
                </div>
            </section>
        </main>
    );
}

export default Login;
