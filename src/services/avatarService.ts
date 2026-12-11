import { obterUsuario } from "./sessaoService";

export interface AvatarPop {
    id: string;
    nome: string;
    subtitulo: string;
    imagem: string;
}

export const AVATARES_POP: AvatarPop[] = [
    {
        id: "br-anitta",
        nome: "Anitta",
        subtitulo: "Brasileiro • Funk",
        imagem: "https://cdn-images.dzcdn.net/images/artist/e874033338b645f174694ba024a14557/500x500-000000-80-0-0.jpg"
    },
    {
        id: "br-pabllo",
        nome: "Pabllo Vittar",
        subtitulo: "Brasileiro • Pop",
        imagem: "https://cdn-images.dzcdn.net/images/artist/9f28756d2dbd49f1d243b5628b40eb17/500x500-000000-80-0-0.jpg"
    },
    {
        id: "br-iza",
        nome: "IZA",
        subtitulo: "Brasileiro • R&B",
        imagem: "https://cdn-images.dzcdn.net/images/artist/c535bf888b1fdc81d9e412520164df9e/500x500-000000-80-0-0.jpg"
    },
    {
        id: "br-luisa",
        nome: "Luísa Sonza",
        subtitulo: "Brasileiro • Pop",
        imagem: "https://cdn-images.dzcdn.net/images/artist/e57e035caeca80b70ebe378662a36aed/500x500-000000-80-0-0.jpg"
    },
    {
        id: "intl-ariana",
        nome: "Ariana Grande",
        subtitulo: "Internacional • Pop",
        imagem: "https://cdn-images.dzcdn.net/images/artist/721d8fab84b315502de422b8d0901509/500x500-000000-80-0-0.jpg"
    },
    {
        id: "intl-dualipa",
        nome: "Dua Lipa",
        subtitulo: "Internacional • Disco",
        imagem: "https://cdn-images.dzcdn.net/images/artist/877872aaf75694f11d53c318700ab2b5/500x500-000000-80-0-0.jpg"
    },
    {
        id: "intl-weeknd",
        nome: "The Weeknd",
        subtitulo: "Internacional • Synth-Pop",
        imagem: "https://cdn-images.dzcdn.net/images/artist/581693b4724a7fcfa754455101e13a44/500x500-000000-80-0-0.jpg"
    },
    {
        id: "intl-billie",
        nome: "Billie Eilish",
        subtitulo: "Internacional • Alt-Pop",
        imagem: "https://cdn-images.dzcdn.net/images/artist/8eab1a9a644889aabaca1e193e05f984/500x500-000000-80-0-0.jpg"
    }
];

function chaveAvatar(): string {
    const email = obterUsuario()?.email || "padrao";
    return `avatarPop_${email}`;
}

export function obterMeusAvatares(): AvatarPop[] {
    try {
        const salvo = localStorage.getItem("mtb_meus_avatares");
        return salvo ? (JSON.parse(salvo) as AvatarPop[]) : [];
    } catch {
        return [];
    }
}

export function obterAvatarAtual(): AvatarPop {
    const salvo = localStorage.getItem(chaveAvatar());
    if (salvo && salvo.startsWith("{")) {
        try {
            return JSON.parse(salvo) as AvatarPop;
        } catch {}
    }
    const idSalvo = salvo || "br-anitta";
    const todos = [...obterMeusAvatares(), ...AVATARES_POP];
    return todos.find((a) => a.id === idSalvo) ?? AVATARES_POP[0];
}

export function salvarAvatarAtual(id: string) {
    localStorage.setItem(chaveAvatar(), id);
    window.dispatchEvent(new Event("avatarAtualizado"));
}

export function salvarAvatarPersonalizado(nome: string, imagem: string) {
    const custom: AvatarPop = {
        id: `custom-${Date.now()}`,
        nome: nome.trim() || "Meu Avatar",
        subtitulo: "Meu Avatar",
        imagem
    };
    const existentes = obterMeusAvatares();
    const atualizados = [custom, ...existentes];
    localStorage.setItem("mtb_meus_avatares", JSON.stringify(atualizados));
    localStorage.setItem(chaveAvatar(), custom.id);
    window.dispatchEvent(new Event("avatarAtualizado"));
    return custom;
}
