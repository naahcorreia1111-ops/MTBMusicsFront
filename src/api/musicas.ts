import type { Musica, MusicaDTO, RespostaMusicas } from "../types/musica";
import { api } from "./api";

export interface MinhaMusicaMaisOuvida {
    idMusica: number;
    titulo: string;
    artista: string;
    capaUrl?: string | null;
    duracaoSegundos: number;
    reproducoesUsuario: number;
}

export async function listarMusicas(
    pagina: number = 1,
    tamanhoPagina: number = 10,
    busca: string = ""
): Promise<RespostaMusicas> {
    const resposta = await api.get<RespostaMusicas>("Musica", {
        params: {
            pagina,
            tamanhoPagina,
            busca
        }
    });

    return resposta.data;
}

export async function listarMaisOuvidas(quantidade: number = 5): Promise<Musica[]> {
    const resposta = await api.get<Musica[]>("Musica/mais-ouvidas", {
        params: { quantidade }
    });
    return resposta.data;
}

export async function listarMinhasMaisOuvidas(quantidade: number = 5): Promise<MinhaMusicaMaisOuvida[]> {
    const resposta = await api.get<MinhaMusicaMaisOuvida[]>("Musica/minhas-mais-ouvidas", {
        params: { quantidade }
    });
    return resposta.data;
}

export async function buscarMusicaId(id: number): Promise<Musica> {
    const resposta = await api.get<Musica>(`Musica/${id}`);
    return resposta.data;
}

export async function registrarReproducao(id: number): Promise<{ idMusica: number; reproducoes: number }> {
    const resposta = await api.post<{ idMusica: number; reproducoes: number }>(`Musica/${id}/ouvir`);
    return resposta.data;
}

export async function cadastrarMusica(dados: MusicaDTO): Promise<Musica> {
    const resposta = await api.post<Musica>("Musica", dados);
    return resposta.data;
}

export async function editarMusica(id: number, dados: MusicaDTO): Promise<void> {
    await api.put(`Musica/${id}`, dados);
}

export async function excluirMusica(id: number): Promise<void> {
    await api.delete(`Musica/${id}`);
}
