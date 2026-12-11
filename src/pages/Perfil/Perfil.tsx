import { useState, type ChangeEvent, type FormEvent } from "react";
import MenuLateral from "../../components/MenuLateral";
import MenuUsuario from "../../components/MenuUsuario";
import {
    AVATARES_POP,
    obterAvatarAtual,
    obterMeusAvatares,
    salvarAvatarAtual,
    salvarAvatarPersonalizado
} from "../../services/avatarService";
import { obterUsuario } from "../../services/sessaoService";
import "./Perfil.css";

function Perfil() {
    const usuario = obterUsuario();
    const [avatarAtual, setAvatarAtual] = useState(obterAvatarAtual);
    const [meusAvatares, setMeusAvatares] = useState(obterMeusAvatares);
    const [filtro, setFiltro] = useState<"Todos" | "Brasil" | "Internacional">("Todos");

    const [nomeCustom, setNomeCustom] = useState("");
    const [urlCustom, setUrlCustom] = useState("");

    function escolherAvatar(id: string) {
        salvarAvatarAtual(id);
        setAvatarAtual(obterAvatarAtual());
    }

    function enviarFotoArquivo(evento: ChangeEvent<HTMLInputElement>) {
        const arquivo = evento.target.files?.[0];
        if (!arquivo) return;

        const leitor = new FileReader();
        leitor.onload = () => {
            if (typeof leitor.result === "string") {
                salvarAvatarPersonalizado(nomeCustom || usuario?.nome || "Meu Avatar", leitor.result);
                setMeusAvatares(obterMeusAvatares());
                setAvatarAtual(obterAvatarAtual());
            }
        };
        leitor.readAsDataURL(arquivo);
    }

    function salvarAvatarPorUrl(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        if (!urlCustom.trim()) return;

        salvarAvatarPersonalizado(nomeCustom || usuario?.nome || "Meu Avatar", urlCustom.trim());
        setMeusAvatares(obterMeusAvatares());
        setAvatarAtual(obterAvatarAtual());
        setUrlCustom("");
    }

    const avataresFiltrados = [...meusAvatares, ...AVATARES_POP].filter((a) => {
        if (filtro === "Todos") return true;
        if (filtro === "Brasil") return a.subtitulo.startsWith("Brasileiro");
        return a.subtitulo.startsWith("Internacional");
    });

    return (
        <div className="layout-principal">
            <MenuLateral />

            <main className="conteudo-principal">
                <header className="cabecalho">
                    <div className="titulo-pagina">
                        <h1>Meu Perfil</h1>
                        <p>Personalize seu avatar pop e confira suas informações.</p>
                    </div>

                    <MenuUsuario />
                </header>

                <section className="cartao-perfil">
                    <img src={avatarAtual.imagem} alt={avatarAtual.nome} referrerPolicy="no-referrer" />

                    <div className="dados-perfil">
                        <h2>{usuario?.nome}</h2>
                        <p>{usuario?.email}</p>
                        <div className="badges-perfil">
                            <span className="badge-perfil">
                                {usuario?.tipoUsuario === "Admin" ? "Administrador" : "Usuário"}
                            </span>
                            <span className="avatar-ativo-texto">
                                Avatar ativo: {avatarAtual.nome}
                            </span>
                        </div>
                    </div>
                </section>

                {/* CRIAR MEU PRÓPRIO AVATAR */}
                <section className="secao-avatares secao-avatar-custom">
                    <div className="cabecalho-avatares">
                        <div>
                            <h2>Criar Meu Próprio Avatar</h2>
                            <p>Envie uma foto do seu computador ou cole o link de uma imagem.</p>
                        </div>
                    </div>

                    <form onSubmit={salvarAvatarPorUrl} className="form-avatar-custom">
                        <input
                            type="text"
                            placeholder="Nome do seu avatar (opcional)"
                            value={nomeCustom}
                            onChange={(e) => setNomeCustom(e.target.value)}
                        />

                        <input
                            type="url"
                            placeholder="Cole o link da imagem (https://...)"
                            value={urlCustom}
                            onChange={(e) => setUrlCustom(e.target.value)}
                        />

                        <button type="submit" className="botao-usar-url">
                            Usar link
                        </button>

                        <label htmlFor="upload-avatar" className="botao-upload-avatar">
                            <i className="fa-solid fa-upload"></i>
                            Enviar foto
                        </label>
                        <input
                            id="upload-avatar"
                            type="file"
                            accept="image/*"
                            onChange={enviarFotoArquivo}
                            hidden
                        />
                    </form>
                </section>

                <section className="secao-avatares">
                    <div className="cabecalho-avatares">
                        <div>
                            <h2>Escolher Avatar Pop</h2>
                            <p>Selecione ícones do pop brasileiro ou internacional para o seu perfil.</p>
                        </div>

                        <div className="abas-categoria">
                            <button
                                type="button"
                                className={filtro === "Todos" ? "ativo" : ""}
                                onClick={() => setFiltro("Todos")}
                            >
                                Todos
                            </button>
                            <button
                                type="button"
                                className={filtro === "Brasil" ? "ativo" : ""}
                                onClick={() => setFiltro("Brasil")}
                            >
                                Brasil
                            </button>
                            <button
                                type="button"
                                className={filtro === "Internacional" ? "ativo" : ""}
                                onClick={() => setFiltro("Internacional")}
                            >
                                Internacional
                            </button>
                        </div>
                    </div>

                    <div className="grade-avatares">
                        {avataresFiltrados.map((av) => (
                            <button
                                key={av.id}
                                type="button"
                                className={av.id === avatarAtual.id ? "card-avatar ativo" : "card-avatar"}
                                onClick={() => escolherAvatar(av.id)}
                            >
                                <img src={av.imagem} alt={av.nome} referrerPolicy="no-referrer" />
                                <div className="info-avatar">
                                    <strong>{av.nome}</strong>
                                    <span>{av.subtitulo}</span>
                                </div>
                            </button>
                        ))}
                    </div>
                </section>
            </main>
        </div>
    );
}

export default Perfil;
