import type { RespostaLogin } from "../types/auth";
import { api } from "./api";

export async function fazerLogin(email: string, senha: string): Promise<RespostaLogin> {
    const resposta = await api.post<RespostaLogin>("Login", {
        email,
        senha
    });

    return resposta.data;
}
