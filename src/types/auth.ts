import type { Usuario } from "./usuario";

export interface RespostaLogin {
    token: string;
    expiracaoUtc: string;
    usuario: Usuario;
}
