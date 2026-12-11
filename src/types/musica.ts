import type { Genero } from "./genero";

export interface Musica {
    idMusica: number;
    titulo: string;
    artista: string;
    dataLancamento: string;
    duracaoSegundos: number;
    letra: string | null;
    capaUrl?: string | null;
    videoUrl?: string | null;
    youtubeId?: string | null;
    reproducoes: number;
    dataCadastro: string;
    dataAtualizacao: string | null;
    idGenero: Genero[];
}

export interface RespostaMusicas {
    items: Musica[];
    total: number;
    pagina: number;
    tamanhoPagina: number;
}

export interface MusicaDTO {
    titulo: string;
    artista: string;
    dataLancamento: string;
    duracaoSegundos: number;
    letra?: string | null;
    capaUrl?: string | null;
    videoUrl?: string | null;
    youtubeId?: string | null;
    idGeneros: number[];
}
