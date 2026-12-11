import { Link, useLocation } from "react-router-dom";
import logoIcone from "../assets/logo-mtb-icone.jpg";
import { obterUsuario } from "../services/sessaoService";

function MenuLateral() {
    const usuario = obterUsuario();
    const location = useLocation();

    return (
        <aside className="menu-lateral">
            <div className="marca-lateral">
                <img className="logo" src={logoIcone} alt="MTB Musics" />
                <span>
                    MTB <strong>Musics</strong>
                </span>
            </div>

            <nav className="menu-navegacao">
                <span className="secao-menu">Navegação</span>

                <Link to="/home" className={location.pathname === "/home" ? "ativo" : ""}>
                    <i className="fa-solid fa-house"></i>
                    <span>Explorar Catálogo</span>
                </Link>

                <Link to="/biblioteca" className={location.pathname === "/biblioteca" ? "ativo" : ""}>
                    <i className="fa-solid fa-bookmark"></i>
                    <span>Biblioteca</span>
                </Link>

                <Link to="/albuns" className={location.pathname === "/albuns" ? "ativo" : ""}>
                    <i className="fa-solid fa-user-group"></i>
                    <span>Jamm com Amigos</span>
                </Link>

                <Link to="/perfil" className={location.pathname === "/perfil" ? "ativo" : ""}>
                    <i className="fa-regular fa-user"></i>
                    <span>Meu Perfil</span>
                </Link>

                {usuario?.tipoUsuario === "Admin" && (
                    <>
                        <span className="secao-menu secao-admin">Administração</span>

                        <Link to="/musicas" className={location.pathname === "/musicas" ? "ativo" : ""}>
                            <i className="fa-solid fa-music"></i>
                            <span>Gestão de Músicas</span>
                        </Link>

                        <Link to="/generos" className={location.pathname === "/generos" ? "ativo" : ""}>
                            <i className="fa-solid fa-tag"></i>
                            <span>Gestão de Gêneros</span>
                        </Link>

                        <Link to="/usuarios" className={location.pathname === "/usuarios" ? "ativo" : ""}>
                            <i className="fa-solid fa-users"></i>
                            <span>Gestão de Usuários</span>
                        </Link>
                    </>
                )}
            </nav>
        </aside>
    );
}

export default MenuLateral;
