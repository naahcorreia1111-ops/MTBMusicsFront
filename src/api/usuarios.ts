import type { Usuario } from "../types/usuario";
import { api } from "./api";

export async function listarUsuarios(): Promise<Usuario[]> {
    const resposta = await api.get<Usuario[]>("Usuario");
    return resposta.data;
}

export async function buscarUsuarioPorId(id: number): Promise<Usuario> {
    const resposta = await api.get<Usuario>(`Usuario/${id}`);
    return resposta.data;
}

export async function cadastrarUsuario(dados: {
    nome: string;
    email: string;
    senha: string;
    tipoUsuario?: string;
}): Promise<Usuario> {
    const resposta = await api.post<Usuario>("Usuario", dados);
    return resposta.data;
}

export async function editarUsuario(id: number, dados: { nome: string; email: string; senha?: string }): Promise<void> {
    await api.put(`Usuario/${id}`, dados);
}

export async function excluirUsuario(id: number): Promise<void> {
    await api.delete(`Usuario/${id}`);
}
