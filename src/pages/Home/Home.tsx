import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import MenuLateral from "../../components/MenuLateral";
import MenuUsuario from "../../components/MenuUsuario";
import CardMusica from "../../components/CardMusica";
import bannerDestaque from "../../assets/banner-destaque.jpg";
import capaRetro from "../../assets/capa-retro.jpg";
import {
    listarMaisOuvidas,
    listarMinhasMaisOuvidas,
    listarMusicas,
    type MinhaMusicaMaisOuvida
} from "../../api/musicas";
import { listarGeneros } from "../../api/generos";
import { obterMidiaMusica } from "../../services/clipeService";
import type { Musica } from "../../types/musica";
import type { Genero } from "../../types/genero";
import "./Home.css";

const GENEROS_BRASILEIROS = [
    "Samba",
    "Pagode",
    "Sertanejo",
    "MPB",
    "Forró",
    "Funk",
    "Axé",
    "Pagodão Baiano"
];

function Home() {
    const [musicas, setMusicas] = useState<Musica[]>([]);
    const [maisOuvidas, setMaisOuvidas] = useState<Musica[]>([]);
    const [minhasMaisOuvidas, setMinhasMaisOuvidas] = useState<MinhaMusicaMaisOuvida[]>([]);
    const [abaRanking, setAbaRanking] = useState<"geral" | "minhas">("geral");

    const [generos, setGeneros] = useState<Genero[]>([]);
    const [busca, setBusca] = useState("");
    const [categoria, setCategoria] = useState<"Todos" | "Internacionais" | "Brasileiros">("Todos");
    const [generoSelecionado, setGeneroSelecionado] = useState(0);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");
    const [slideAtual, setSlideAtual] = useState(0);

    async function carregarDados() {
        setCarregando(true);
        setErro("");

        try {
            const [resMusicas, resGeneros, resMaisOuvidas, resMinhas] = await Promise.all([
                listarMusicas(1, 50, ""),
                listarGeneros(),
                listarMaisOuvidas(5).catch(() => []),
                listarMinhasMaisOuvidas(5).catch(() => [])
            ]);

            setMusicas(resMusicas.items);
            setGeneros(resGeneros);
            setMaisOuvidas(resMaisOuvidas);
            setMinhasMaisOuvidas(resMinhas);
        } catch (err) {
            console.error("Erro ao carregar catálogo:", err);
            setErro("Não foi possível carregar as músicas da API.");
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        carregarDados();
    }, []);

    function musicaEhBrasileira(musica: Musica) {
        return musica.idGenero.some((g) => GENEROS_BRASILEIROS.includes(g.nome));
    }

    const musicasFiltradas = musicas.filter((musica) => {
        const correspondeBusca =
            musica.titulo.toLowerCase().includes(busca.toLowerCase()) ||
            musica.artista.toLowerCase().includes(busca.toLowerCase());

        const correspondeCategoria =
            categoria === "Todos" ||
            (categoria === "Brasileiros" && musicaEhBrasileira(musica)) ||
            (categoria === "Internacionais" && !musicaEhBrasileira(musica));

        const correspondeGenero =
            generoSelecionado === 0 ||
            musica.idGenero.some((g) => g.idGenero === generoSelecionado);

        return correspondeBusca && correspondeCategoria && correspondeGenero;
    });



    const maisOuvidaBrasil = [...musicas]
        .filter((m) => musicaEhBrasileira(m))
        .sort((a, b) => (b.reproducoes ?? 0) - (a.reproducoes ?? 0))[0];

    const maisOuvidaInternacional = [...musicas]
        .filter((m) => !musicaEhBrasileira(m))
        .sort((a, b) => (b.reproducoes ?? 0) - (a.reproducoes ?? 0))[0];

    const minhaTop = minhasMaisOuvidas[0];

    const slidesCarrossel = [
        maisOuvidaBrasil && {
            tag: "MAIS OUVIDA DO BRASIL",
            idMusica: maisOuvidaBrasil.idMusica,
            titulo: maisOuvidaBrasil.titulo,
            subtitulo: `${maisOuvidaBrasil.artista} • ${maisOuvidaBrasil.reproducoes ?? 0} reproduções`,
            imagem: maisOuvidaBrasil.capaUrl || obterMidiaMusica(maisOuvidaBrasil.titulo)?.capaUrl || bannerDestaque
        },
        maisOuvidaInternacional && {
            tag: "MAIS OUVIDA INTERNACIONAL",
            idMusica: maisOuvidaInternacional.idMusica,
            titulo: maisOuvidaInternacional.titulo,
            subtitulo: `${maisOuvidaInternacional.artista} • ${maisOuvidaInternacional.reproducoes ?? 0} reproduções`,
            imagem: maisOuvidaInternacional.capaUrl || obterMidiaMusica(maisOuvidaInternacional.titulo)?.capaUrl || bannerDestaque
        },
        minhaTop && {
            tag: "SUA MAIS OUVIDA",
            idMusica: minhaTop.idMusica,
            titulo: minhaTop.titulo,
            subtitulo: `${minhaTop.artista} • Você ouviu ${minhaTop.reproducoesUsuario}x`,
            imagem: minhaTop.capaUrl || obterMidiaMusica(minhaTop.titulo)?.capaUrl || bannerDestaque
        }
    ].filter(Boolean) as {
        tag: string;
        idMusica: number;
        titulo: string;
        subtitulo: string;
        imagem: string;
    }[];

    useEffect(() => {
        if (slidesCarrossel.length <= 1) return;
        const timer = window.setInterval(() => {
            setSlideAtual((atual) => (atual + 1) % slidesCarrossel.length);
        }, 6000);
        return () => clearInterval(timer);
    }, [slidesCarrossel.length]);



    return (
        <div className="layout-principal">
            <MenuLateral />

            <main className="conteudo-principal">
                <header className="cabecalho">
                    <div className="campo-pesquisa">
                        <i className="fa-solid fa-magnifying-glass"></i>
                        <input
                            type="search"
                            placeholder="Busca global por título ou artista..."
                            value={busca}
                            onChange={(e) => setBusca(e.target.value)}
                        />
                    </div>

                    <MenuUsuario />
                </header>

                {/* CARROSSEL 3 CARDS ESTILO BOOTSTRAP (4 SEGUNDOS CADA) */}
                {slidesCarrossel.length > 0 && (
                    <section className="carrossel-3cards-secao">
                        <div className="carrossel-3cards-palco">
                            {slidesCarrossel.map((slide, idx) => {
                                const total = slidesCarrossel.length;
                                const pos = (idx - slideAtual + total) % total;
                                let classePosicao = "card-carrossel-oculto";
                                if (pos === 0) classePosicao = "card-carrossel-centro";
                                else if (pos === 1 || (total === 2 && pos === 1)) classePosicao = "card-carrossel-direita";
                                else if (pos === total - 1) classePosicao = "card-carrossel-esquerda";

                                return (
                                    <div
                                        key={slide.tag}
                                        className={`card-carrossel ${classePosicao}`}
                                        onClick={() => setSlideAtual(idx)}
                                    >
                                        <span className="card-carrossel-tag">{slide.tag}</span>
                                        <img
                                            src={slide.imagem}
                                            alt={slide.titulo}
                                            className="card-carrossel-capa"
                                        />
                                        <h3>{slide.titulo}</h3>
                                        <p>{slide.subtitulo}</p>
                                        {pos === 0 && (
                                            <Link
                                                to={`/detalhes/${slide.idMusica}`}
                                                className="botao-destaque"
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                <i className="fa-solid fa-play"></i>
                                                Abrir Player & Letra
                                            </Link>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        {slidesCarrossel.length > 1 && (
                            <div className="carrossel-controles-baixo">
                                <button
                                    type="button"
                                    className="carrossel-seta"
                                    onClick={() => setSlideAtual((prev) => (prev - 1 + slidesCarrossel.length) % slidesCarrossel.length)}
                                    title="Anterior"
                                >
                                    <i className="fa-solid fa-chevron-left"></i>
                                </button>
                                <div className="indicadores-carrossel">
                                    {slidesCarrossel.map((s, idx) => (
                                        <button
                                            key={s.tag}
                                            type="button"
                                            className={idx === slideAtual ? "ponto-carrossel ativo" : "ponto-carrossel"}
                                            onClick={() => setSlideAtual(idx)}
                                            title={s.tag}
                                        />
                                    ))}
                                </div>
                                <button
                                    type="button"
                                    className="carrossel-seta"
                                    onClick={() => setSlideAtual((prev) => (prev + 1) % slidesCarrossel.length)}
                                    title="Próximo"
                                >
                                    <i className="fa-solid fa-chevron-right"></i>
                                </button>
                            </div>
                        )}
                    </section>
                )}

                {/* MAIS OUVIDAS: GERAL E DO PRÓPRIO USUÁRIO */}
                <section className="secao-musica">
                    <div className="titulo-secao">
                        <h2>Mais Ouvidas</h2>

                        <div className="abas-categoria abas-ranking">
                            <button
                                type="button"
                                className={abaRanking === "geral" ? "ativo" : ""}
                                onClick={() => setAbaRanking("geral")}
                            >
                                Geral
                            </button>
                            <button
                                type="button"
                                className={abaRanking === "minhas" ? "ativo" : ""}
                                onClick={() => setAbaRanking("minhas")}
                            >
                                Suas Mais Ouvidas
                            </button>
                        </div>
                    </div>

                    {abaRanking === "geral" ? (
                        <div className="lista-mais-ouvidas">
                            {maisOuvidas.map((musica, index) => {
                                const capa =
                                    musica.capaUrl ||
                                    obterMidiaMusica(musica.titulo)?.capaUrl ||
                                    capaRetro;
                                return (
                                    <Link
                                        key={musica.idMusica}
                                        to={`/detalhes/${musica.idMusica}`}
                                        className="card-ranking"
                                    >
                                        <span className="posicao-ranking">#{index + 1}</span>
                                        <img src={capa} alt={musica.titulo} />
                                        <div>
                                            <strong>{musica.titulo}</strong>
                                            <span>{musica.artista}</span>
                                            <small>
                                                <i className="fa-solid fa-headphones"></i>{" "}
                                                {musica.reproducoes ?? 0} reproduções
                                            </small>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    ) : minhasMaisOuvidas.length === 0 ? (
                        <p className="texto-ranking-vazio">
                            Você ainda não ouviu nenhuma música. Dê play em uma faixa para montar o seu ranking!
                        </p>
                    ) : (
                        <div className="lista-mais-ouvidas">
                            {minhasMaisOuvidas.map((musica, index) => {
                                const capa =
                                    musica.capaUrl ||
                                    obterMidiaMusica(musica.titulo)?.capaUrl ||
                                    capaRetro;
                                return (
                                    <Link
                                        key={musica.idMusica}
                                        to={`/detalhes/${musica.idMusica}`}
                                        className="card-ranking"
                                    >
                                        <span className="posicao-ranking">#{index + 1}</span>
                                        <img src={capa} alt={musica.titulo} />
                                        <div>
                                            <strong>{musica.titulo}</strong>
                                            <span>{musica.artista}</span>
                                            <small>
                                                <i className="fa-solid fa-headphones"></i>{" "}
                                                Você ouviu {musica.reproducoesUsuario}x
                                            </small>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    )}
                </section>

                {/* ABAS TODOS / INTERNACIONAIS / BRASILEIROS */}
                <section className="abas-categoria">
                    <button
                        type="button"
                        className={categoria === "Todos" ? "ativo" : ""}
                        onClick={() => setCategoria("Todos")}
                    >
                        Todos
                    </button>
                    <button
                        type="button"
                        className={categoria === "Internacionais" ? "ativo" : ""}
                        onClick={() => setCategoria("Internacionais")}
                    >
                        Internacionais
                    </button>
                    <button
                        type="button"
                        className={categoria === "Brasileiros" ? "ativo" : ""}
                        onClick={() => setCategoria("Brasileiros")}
                    >
                        Brasileiros
                    </button>
                </section>

                {/* FILTROS POR GÊNERO */}
                <section className="filtros-generos">
                    <button
                        type="button"
                        className={generoSelecionado === 0 ? "ativo" : ""}
                        onClick={() => setGeneroSelecionado(0)}
                    >
                        Todos os Gêneros
                    </button>

                    {generos.map((genero) => (
                        <button
                            key={genero.idGenero}
                            type="button"
                            className={generoSelecionado === genero.idGenero ? "ativo" : ""}
                            onClick={() => setGeneroSelecionado(genero.idGenero)}
                        >
                            {genero.nome}
                        </button>
                    ))}
                </section>

                {/* CATÁLOGO DE MÚSICAS */}
                <section className="secao-musica">
                    <div className="titulo-secao">
                        <h2>Catálogo de Músicas</h2>
                    </div>

                    <div className="lista-recentes">
                        {carregando && <p>Carregando músicas...</p>}
                        {erro && <p>{erro}</p>}
                        {!carregando && !erro && musicasFiltradas.length === 0 && (
                            <p>Nenhuma música encontrada.</p>
                        )}

                        {!carregando &&
                            !erro &&
                            musicasFiltradas.map((musica) => (
                                <CardMusica key={musica.idMusica} musica={musica} />
                            ))}
                    </div>
                </section>
            </main>
        </div>
    );
}

export default Home;
