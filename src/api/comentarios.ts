import { api } from "./api";

export interface ComentarioItem {
    idComentario: number;
    idMusica: number;
    idUsuario: number;
    nomeUsuario: string;
    texto: string;
    dataCadastro: string;
}

export async function listarComentariosPorMusica(idMusica: number): Promise<ComentarioItem[]> {
    const resposta = await api.get<ComentarioItem[]>(`Comentario/musica/${idMusica}`);
    return resposta.data;
}

export async function cadastrarComentario(idMusica: number, texto: string): Promise<void> {
    await api.post("Comentario", { idMusica, texto });
}

export async function excluirComentario(idComentario: number): Promise<void> {
    await api.delete(`Comentario/${idComentario}`);
}
