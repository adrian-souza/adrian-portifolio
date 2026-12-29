# Portfólio Adrian Souza

Site estático em HTML, CSS e JavaScript. Não precisa instalar nem compilar nada.

## Ver no computador
Abra `index.html` no navegador. Para ver tudo funcionando, com os vídeos do YouTube, dê dois cliques em `abrir-site.bat` (precisa do Node.js).
Abrindo o `index.html` direto, o YouTube bloqueia o player e aparece um botão para assistir lá.

## Trocar o conteúdo
Edite `js/conteudo.js`:

- `contato`: WhatsApp, e-mail e redes. Sem WhatsApp nem e-mail, o formulário só copia o texto da mensagem.
- `showreel`: link do YouTube, do Vimeo ou um `.mp4`.
- `foto`: retrato da seção Sobre.
- `servicos`: nome, texto e, se quiser, uma `imagem` para cada serviço.
- `trabalhos`: cole o link do YouTube em `video` e troque título, tipo, descrição e funções. A capa vem da thumb do YouTube. O vídeo pode ser público ou não listado, mas não privado, e precisa permitir incorporação.
- `depoimentos`: a seção só aparece quando houver algum.

Os textos de apresentação ficam em `index.html`. Vídeos vão em `assets/videos` e imagens em `assets/imagens`.
Mantenha as prévias dos cards curtas e leves (até uns 5 MB). O GitHub recusa arquivos acima de 100 MB,
então deixe os vídeos completos no YouTube ou no Vimeo.

## Publicar no GitHub Pages
Envie a pasta para um repositório e ative em Settings > Pages > Deploy from a branch > `main` / root.

## Bibliotecas
Nenhuma. Ícones: Lucide (ISC) e Simple Icons (CC0), em `js/icones.js`. A fonte Instrument Sans (licença OFL) já está em `assets/fonts`.
