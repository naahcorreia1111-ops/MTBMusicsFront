import { Navigate, Outlet } from "react-router-dom";
import { obterUsuario, sessaoValida } from "../services/sessaoService";
import type { Usuario } from "../types/usuario";
import VibeAleatoria from "../components/VibeAleatoria";

interface Props {
    perfilPermitido?: Usuario["tipoUsuario"];
}

function RotaProtegida({ perfilPermitido }: Props) {
    if (!sessaoValida()) {
        return <Navigate to="/" replace />;
    }

    const usuario = obterUsuario();

    if (!usuario) {
        return <Navigate to="/" replace />;
    }

    if (perfilPermitido && usuario.tipoUsuario !== perfilPermitido) {
        return <Navigate to="/home" replace />;
    }

    return (
        <>
            <Outlet />
            <VibeAleatoria />
        </>
    );
}

export default RotaProtegida;
