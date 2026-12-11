import { api } from "./api";

export interface AlbumResumo {
    idAlbum: number;
    nome: string;
    descricao: string | null;
    codigoConvite: string;
    criador: string;
    totalMembros: number;
    totalMusicas: number;
}

export interface OuvinteMusica {
    nome: string;
    total: number;
}

export interface MusicaNoAlbum {
    idMusica: number;
    titulo: string;
    artista: string;
    capaUrl: string | null;
    duracaoSegundos: number;
    adicionadoPor: string;
    totalOuvidasGrupo: number;
    quemMaisOuviu: string | null;
    ouvintes: OuvinteMusica[];
}

export interface AlbumDetalhado {
    idAlbum: number;
    nome: string;
    descricao: string | null;
    codigoConvite: string;
    criador: string;
    membros: string[];
    musicas: MusicaNoAlbum[];
    maisOuvidasGrupo: MusicaNoAlbum[];
    rankingMembros: OuvinteMusica[];
}

export async function listarAlbunsCompartilhados(): Promise<AlbumResumo[]> {
    const resposta = await api.get<AlbumResumo[]>("AlbumCompartilhado");
    return resposta.data;
}

export async function buscarAlbumCompartilhado(idAlbum: number): Promise<AlbumDetalhado> {
    const resposta = await api.get<AlbumDetalhado>(`AlbumCompartilhado/${idAlbum}`);
    return resposta.data;
}

export async function criarAlbumCompartilhado(nome: string, descricao?: string): Promise<AlbumResumo> {
    const resposta = await api.post<AlbumResumo>("AlbumCompartilhado", { nome, descricao });
    return resposta.data;
}

export async function entrarAlbumPorCodigo(codigoConvite: string): Promise<AlbumResumo> {
    const resposta = await api.post<AlbumResumo>("AlbumCompartilhado/entrar", { codigoConvite });
    return resposta.data;
}

export async function adicionarMusicaAlbum(idAlbum: number, idMusica: number): Promise<void> {
    await api.post(`AlbumCompartilhado/${idAlbum}/musica`, { idMusica });
}

export async function removerMusicaAlbum(idAlbum: number, idMusica: number): Promise<void> {
    await api.delete(`AlbumCompartilhado/${idAlbum}/musica/${idMusica}`);
}
