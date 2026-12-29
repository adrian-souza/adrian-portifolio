/* ============================================================
   CONTEÚDO DO SITE: é só este arquivo que você precisa editar
   para trocar contatos, showreel, trabalhos e serviços.
   ============================================================ */
window.CONTEUDO = {

  /* Deixe '' no que não usar: o link simplesmente não aparece. */
  contato: {
    whatsapp: '5515997350611',   // só números, com país e DDD
    email: 'adriansmedeiros05@gmail.com',
    instagram: 'https://www.instagram.com/souza05._/',  // link completo
    youtube: '',
    vimeo: '',
    linkedin: ''
  },

  /* Link do YouTube, do Vimeo ou caminho de um .mp4
     (ex.: 'assets/videos/reel.mp4'). Vazio = prévia ilustrativa. */
  showreel: '',

  /* Foto para a seção "Sobre" (vertical, 4:5). Ex.: 'assets/imagens/adrian.jpg'
     Vazio = ilustração da câmera. */
  foto: 'assets/imagens/adrian.jpeg',

  /* TRABALHOS
     video:   cole o link do YouTube (vídeo normal, Shorts ou não listado).
              A capa vem sozinha da thumb do YouTube. Também aceita Vimeo ou .mp4.
     previa:  .mp4 curto e sem som que roda no card (opcional)
     capa:    só se quiser uma imagem diferente da thumb do YouTube
     formato: '16:9', '2.39:1', '9:16' ou '4:5' (usado no player)
     exemplo: true mostra a etiqueta "Exemplo". Ela some sozinha quando há um video.
     cena:    animação usada enquanto não há previa/capa:
              'mar', 'chuva', 'dunas', 'palco', 'tunel' ou 'floresta' */
  trabalhos: [
    {
      titulo: 'Batismo Quandrangular Iguatemi', tipo: 'Evento', formato: '16:9', cena: 'dunas',
      descricao: 'Registro de um evento religioso, com a emoção do momento e a energia da plateia.',
      funcoes: 'Filmaker e Edição', video: 'https://youtu.be/AiHx4oAWHFI?is=S8H7i_YT_Eh0GtEK', previa: 'https://youtu.be/AiHx4oAWHFI?is=S8H7i_YT_Eh0GtEK', capa: '', exemplo: true
    },
    {
      titulo: 'Evento Fire Night', tipo: 'Evento', formato: '16:9', cena: 'palco',
      descricao: 'Registro de um evento religioso, com a energia da plateia e a emoção do momento.',
      funcoes: 'Filmaker e Edição', video: 'https://youtu.be/CqwLPeJ3sW8?is=OIbRIwUbVe2WWHI7', previa: 'https://youtu.be/CqwLPeJ3sW8?is=OIbRIwUbVe2WWHI7', capa: '', exemplo: true
    },
    {
      titulo: 'Video Abba Veículos', tipo: 'Comercial', formato: '9:16', cena: 'chuva',
      descricao: 'Vídeo de produto para redes sociais, com ritmo e cortes no movimento.',
      funcoes: 'Edição, cor e efeitos', video: 'https://youtube.com/shorts/VQ9iLG7VT_Q?is=ryGxcv2iRFkQAcuy', previa: 'https://youtube.com/shorts/VQ9iLG7VT_Q?is=ryGxcv2iRFkQAcuy', capa: '', exemplo: true
    },
    {
      titulo: 'Video Comercial Abba Veículos', tipo: 'Comercial', formato: '9:16', cena: 'tunel',
      descricao: 'Vídeo de produto para redes sociais, com ritmo e cortes no movimento.',
      funcoes: 'Edição e desenho de som', video: 'https://youtube.com/shorts/nNDSUFa5fK0?feature=share', previa: 'https://youtube.com/shorts/nNDSUFa5fK0?feature=share', capa: '', exemplo: true
    },
    {
      titulo: 'Video Criativo Marquinho Centro Automotivo', tipo: 'Criativo', formato: '9:16', cena: 'floresta',
      descricao: 'Vídeo de produto para redes sociais, com ritmo e cortes no movimento.',
      funcoes: 'Edição e cor', video: 'https://youtube.com/shorts/fRdltOxd2ZQ?feature=share', previa: 'https://youtube.com/shorts/fRdltOxd2ZQ?feature=share', capa: '', exemplo: true
    },
    {
      titulo: 'Educativo Marquinho Centro Automotivo', tipo: 'Educativo', formato: '9:16', cena: 'mar',
      descricao: 'Vídeo educativo sobre o centro automotivo, com explicações claras e exemplos práticos.',
      funcoes: 'Edição e cor', video: 'https://www.youtube.com/shorts/Nv3vHwPv4K0', previa: 'https://www.youtube.com/shorts/Nv3vHwPv4K0', capa: '', exemplo: true
    }
  ],

  /* imagem: foto do serviço (opcional, ex.: 'assets/imagens/shows.jpg').
     Sem ela, aparece o ícone 3D indicado em icone3d:
     'celular', 'play', 'megafone', 'nota', 'aliancas' ou 'camera'.
     icone: 'smartphone', 'monitor-play', 'megaphone', 'music', 'party-popper', 'video' ou 'sparkles'. */
  servicos: [
    { nome: 'Redes sociais', texto: 'Reels, TikTok e Shorts com gancho, ritmo e legenda.', icone3d: 'celular', icone: 'smartphone' },
    { nome: 'YouTube', texto: 'Cortes que mantêm a atenção, trilha e identidade para o canal.', icone3d: 'play', icone: 'monitor-play' },
    { nome: 'Comerciais', texto: 'Edição de campanha e de produto, com versões para cada mídia.', icone3d: 'megafone', icone: 'megaphone' },
    { nome: 'Videoclipes', texto: 'Montagem no tempo da música, com tratamento de cor.', icone3d: 'nota', icone: 'music' },
    { nome: 'Eventos e casamentos', texto: 'Horas de material transformadas em um filme que dá vontade de rever.', icone3d: 'aliancas', icone: 'party-popper' },
    { nome: 'Filmagem', texto: 'Ainda não tem o material? Eu também gravo, já pensando na edição.', icone3d: 'camera', icone: 'video' }
  ],

  /* Só coloque depoimentos reais. A seção aparece quando houver pelo menos um.
     { texto: '...', nome: '...', cargo: '...' } */
  depoimentos: [
    {
      texto: 'Adrian é um profissional extremamente talentoso e dedicado. Seu trabalho de edição de vídeo é impecável, sempre entregando resultados de alta qualidade.',
      nome: 'Gabriel Miller',
      cargo: 'CEO - Marquinho Centro Automotivo'
    },
    {
      texto: 'Meu trabalho com Adrian há algum tempo e posso dizer que ele é um verdadeiro mestre da edição de vídeo. Sua criatividade e atenção aos detalhes são impressionantes.',
      nome: 'Everton Alves',
      cargo: 'Pastor - IEQ Iguatemi'
    },
    {
      texto: 'Ótimo profissional, sempre atento aos detalhes e com uma visão criativa incrível. Recomendo fortemente seus serviços de edição de vídeo.',
      nome: 'Matheus Fogaça',
      cargo: 'CEO - Abba Veículos'
    }
  ]
};
