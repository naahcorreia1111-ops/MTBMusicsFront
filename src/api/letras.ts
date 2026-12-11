interface LrclibItem {
    id?: number;
    trackName?: string;
    artistName?: string;
    plainLyrics?: string | null;
    syncedLyrics?: string | null;
}

const CACHE_LETRAS = new Map<string, string | null>();

function normalizarTexto(texto: string): string {
    return texto
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
}

function formatarLetra(texto: string): string {
    const normalizado = texto.replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
    if (!normalizado) return "";

    if (!normalizado.includes("\n\n")) {
        const linhas = normalizado
            .split("\n")
            .map((l) => l.trim())
            .filter(Boolean);

        if (linhas.length > 6) {
            const estrofes: string[] = [];
            for (let i = 0; i < linhas.length; i += 4) {
                estrofes.push(linhas.slice(i, i + 4).join("\n"));
            }
            return estrofes.join("\n\n");
        }
    }

    return normalizado;
}

function extrairArtistaPrincipal(artista: string): string {
    return artista.split(/,|&|\bfeat\.?\b|\bx\b/i)[0].trim();
}

function montarConsultas(titulo: string, artista: string): string[] {
    const tituloNorm = normalizarTexto(titulo);
    const artistaBase = extrairArtistaPrincipal(artista);
    const tituloSemParenteses = titulo.replace(/\([^)]*\)/g, "").trim();

    const consultas: string[] = [];

    if (tituloNorm.includes("energia baiana")) {
        consultas.push("Ivete Sangalo Sorte Grande");
    }

    if (tituloNorm.includes("resenha do arrocha")) {
        consultas.push("J. Eskine Resenha do Arrocha");
        consultas.push("Resenha do Arrocha tigrinho");
    }

    consultas.push(`${artistaBase} ${titulo}`);
    if (tituloSemParenteses && tituloSemParenteses !== titulo) {
        consultas.push(`${artistaBase} ${tituloSemParenteses}`);
    }
    consultas.push(tituloSemParenteses || titulo);

    return Array.from(new Set(consultas.map((c) => c.trim()).filter(Boolean)));
}

function selecionarMelhorResultado(itens: LrclibItem[], titulo: string, artista: string): string | null {
    const candidatos = itens.filter(
        (item) => typeof item.plainLyrics === "string" && item.plainLyrics.trim().length > 80
    );

    if (candidatos.length === 0) return null;

    const tituloNorm = normalizarTexto(titulo);
    const artistaBaseNorm = normalizarTexto(extrairArtistaPrincipal(artista));

    if (tituloNorm.includes("resenha do arrocha")) {
        const original = candidatos.find((item) => {
            const letraNorm = normalizarTexto(item.plainLyrics || "");
            const inicio = letraNorm.slice(0, 140);
            return (
                (letraNorm.includes("tigrinho") || letraNorm.includes("solta a carta")) &&
                !inicio.includes("versao light")
            );
        });
        if (original?.plainLyrics) return original.plainLyrics;
    }

    const candidatosPrincipais = candidatos.filter((item) => {
        const nomeFaixa = normalizarTexto(item.trackName || "");
        const temKana = /[\u3040-\u30ff]/.test(item.plainLyrics || "");
        return !nomeFaixa.includes("japanese") && !temKana;
    });

    const listaPreferida = candidatosPrincipais.length > 0 ? candidatosPrincipais : candidatos;

    const mesmoArtista = listaPreferida.find((item) => {
        const artItem = normalizarTexto(item.artistName || "");
        return artistaBaseNorm.length >= 3 && artItem.includes(artistaBaseNorm);
    });

    if (mesmoArtista?.plainLyrics) return mesmoArtista.plainLyrics;

    return listaPreferida[0].plainLyrics || null;
}

async function consultarLrclib(query: string): Promise<LrclibItem[]> {
    const url = `https://lrclib.net/api/search?q=${encodeURIComponent(query)}`;
    const resposta = await fetch(url);
    if (!resposta.ok) return [];
    const dados = (await resposta.json()) as unknown;
    return Array.isArray(dados) ? (dados as LrclibItem[]) : [];
}

async function consultarLyricsOvh(artista: string, titulo: string): Promise<string | null> {
    const url = `https://api.lyrics.ovh/v1/${encodeURIComponent(artista)}/${encodeURIComponent(titulo)}`;
    const resposta = await fetch(url);
    if (!resposta.ok) return null;
    const dados = (await resposta.json()) as { lyrics?: string };
    if (dados.lyrics && dados.lyrics.trim().length > 80) {
        return dados.lyrics;
    }
    return null;
}

export async function buscarLetraExterna(titulo: string, artista: string): Promise<string | null> {
    const chave = `${normalizarTexto(artista)}::${normalizarTexto(titulo)}`;
    if (CACHE_LETRAS.has(chave)) {
        return CACHE_LETRAS.get(chave) ?? null;
    }

    const consultas = montarConsultas(titulo, artista);

    for (const query of consultas) {
        try {
            const itens = await consultarLrclib(query);
            const selecionada = selecionarMelhorResultado(itens, titulo, artista);
            if (selecionada) {
                const formatada = formatarLetra(selecionada);
                CACHE_LETRAS.set(chave, formatada);
                return formatada;
            }
        } catch {
            // tenta a próxima variação de busca
        }
    }

    const artistaBase = extrairArtistaPrincipal(artista);
    const tituloLimpo = titulo.replace(/\([^)]*\)/g, "").trim() || titulo;
    try {
        const ovh = await consultarLyricsOvh(artistaBase, tituloLimpo);
        if (ovh) {
            const formatada = formatarLetra(ovh);
            CACHE_LETRAS.set(chave, formatada);
            return formatada;
        }
    } catch {
        // fallback silencioso caso a API não responda
    }

    CACHE_LETRAS.set(chave, null);
    return null;
}
