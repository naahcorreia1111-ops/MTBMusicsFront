import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { encerrarSessao, obterUsuario } from "../services/sessaoService";
import { obterAvatarAtual } from "../services/avatarService";

function MenuUsuario() {
    const navigate = useNavigate();
    const [menuAberto, setMenuAberto] = useState(false);
    const usuario = obterUsuario();
    const [avatarAtual, setAvatarAtual] = useState(obterAvatarAtual);

    useEffect(() => {
        function atualizar() {
            setAvatarAtual(obterAvatarAtual());
        }
        window.addEventListener("avatarAtualizado", atualizar);
        return () => window.removeEventListener("avatarAtualizado", atualizar);
    }, []);

    function gerenciarLogout() {
        encerrarSessao();
        navigate("/", { replace: true });
    }

    return (
        <div className="menu-usuario">
            <button className="usuario" type="button" onClick={() => setMenuAberto(!menuAberto)}>
                <img src={avatarAtual.imagem} alt={avatarAtual.nome} referrerPolicy="no-referrer" />
                <span>{usuario?.nome}</span>
                <i className="fa-solid fa-chevron-down"></i>
            </button>

            <div id="opcoes-usuario" className={`opcoes-usuario ${menuAberto ? "aberto" : ""}`}>
                <Link to="/perfil">
                    <i className="fa-solid fa-user"></i>
                    Meu Perfil
                </Link>

                <button type="button" onClick={gerenciarLogout}>
                    <i className="fa-solid fa-right-from-bracket"></i>
                    Sair
                </button>
            </div>
        </div>
    );
}

export default MenuUsuario;
