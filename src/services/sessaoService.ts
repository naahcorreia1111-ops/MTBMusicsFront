import type { RespostaLogin } from "../types/auth";
import type { Usuario } from "../types/usuario";

export function salvarSessao(dados: RespostaLogin) {
    const usuarioJson = JSON.stringify(dados.usuario);
    sessionStorage.setItem("token", dados.token);
    sessionStorage.setItem("usuario", usuarioJson);
    sessionStorage.setItem("expiracaoUtc", dados.expiracaoUtc);

    localStorage.setItem("token", dados.token);
    localStorage.setItem("usuario", usuarioJson);
    localStorage.setItem("expiracaoUtc", dados.expiracaoUtc);
}

export function obterToken() {
    return sessionStorage.getItem("token") || localStorage.getItem("token");
}

export function obterUsuario(): Usuario | null {
    const usuario = sessionStorage.getItem("usuario") || localStorage.getItem("usuario");
    return usuario ? JSON.parse(usuario) : null;
}

export function encerrarSessao() {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("usuario");
    sessionStorage.removeItem("expiracaoUtc");

    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    localStorage.removeItem("expiracaoUtc");
}

export function sessaoValida() {
    const token = obterToken();
    const expiracaoUtc = sessionStorage.getItem("expiracaoUtc") || localStorage.getItem("expiracaoUtc");

    if (!token || !expiracaoUtc) {
        return false;
    }

    return new Date(expiracaoUtc).getTime() > Date.now();
}
