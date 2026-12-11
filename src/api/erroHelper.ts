import axios from "axios";

export function extrairMensagemErro(erro: unknown, padrao: string): string {
    if (!axios.isAxiosError(erro)) {
        return padrao;
    }

    const dados = erro.response?.data;

    if (!dados) {
        if (erro.message === "Network Error") {
            return "Não foi possível conectar na API. Verifique se o Visual Studio está rodando.";
        }
        return padrao;
    }

    if (typeof dados === "string" && dados.trim()) {
        return dados;
    }

    if (typeof dados === "object") {
        const obj = dados as {
            title?: string;
            detail?: string;
            message?: string;
            errors?: Record<string, string[]>;
        };

        if (obj.errors) {
            const mensagens = Object.values(obj.errors).flat();
            if (mensagens.length > 0) {
                return mensagens.join(" | ");
            }
        }

        if (obj.detail) return obj.detail;
        if (obj.message) return obj.message;
        if (obj.title) return obj.title;
    }

    return padrao;
}
