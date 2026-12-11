import type { Genero } from "../types/genero";
import { api } from "./api";

export async function listarGeneros(): Promise<Genero[]> {
    const resposta = await api.get<Genero[]>("Genero");
    return resposta.data;
}

export async function cadastrarGenero(nome: string, descricao?: string): Promise<Genero> {
    const resposta = await api.post<Genero>("Genero", { nome, descricao });
    return resposta.data;
}

export async function editarGenero(id: number, nome: string, descricao?: string): Promise<void> {
    await api.put(`Genero/${id}`, { nome, descricao });
}

export async function excluirGenero(id: number): Promise<void> {
    await api.delete(`Genero/${id}`);
}
