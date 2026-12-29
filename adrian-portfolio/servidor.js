/* Servidor só para ver o site no computador. Uso: node servidor.js (ou dois cliques em abrir-site.bat) */
const http = require('http'), fs = require('fs'), path = require('path');
const PORTA = 5050, RAIZ = __dirname;
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.mp4': 'video/mp4' };
http.createServer((req, res) => {
  let alvo; try { alvo = path.join(RAIZ, decodeURIComponent(req.url.split('?')[0])); } catch { res.writeHead(400); return res.end(); }
  if (alvo !== RAIZ && !alvo.startsWith(RAIZ + path.sep)) { res.writeHead(403); return res.end(); }
  if (alvo.endsWith(path.sep) || alvo === RAIZ) alvo = path.join(alvo, 'index.html');
  fs.readFile(alvo, (erro, dados) => {
    res.writeHead(erro ? 404 : 200, { 'Content-Type': TIPOS[path.extname(alvo).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(erro ? 'Arquivo não encontrado' : dados);
  });
}).on('error', e => { console.log(e.code === 'EADDRINUSE' ? `O site já está aberto em http://localhost:${PORTA}` : e.message); process.exit(1); })
  .listen(PORTA, 'localhost', () => console.log(`Site aberto em http://localhost:${PORTA}\nFeche esta janela para encerrar.`));
