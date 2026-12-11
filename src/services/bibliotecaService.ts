import { obterUsuario } from "./sessaoService";

export interface PlaylistLocal {
    id: string;
    nome: string;
    descricao: string;
    titulosMusicas: string[];
}

const PLAYLISTS_PADRAO: PlaylistLocal[] = [
    {
        id: "salvador",
        nome: "Salvador",
        descricao: "Pagodão baiano, axé e energia de trio elétrico direto da Bahia.",
        titulosMusicas: [
            "Zona de Perigo",
            "Posturado e Calmo",
            "Santinha",
            "Penetra",
            "Fraquinha",
            "Café PQG (Preto, Quente, Gostoso)",
            "Poeira / Energia Baiana",
            "DANÇARINA"
        ]
    }
];

function chaveUsuario(base: string): string {
    const email = obterUsuario()?.email || "padrao";
    return `${base}_${email}`;
}

export function obterCurtidas(): string[] {
    const salvo = localStorage.getItem(chaveUsuario("mtb_curtidas"));
    return salvo ? JSON.parse(salvo) : ["Bohemian Rhapsody", "Zona de Perigo", "DANÇARINA"];
}

export function alternarCurtida(titulo: string): string[] {
    const atuais = obterCurtidas();
    const existe = atuais.includes(titulo);
    const novas = existe ? atuais.filter((t) => t !== titulo) : [...atuais, titulo];
    localStorage.setItem(chaveUsuario("mtb_curtidas"), JSON.stringify(novas));
    return novas;
}

export function obterPlaylists(): PlaylistLocal[] {
    const salvo = localStorage.getItem(chaveUsuario("mtb_playlists"));
    return salvo ? JSON.parse(salvo) : PLAYLISTS_PADRAO;
}

export function criarPlaylist(nome: string, descricao: string, musicaInicial?: string): PlaylistLocal[] {
    const atuais = obterPlaylists();
    const nova: PlaylistLocal = {
        id: String(Date.now()),
        nome,
        descricao,
        titulosMusicas: musicaInicial ? [musicaInicial] : []
    };
    const atualizadas = [...atuais, nova];
    localStorage.setItem(chaveUsuario("mtb_playlists"), JSON.stringify(atualizadas));
    return atualizadas;
}

export function alternarMusicaNaPlaylist(idPlaylist: string, tituloMusica: string): PlaylistLocal[] {
    const atuais = obterPlaylists();
    const atualizadas = atuais.map((p) => {
        if (p.id !== idPlaylist) return p;
        const jaTem = p.titulosMusicas.includes(tituloMusica);
        return {
            ...p,
            titulosMusicas: jaTem
                ? p.titulosMusicas.filter((t) => t !== tituloMusica)
                : [...p.titulosMusicas, tituloMusica]
        };
    });
    localStorage.setItem(chaveUsuario("mtb_playlists"), JSON.stringify(atualizadas));
    return atualizadas;
}

export function removerDaPlaylist(idPlaylist: string, tituloMusica: string): PlaylistLocal[] {
    const atuais = obterPlaylists();
    const atualizadas = atuais.map((p) => {
        if (p.id !== idPlaylist) return p;
        return {
            ...p,
            titulosMusicas: p.titulosMusicas.filter((t) => t !== tituloMusica)
        };
    });
    localStorage.setItem(chaveUsuario("mtb_playlists"), JSON.stringify(atualizadas));
    return atualizadas;
}

export function excluirPlaylist(idPlaylist: string): PlaylistLocal[] {
    const atuais = obterPlaylists();
    const atualizadas = atuais.filter((p) => p.id !== idPlaylist);
    localStorage.setItem(chaveUsuario("mtb_playlists"), JSON.stringify(atualizadas));
    return atualizadas;
}
