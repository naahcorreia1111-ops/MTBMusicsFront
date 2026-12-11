import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import MenuLateral from "../../components/MenuLateral";
import MenuUsuario from "../../components/MenuUsuario";
import {
    adicionarMusicaAlbum,
    buscarAlbumCompartilhado,
    criarAlbumCompartilhado,
    entrarAlbumPorCodigo,
    listarAlbunsCompartilhados,
    removerMusicaAlbum,
    type AlbumDetalhado,
    type AlbumResumo
} from "../../api/albunsCompartilhados";
import { extrairMensagemErro } from "../../api/erroHelper";
import { listarMusicas } from "../../api/musicas";
import { obterMidiaMusica } from "../../services/clipeService";
import { AVATARES_POP, obterAvatarAtual } from "../../services/avatarService";
import { obterUsuario } from "../../services/sessaoService";
import type { Musica } from "../../types/musica";
import capaRetro from "../../assets/capa-retro.jpg";
import "./AlbunsCompartilhados.css";

function obterAvatarParticipante(nomePessoa: string): string {
    const usuario = obterUsuario();
    if (usuario && usuario.nome.toLowerCase() === nomePessoa.toLowerCase()) {
        return obterAvatarAtual().imagem;
    }
    const lower = nomePessoa.toLowerCase();
    if (lower.includes("maria")) return AVATARES_POP[3]?.imagem || AVATARES_POP[0].imagem;
    if (lower.includes("duda")) return AVATARES_POP[4]?.imagem || AVATARES_POP[1].imagem;
    if (lower.includes("bianca")) return AVATARES_POP[5]?.imagem || AVATARES_POP[2].imagem;
    if (lower.includes("ana")) return AVATARES_POP[0].imagem;
    if (lower.includes("thay")) return AVATARES_POP[7]?.imagem || AVATARES_POP[1].imagem;
    if (lower.includes("kannalha")) return "https://cdn-images.dzcdn.net/images/cover/dded76adc53f17fb4c8e0f0def48bffa/500x500-000000-80-0-0.jpg";
    let soma = 0;
    for (let i = 0; i < nomePessoa.length; i++) soma += nomePessoa.charCodeAt(i);
    return AVATARES_POP[soma % AVATARES_POP.length].imagem;
}

function AlbunsCompartilhados() {
    const [albuns, setAlbuns] = useState<AlbumResumo[]>([]);
    const [albumAtual, setAlbumAtual] = useState<AlbumDetalhado | null>(null);
    const [musicasCatalogo, setMusicasCatalogo] = useState<Musica[]>([]);
    const [carregando, setCarregando] = useState(true);

    const [modalCriar, setModalCriar] = useState(false);
    const [nome, setNome] = useState("");
    const [descricao, setDescricao] = useState("");
    const [codigoConvite, setCodigoConvite] = useState("");
    const [idMusicaSelecionada, setIdMusicaSelecionada] = useState("");
    const [erroTela, setErroTela] = useState("");
    const [mensagensChat, setMensagensChat] = useState<{ autor: string; texto: string; hora: string }[]>([]);
    const [novaMensagemChat, setNovaMensagemChat] = useState("");

    function carregarChatJamm(idAlbum: number, nomeAlbum: string) {
        const chave = `mtb_jamm_chat_${idAlbum}`;
        const salvo = localStorage.getItem(chave);
        if (salvo) {
            setMensagensChat(JSON.parse(salvo));
        } else if (nomeAlbum.toLowerCase().includes("pagodai")) {
            const inicial = [
                { autor: "O Kannalha", texto: "Salve galera! Bem-vindos ao Pagodai, só pagodão baiano pesado!", hora: "09:00" },
                { autor: "Duda", texto: "Bora colocar Resenha do Arrocha e Resenha 011 pra tocar!", hora: "09:05" }
            ];
            setMensagensChat(inicial);
            localStorage.setItem(chave, JSON.stringify(inicial));
        } else {
            setMensagensChat([]);
        }
    }

    function enviarMensagemChat(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!albumAtual || !novaMensagemChat.trim()) return;
        const autor = obterUsuario()?.nome || "Maria Santos";
        const agora = new Date();
        const hora = `${String(agora.getHours()).padStart(2, "0")}:${String(agora.getMinutes()).padStart(2, "0")}`;
        const atualizadas = [...mensagensChat, { autor, texto: novaMensagemChat.trim(), hora }];
        setMensagensChat(atualizadas);
        localStorage.setItem(`mtb_jamm_chat_${albumAtual.idAlbum}`, JSON.stringify(atualizadas));
        setNovaMensagemChat("");
    }

    function abrirPagodai() {
        const pagodaoMusicas = musicasCatalogo.filter(
            (m) =>
                m.artista.toLowerCase().includes("kannalha") ||
                m.artista.toLowerCase().includes("santana") ||
                m.idGenero.some((g) => g.nome.toLowerCase().includes("pagod"))
        );
        const pagodaiFake: AlbumDetalhado = {
            idAlbum: 999,
            nome: "Pagodai",
            descricao: "Jamm oficial de Pagodão Baiano — O Kannalha, Léo Santana e muito swing!",
            codigoConvite: "PAGODAI-BA",
            criador: "Maria Santos",
            membros: ["Maria Santos", "Duda", "Bianca", "O Kannalha"],
            musicas: pagodaoMusicas.map((m) => ({
                idMusica: m.idMusica,
                titulo: m.titulo,
                artista: m.artista,
                capaUrl: m.capaUrl || null,
                duracaoSegundos: m.duracaoSegundos,
                adicionadoPor: "Maria Santos",
                totalOuvidasGrupo: m.reproducoes ?? 0,
                ouvintes: [],
                quemMaisOuviu: ""
            })),
            maisOuvidasGrupo: pagodaoMusicas.slice(0, 3).map((m) => ({
                idMusica: m.idMusica,
                titulo: m.titulo,
                artista: m.artista,
                capaUrl: m.capaUrl || null,
                duracaoSegundos: m.duracaoSegundos,
                adicionadoPor: "Maria Santos",
                totalOuvidasGrupo: m.reproducoes ?? 0,
                ouvintes: [],
                quemMaisOuviu: ""
            })),
            rankingMembros: [
                { nome: "Duda", total: 14 },
                { nome: "Bianca", total: 11 }
            ]
        };
        setAlbumAtual(pagodaiFake);
        carregarChatJamm(999, "Pagodai");
    }

    async function carregarAlbuns() {
        setCarregando(true);
        try {
            const [resAlbuns, resMusicas] = await Promise.allSettled([
                listarAlbunsCompartilhados(),
                listarMusicas(1, 100, "")
            ]);
            if (resAlbuns.status === "fulfilled") {
                setAlbuns(resAlbuns.value);
            }
            if (resMusicas.status === "fulfilled") {
                setMusicasCatalogo(resMusicas.value.items);
            }
        } catch (err) {
            console.error("Erro ao carregar álbuns compartilhados:", err);
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        carregarAlbuns();
    }, []);

    async function abrirAlbum(idAlbum: number) {
        setErroTela("");
        try {
            const detalhes = await buscarAlbumCompartilhado(idAlbum);
            setAlbumAtual(detalhes);
            carregarChatJamm(detalhes.idAlbum, detalhes.nome);
        } catch (err) {
            console.error("Erro ao abrir álbum:", err);
            setErroTela(extrairMensagemErro(err, "Não foi possível carregar o álbum."));
        }
    }

    async function criarNovoAlbum(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErroTela("");
        if (!nome.trim()) return;

        try {
            await criarAlbumCompartilhado(nome.trim(), descricao.trim() || undefined);
            setNome("");
            setDescricao("");
            setModalCriar(false);
            await carregarAlbuns();
        } catch (err) {
            console.error("Erro ao criar álbum:", err);
            setErroTela(extrairMensagemErro(err, "Não foi possível criar o álbum compartilhado."));
        }
    }

    async function entrarComCodigo(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErroTela("");
        if (!codigoConvite.trim()) return;

        try {
            const album = await entrarAlbumPorCodigo(codigoConvite.trim());
            setCodigoConvite("");
            await carregarAlbuns();
            await abrirAlbum(album.idAlbum);
        } catch (err) {
            console.error("Erro ao entrar no álbum:", err);
            setErroTela(extrairMensagemErro(err, "Código de convite não encontrado."));
        }
    }

    async function adicionarMusica(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErroTela("");
        if (!albumAtual || !idMusicaSelecionada) return;

        if (albumAtual.idAlbum === 999) {
            const m = musicasCatalogo.find((item) => item.idMusica === Number(idMusicaSelecionada));
            if (m && !albumAtual.musicas.some((x) => x.idMusica === m.idMusica)) {
                setAlbumAtual({
                    ...albumAtual,
                    musicas: [
                        ...albumAtual.musicas,
                        {
                            idMusica: m.idMusica,
                            titulo: m.titulo,
                            artista: m.artista,
                            capaUrl: m.capaUrl || null,
                            duracaoSegundos: m.duracaoSegundos,
                            adicionadoPor: "Você",
                            totalOuvidasGrupo: m.reproducoes ?? 0,
                            ouvintes: [],
                            quemMaisOuviu: ""
                        }
                    ]
                });
            }
            setIdMusicaSelecionada("");
            return;
        }

        try {
            await adicionarMusicaAlbum(albumAtual.idAlbum, Number(idMusicaSelecionada));
            setIdMusicaSelecionada("");
            await abrirAlbum(albumAtual.idAlbum);
            await carregarAlbuns();
        } catch (err) {
            console.error("Erro ao adicionar música:", err);
            setErroTela(extrairMensagemErro(err, "Não foi possível adicionar a música ao álbum."));
        }
    }

    async function tirarMusica(idMusica: number) {
        if (!albumAtual) return;
        if (albumAtual.idAlbum === 999) {
            setAlbumAtual({
                ...albumAtual,
                musicas: albumAtual.musicas.filter((x) => x.idMusica !== idMusica)
            });
            return;
        }
        try {
            await removerMusicaAlbum(albumAtual.idAlbum, idMusica);
            await abrirAlbum(albumAtual.idAlbum);
            await carregarAlbuns();
        } catch (err) {
            console.error("Erro ao remover música:", err);
        }
    }

    return (
        <div className="layout-principal">
            <MenuLateral />

            <main className="conteudo-principal">
                <header className="cabecalho">
                    <div className="titulo-pagina">
                        <h1>Jamm com Amigos</h1>
                        <p>Crie uma Jamm colaborativa, compartilhe o código e converse no chat.</p>
                    </div>

                    <MenuUsuario />
                </header>

                {erroTela && <p className="erro-formulario">{erroTela}</p>}

                {albumAtual === null ? (
                    <>
                        <section className="barra-topo-albuns">
                            <form onSubmit={entrarComCodigo} className="form-entrar-codigo">
                                <input
                                    type="text"
                                    placeholder="Digite o código do amigo (ex: MTB-1234)"
                                    value={codigoConvite}
                                    onChange={(e) => setCodigoConvite(e.target.value)}
                                />
                                <button type="submit">Entrar na Jamm</button>
                            </form>

                            <button
                                type="button"
                                className="botao-criar-album"
                                onClick={() => setModalCriar(true)}
                            >
                                <i className="fa-solid fa-plus"></i>
                                Criar Jamm
                            </button>
                        </section>

                        <section className="grade-albuns">
                            {carregando && <p>Carregando Jamms...</p>}

                            {!carregando && !albuns.some((a) => a.nome.toLowerCase() === "pagodai") && (
                                <article
                                    className="card-album-compartilhado card-pagodai"
                                    onClick={abrirPagodai}
                                >
                                    <div className="topo-card-album">
                                        <span className="codigo-convite">PAGODAI-BA</span>
                                        <span className="membros-badge">
                                            <i className="fa-solid fa-fire"></i> Pagodão Baiano
                                        </span>
                                    </div>
                                    <h3>Pagodai</h3>
                                    <p>Jamm oficial de Pagodão Baiano — O Kannalha, Léo Santana e chat ao vivo!</p>
                                    <div className="rodape-card-album">
                                        <span>Criado por Maria Santos</span>
                                        <span>Entrar + Chat</span>
                                    </div>
                                </article>
                            )}

                            {!carregando && albuns.length === 0 && (
                                <p className="texto-vazio-album">
                                    Você ainda não participa de nenhum álbum compartilhado. Crie um ou entre pelo código de uma amiga!
                                </p>
                            )}

                            {!carregando &&
                                albuns.map((album) => (
                                    <button
                                        key={album.idAlbum}
                                        type="button"
                                        className="card-album-compartilhado"
                                        onClick={() => abrirAlbum(album.idAlbum)}
                                    >
                                        <div className="topo-card-album">
                                            <span className="codigo-convite">{album.codigoConvite}</span>
                                            <span className="membros-contagem">
                                                <i className="fa-solid fa-users"></i> {album.totalMembros}
                                            </span>
                                        </div>

                                        <h3>{album.nome}</h3>
                                        <p>{album.descricao || "Álbum colaborativo"}</p>

                                        <div className="rodape-card-album">
                                            <span>Criado por {album.criador}</span>
                                            <span>{album.totalMusicas} músicas</span>
                                        </div>
                                    </button>
                                ))}
                        </section>
                    </>
                ) : (
                    <section className="visao-album-aberto">
                        <button
                            type="button"
                            className="botao-voltar-albuns"
                            onClick={() => setAlbumAtual(null)}
                        >
                            <i className="fa-solid fa-arrow-left"></i>
                            Voltar aos álbuns
                        </button>

                        <div className="cabecalho-album-aberto">
                            <div>
                                <span className="badge-codigo-grande">
                                    Código de convite: <strong>{albumAtual.codigoConvite}</strong>
                                </span>
                                <h2>{albumAtual.nome}</h2>
                                <p>{albumAtual.descricao || "Adicione suas músicas favoritas juntas!"}</p>
                                <div className="lista-membros-album">
                                    <span>Participantes:</span>
                                    {albumAtual.membros.map((membro, idx) => (
                                        <span key={idx} className="tag-membro">
                                            <img
                                                src={obterAvatarParticipante(membro)}
                                                alt={membro}
                                                className="avatar-membro-jamm"
                                            />
                                            {membro}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* ESTATÍSTICAS DO GRUPO: MAIS OUVIDAS + QUEM OUVIU MAIS */}
                        <div className="painel-grupo-album">
                            <div className="bloco-ranking-grupo">
                                <h3>Mais Ouvidas do Grupo</h3>
                                {albumAtual.maisOuvidasGrupo.length === 0 ? (
                                    <p className="texto-vazio-album">
                                        Ninguém do grupo ouviu músicas deste álbum ainda. Dê play em uma faixa!
                                    </p>
                                ) : (
                                    <div className="lista-top-grupo">
                                        {albumAtual.maisOuvidasGrupo.map((m, idx) => (
                                            <Link
                                                key={m.idMusica}
                                                to={`/detalhes/${m.idMusica}`}
                                                className="item-top-grupo"
                                            >
                                                <span className="pos-grupo">#{idx + 1}</span>
                                                <div>
                                                    <strong>{m.titulo}</strong>
                                                    <small>
                                                        {m.totalOuvidasGrupo}x no grupo
                                                        {m.quemMaisOuviu ? ` • Maior fã: ${m.quemMaisOuviu}` : ""}
                                                    </small>
                                                </div>
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="bloco-ranking-grupo">
                                <h3>Quem Mais Ouviu no Álbum</h3>
                                {albumAtual.rankingMembros.length === 0 ? (
                                    <p className="texto-vazio-album">Ainda sem reproduções registradas.</p>
                                ) : (
                                    <div className="lista-top-grupo">
                                        {albumAtual.rankingMembros.map((membro, idx) => (
                                            <div key={membro.nome} className="item-top-grupo">
                                                <span className="pos-grupo">#{idx + 1}</span>
                                                <img
                                                    src={obterAvatarParticipante(membro.nome)}
                                                    alt={membro.nome}
                                                    className="avatar-membro-jamm grande"
                                                />
                                                <div>
                                                    <strong>{membro.nome}</strong>
                                                    <small>{membro.total} reproduções nas músicas do álbum</small>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        <form onSubmit={adicionarMusica} className="form-adicionar-musica-album">
                            <select
                                value={idMusicaSelecionada}
                                onChange={(e) => setIdMusicaSelecionada(e.target.value)}
                                required
                            >
                                <option value="">Escolha uma música para adicionar ao álbum...</option>
                                {musicasCatalogo.map((m) => (
                                    <option key={m.idMusica} value={m.idMusica}>
                                        {m.titulo} — {m.artista}
                                    </option>
                                ))}
                            </select>
                            <button type="submit">
                                <i className="fa-solid fa-plus"></i> Adicionar música
                            </button>
                        </form>

                        <div className="lista-musicas-album">
                            {albumAtual.musicas.length === 0 && (
                                <p className="texto-vazio-album">Nenhuma música adicionada ainda.</p>
                            )}

                            {albumAtual.musicas.map((m) => {
                                const capa =
                                    m.capaUrl || obterMidiaMusica(m.titulo)?.capaUrl || capaRetro;
                                return (
                                    <div key={m.idMusica} className="item-musica-album">
                                        <img src={capa} alt={m.titulo} />

                                        <div className="info-musica-album">
                                            <Link to={`/detalhes/${m.idMusica}`}>
                                                <strong>{m.titulo}</strong>
                                            </Link>
                                            <span>
                                                {m.artista} • Adicionada por <strong>{m.adicionadoPor}</strong>
                                            </span>
                                            {m.ouvintes.length > 0 && (
                                                <div className="ouvintes-pills">
                                                    <span className="pill-total-grupo">
                                                        <i className="fa-solid fa-headphones"></i>{" "}
                                                        {m.totalOuvidasGrupo}x no grupo
                                                    </span>
                                                    {m.ouvintes.map((o, idx) => (
                                                        <span
                                                            key={o.nome}
                                                            className={idx === 0 ? "pill-ouvinte top" : "pill-ouvinte"}
                                                        >
                                                            {idx === 0 && <i className="fa-solid fa-crown"></i>}{" "}
                                                            {o.nome} · {o.total}x
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        <div className="acoes-musica-album">
                                            <Link to={`/detalhes/${m.idMusica}`} className="btn-ouvir-album">
                                                <i className="fa-solid fa-play"></i>
                                            </Link>
                                            <button
                                                type="button"
                                                className="btn-remover-album"
                                                onClick={() => tirarMusica(m.idMusica)}
                                                title="Remover do álbum"
                                            >
                                                <i className="fa-regular fa-trash-can"></i>
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* CHAT DA JAMM */}
                        <div className="chat-jamm-box">
                            <h3><i className="fa-solid fa-comments"></i> Chat da Jamm — {albumAtual.nome}</h3>
                            <div className="chat-jamm-mensagens">
                                {mensagensChat.length === 0 ? (
                                    <p className="texto-vazio-album">Nenhuma mensagem ainda. Mande um salve para a galera!</p>
                                ) : (
                                    mensagensChat.map((msg, idx) => (
                                        <div key={idx} className="chat-jamm-msg">
                                            <div className="chat-jamm-topo">
                                                <span className="chat-jamm-autor">
                                                    <img
                                                        src={obterAvatarParticipante(msg.autor)}
                                                        alt={msg.autor}
                                                        className="avatar-membro-jamm"
                                                    />
                                                    <strong>{msg.autor}</strong>
                                                </span>
                                                <span>{msg.hora}</span>
                                            </div>
                                            <p>{msg.texto}</p>
                                        </div>
                                    ))
                                )}
                            </div>
                            <form onSubmit={enviarMensagemChat} className="chat-jamm-form">
                                <input
                                    type="text"
                                    placeholder="Converse com a galera na Jamm..."
                                    value={novaMensagemChat}
                                    onChange={(e) => setNovaMensagemChat(e.target.value)}
                                />
                                <button type="submit">
                                    <i className="fa-solid fa-paper-plane"></i> Enviar
                                </button>
                            </form>
                        </div>
                    </section>
                )}

                {modalCriar && (
                    <div className="modal-fundo" onClick={() => setModalCriar(false)}>
                        <div className="modal-conteudo" onClick={(e) => e.stopPropagation()}>
                            <h2>Criar Álbum Compartilhado</h2>

                            <form onSubmit={criarNovoAlbum} className="form-modal">
                                <div className="campo-modal">
                                    <label htmlFor="nome-album">Nome do Álbum</label>
                                    <input
                                        id="nome-album"
                                        type="text"
                                        placeholder="Ex: Rolê de Sexta"
                                        value={nome}
                                        onChange={(e) => setNome(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="campo-modal">
                                    <label htmlFor="desc-album">Descrição</label>
                                    <textarea
                                        id="desc-album"
                                        rows={3}
                                        placeholder="Descreva a vibe desse álbum..."
                                        value={descricao}
                                        onChange={(e) => setDescricao(e.target.value)}
                                    />
                                </div>

                                <div className="botoes-modal">
                                    <button
                                        type="button"
                                        className="botao-cancelar"
                                        onClick={() => setModalCriar(false)}
                                    >
                                        Cancelar
                                    </button>
                                    <button type="submit" className="botao-salvar">
                                        Criar e gerar código
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

export default AlbunsCompartilhados;
