export interface MidiaMusica {
    capaUrl: string;
    videoUrl: string;
    youtubeId?: string;
}

const MIDIAS_MUSICAS: Record<string, MidiaMusica> = {
    "bohemian rhapsody": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/0b56f4eee05fa1ea753c5654b2cdb70c/500x500-000000-80-0-0.jpg",
        videoUrl: "https://video-ssl.itunes.apple.com/itunes-assets/Video211/v4/6b/2b/a5/6b2ba55e-d935-257b-3252-3b82ad07b7f6/mzvf_7891307742785955818.1920w.h264lc.U.p.m4v",
        youtubeId: "fJ9rUzIMcZQ"
    },
    "evidências": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/c828895e9d49ac0477ef027c3d950421/500x500-000000-80-0-0.jpg",
        videoUrl: "https://video-ssl.itunes.apple.com/itunes-assets/Video118/v4/a8/b4/48/a8b448d7-83f0-13d9-3e0c-74158a22f468/mzvf_5784028645483878613.1920w.h264lc.U.p.m4v",
        youtubeId: "ePjtnSPFWK8"
    },
    "garota de ipanema": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/089a65d4ca9765bd2d27aac40709b797/500x500-000000-80-0-0.jpg",
        videoUrl: "https://video-ssl.itunes.apple.com/itunes-assets/Video124/v4/68/37/83/683783e6-9d6c-7e1a-9e9b-f04f1ff0ecb3/mzvf_3800445837792666540.640x464.h264lc.U.p.m4v",
        youtubeId: "rOAGNjCYprY"
    },

    "asa branca": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/109d46db7e8f0714bd8c673ab8107b8c/500x500-000000-80-0-0.jpg",
        videoUrl: "https://video-ssl.itunes.apple.com/itunes-assets/Video114/v4/95/be/cf/95becf68-f69f-4c83-5948-9746ca9f3b80/mzvf_13582397299826875410.640x464.h264lc.U.p.m4v",
        youtubeId: "zsFSHg2hxbc"
    },
    "máquina do tempo": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/9ad06bcb9f0bfe52bbd5e6ff464e4ca4/500x500-000000-80-0-0.jpg",
        videoUrl: "/clips/maquina-do-tempo.mp4",
        youtubeId: "ZPcG9PCfagM"
    },
    "how you like that": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/08b26a84be2b1030aef7c13a1720cf50/500x500-000000-80-0-0.jpg",
        videoUrl: "https://video-ssl.itunes.apple.com/itunes-assets/Video114/v4/1f/9b/d8/1f9bd869-ec83-8f09-23be-2e835ec968b0/mzvf_14690782461419233121.1920w.h264lc.U.p.m4v",
        youtubeId: "ioNng23DkIM"
    },
    "blinding lights": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/fd00ebd6d30d7253f813dba3bb1c66a9/500x500-000000-80-0-0.jpg",
        videoUrl: "https://video-ssl.itunes.apple.com/itunes-assets/Video113/v4/6a/e8/e0/6ae8e039-4855-c1ec-ab87-1a349010859a/mzvf_5162835731448030244.1920w.h264lc.U.p.m4v",
        youtubeId: "4NRXx6U8ABQ"
    },
    "smells like teen spirit": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/fb71ce45bc9d3f2cb53977cf18d43b0a/500x500-000000-80-0-0.jpg",
        videoUrl: "https://video-ssl.itunes.apple.com/itunes-assets/Video221/v4/22/08/15/220815c9-2257-909a-ef38-fb30b332056b/mzvf_16463653080775829336.1920w.h264lc.U.p.m4v",
        youtubeId: "hTWKbfoikeg"
    },
    "poeira / energia baiana": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/23bc861e5840d52c414e073b67d79c23/500x500-000000-80-0-0.jpg",
        videoUrl: "/clips/poeira.mp4",
        youtubeId: "FlXBVqj4MJw"
    },
    "penetra": {
        capaUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/55/18/2d/55182d34-9b12-87a5-cd12-1df44fb91c7f/196589825742.jpg/600x600bb.jpg",
        videoUrl: "https://video-ssl.itunes.apple.com/itunes-assets/Video221/v4/07/92/3d/07923d92-9b98-3040-cd66-257402b2139d/mzvf_7601573583869095222.1920w.h264lc.U.p.m4v",
        youtubeId: "JTKj80yT5r0"
    },
    "fraquinha": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/4154a9629b19afdb8321a4ca718cd5dc/500x500-000000-80-0-0.jpg",
        videoUrl: "/clips/fraquinha.mp4",
        youtubeId: "1eZMaWKXzdg"
    },
    "café pqg (preto, quente, gostoso)": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/02be475ed6121fef2a927e28f5d22cc3/500x500-000000-80-0-0.jpg",
        videoUrl: "/clips/cafe-pqg.mp4",
        youtubeId: "eVuoIxT0Etk"
    },
    "dançarina": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/5626480ab73cfe8eb486f1b2d7cd598f/500x500-000000-80-0-0.jpg",
        videoUrl: "https://video-ssl.itunes.apple.com/itunes-assets/Video113/v4/e3/e6/e4/e3e6e474-48e5-129c-a98f-3acfaa52ea2a/mzvf_9222457992065509616.1920w.h264lc.U.p.m4v",
        youtubeId: "I_gwjhvXxzM"
    },
    "galopa": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/2ab12294d6e36b03de21c72bb57a6e2b/500x500-000000-80-0-0.jpg",
        videoUrl: "/clips/galopa.mp4",
        youtubeId: "heLprQkFi-Q"
    },
    "pocpoc": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/c6d99d33af58e50d3c3042d5f190e9a7/500x500-000000-80-0-0.jpg",
        videoUrl: "https://video-ssl.itunes.apple.com/itunes-assets/Video126/v4/78/2c/15/782c15d1-e28a-c790-7436-0b6282530d49/mzvf_14497645220027618205.1920w.h264lc.U.p.m4v",
        youtubeId: "Zrd3GhwG-7o"
    },
    "bate coxa": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/a1daba932b0a93ef42df76700e88dcbf/500x500-000000-80-0-0.jpg",
        videoUrl: "https://video-ssl.itunes.apple.com/itunes-assets/Video211/v4/2a/dd/2c/2add2cbb-c24b-2911-60ed-c8df8bac6491/mzvf_415228718087230181.1920w.h264lc.U.p.m4v",
        youtubeId: "6R17UPuUdyg"
    },
    "zona de perigo": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/351f662274be1fb6a1e17bb7f0649793/500x500-000000-80-0-0.jpg",
        videoUrl: "https://video-ssl.itunes.apple.com/itunes-assets/Video211/v4/45/8b/5b/458b5b73-1605-e8ab-545d-ac7a55c0c3b4/mzvf_11848870892836157462.1920w.h264lc.U.p.m4v",
        youtubeId: "3mn0W2ylhSE"
    },
    "posturado e calmo": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/5cff6ea7673ff2b301237e9da56ada72/500x500-000000-80-0-0.jpg",
        videoUrl: "https://video-ssl.itunes.apple.com/itunes-assets/Video211/v4/75/72/f6/7572f6eb-6d76-163c-24d6-b392133ad636/mzvf_2526318812620752036.1920w.h264lc.U.p.m4v",
        youtubeId: "T1XVk2zWNmQ"
    },
    "santinha": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/1847b26f814b4028e696776a3252111d/500x500-000000-80-0-0.jpg",
        videoUrl: "https://video-ssl.itunes.apple.com/itunes-assets/Video118/v4/2b/36/c4/2b36c485-786b-bcda-d80f-4273442df6ec/mzvf_7861370696238912038.1920w.h264lc.U.p.m4v",
        youtubeId: "GBteTh-ft38"
    },
    "dynamite": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/a4cd18eed9833c7d10fc7a830573bf23/500x500-000000-80-0-0.jpg",
        videoUrl: "https://video-ssl.itunes.apple.com/itunes-assets/Video122/v4/93/63/31/93633131-d689-2624-acbb-915ece6ea64b/mzvf_6877246918315942679.1920w.h264lc.U.p.m4v",
        youtubeId: "gdZLi9oWNZg"
    },
    "butter": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/77d3f033b5b032233eff774c9f29c4c8/500x500-000000-80-0-0.jpg",
        videoUrl: "https://video-ssl.itunes.apple.com/itunes-assets/Video122/v4/93/e5/e0/93e5e0ef-804f-68bc-3ed9-29acb811b65d/mzvf_11499601436674575141.1920w.h264lc.U.p.m4v",
        youtubeId: "WMweEpGlu_U"
    },
    "boy with luv": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/ba01e3de4d64a272543c427914c49e8b/500x500-000000-80-0-0.jpg",
        videoUrl: "https://video-ssl.itunes.apple.com/itunes-assets/Video122/v4/c3/be/9e/c3be9e77-37b4-34ad-45c6-a4b64e6ac279/mzvf_17397787873591209890.1920w.h264lc.U.p.m4v",
        youtubeId: "XsX3ATc3FbA"
    },
    "fake love": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/dcc8935a93fc007454aa0715328b9d94/500x500-000000-80-0-0.jpg",
        videoUrl: "https://video-ssl.itunes.apple.com/itunes-assets/Video122/v4/8a/0e/a6/8a0ea609-2f3c-f3bc-de6d-55e9c6b148b0/mzvf_1683058375433429923.1920w.h264lc.U.p.m4v",
        youtubeId: "7C2z4GqqS5E"
    },
    "meu pedaço de pecado": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/97f4e0b03ea9739616ec3af3083a1b80/500x500-000000-80-0-0.jpg",
        videoUrl: "/clips/meu-pedaco-de-pecado.mp4",
        youtubeId: "H1DEczvTjgE"
    },
    "xote dos milagres": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/0c5699dcd31bbbdfa567b38c3554a0a8/500x500-000000-80-0-0.jpg",
        videoUrl: "https://video-ssl.itunes.apple.com/itunes-assets/Video113/v4/52/d4/3d/52d43d9d-fb32-ce02-2333-53359adb9391/mzvf_16159005970596456365.1920w.h264lc.U.p.m4v",
        youtubeId: "m7MIxG9WrkU"
    },
    "morena tropicana": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/ffd4fb76fb7dce61b2dfbf2acb6fa0bc/500x500-000000-80-0-0.jpg",
        videoUrl: "https://video-ssl.itunes.apple.com/itunes-assets/Video113/v4/02/c5/16/02c5162e-7e43-2523-2b0b-b878446b5dec/mzvf_8992367639013723455.640x480.h264lc.U.p.m4v",
        youtubeId: "lBceTwMECxY"
    },
    "camarote": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/0f821bc4da0165dc825c84779454152e/500x500-000000-80-0-0.jpg",
        videoUrl: "/clips/camarote.mp4",
        youtubeId: "g-FIuQFDAxI"
    },
    "tem cabaré essa noite": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/c0ee436dd41b6b3ac30af95d5e858356/500x500-000000-80-0-0.jpg",
        videoUrl: "/clips/tem-cabare-essa-noite.mp4",
        youtubeId: "WiNYFwIfg4w"
    },
    "infiel": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/a0c4f57a668317be63b598a60ce615cd/500x500-000000-80-0-0.jpg",
        videoUrl: "https://video-ssl.itunes.apple.com/itunes-assets/Video211/v4/ed/f0/e6/edf0e621-749e-9644-ca60-3a13ca377c7e/mzvf_12761747404172054922.1920w.h264lc.U.p.m4v",
        youtubeId: "eCyMh-mZ1B0"
    },
    "largado às traças": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/82cb6fd03b0d4d504665a34a32a2453f/500x500-000000-80-0-0.jpg",
        videoUrl: "https://video-ssl.itunes.apple.com/itunes-assets/Video211/v4/ef/25/e9/ef25e9fb-820d-a9d4-2fab-b159ff0aa7ee/mzvf_5819006358775232488.1920w.h264lc.U.p.m4v",
        youtubeId: "FuQy4PReiSM"
    },
    "ai se eu te pego": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/e3c19cb3334ee3ecf382a524de21b8d1/500x500-000000-80-0-0.jpg",
        videoUrl: "/clips/ai-se-eu-te-pego.mp4",
        youtubeId: "hcm55lU9knw"
    },
    "boate azul": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/087170d030c4a08ede3eb187f376fb18/500x500-000000-80-0-0.jpg",
        videoUrl: "https://video-ssl.itunes.apple.com/itunes-assets/Video113/v4/4a/7c/c3/4a7cc324-488a-7778-1f8d-a0bc1881d32f/mzvf_11689440161719716411.1920w.h264lc.U.p.m4v",
        youtubeId: "8HVLFySv1yQ"
    },
    "sosseguei": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/c73cb8b70514dfcfe03f0cc77df2b9ee/500x500-000000-80-0-0.jpg",
        videoUrl: "/clips/sosseguei.mp4",
        youtubeId: "vZcjAmfkemk"
    },
    "resenha do arrocha": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/30dfcff214b74c8308fd7cfdce529fc6/500x500-000000-80-0-0.jpg",
        videoUrl: "/clips/resenha-do-arrocha.mp4",
        youtubeId: "s-utR-ZEjh8"
    },
    "resenha 011": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/4e881ea9392eaba8188b46527d4c07d0/500x500-000000-80-0-0.jpg",
        videoUrl: "/clips/resenha-011.mp4",
        youtubeId: "im45iuYwIZg"
    },
    "o baiano tem o molho": {
        capaUrl: "https://cdn-images.dzcdn.net/images/cover/dded76adc53f17fb4c8e0f0def48bffa/500x500-000000-80-0-0.jpg",
        videoUrl: "/clips/o-baiano-tem-o-molho.mp4",
        youtubeId: "5g3vdr2W7ZE"
    }
};

export function obterMidiaMusica(titulo: string): MidiaMusica | undefined {
    return MIDIAS_MUSICAS[titulo.trim().toLowerCase()];
}
