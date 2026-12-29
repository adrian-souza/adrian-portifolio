(() => {
  /* o YouTube bloqueia vídeos em 127.0.0.1 (Live Server), mas aceita localhost */
  if (location.hostname === '127.0.0.1' && window === window.top) { location.replace(location.href.replace('//127.0.0.1', '//localhost')); return; }
  const C = window.CONTEUDO, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const razao = f => { const [a, b] = String(f || '16:9').split(':').map(Number); return a / b || 16 / 9; };

  /* ---------- navbar ---------- */
  const topo = $('.topo'), menu = $('.menu'), links = $$('#nav a');
  const abreMenu = v => { topo.classList.toggle('aberto', v); menu.setAttribute('aria-expanded', v); menu.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); };
  menu.onclick = () => abreMenu(!topo.classList.contains('aberto'));
  links.forEach(a => a.addEventListener('click', () => abreMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && topo.classList.contains('aberto')) { abreMenu(false); menu.focus(); } });
  document.addEventListener('click', e => { if (!topo.contains(e.target)) abreMenu(false); });
  const alvos = links.map(a => $(a.getAttribute('href')));
  const rola = () => {
    topo.classList.toggle('solido', scrollY > innerHeight * .6);
    const fim = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
    let i = -1; alvos.forEach((s, j) => { if (s.getBoundingClientRect().top < innerHeight * .4) i = j; });
    if (fim) i = alvos.length - 1;
    links.forEach((a, j) => j === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  };

  /* ---------- movimento ligado à rolagem ---------- */
  const heroi = $('.hero'), gde = $('.gde'), palavras = gde.textContent.trim().split(/\s+/);
  gde.innerHTML = palavras.map((w, i) => `<span style="--k:${(i / palavras.length).toFixed(3)}">${esc(w)}</span>`).join(' ');
  const blocos = $$('[data-p]');
  const move = () => {
    rola(); const H = innerHeight;
    if (!reduz) {
      heroi.style.setProperty('--h', Math.min(1, scrollY / heroi.offsetHeight));
      blocos.forEach(b => { // começa quando o topo entra na tela e termina com o bloco no meio dela
        const r = b.getBoundingClientRect(), v = (H * .92 - r.top) / (H * .34 + Math.min(r.height, H * .5) * .5);
        b.style.setProperty('--p', Math.min(1, Math.max(0, v)).toFixed(3));
      });
    }
  };
  let pede = false;
  const agenda = () => { if (!pede) { pede = true; requestAnimationFrame(() => { pede = false; move(); }); } };
  addEventListener('scroll', agenda, { passive: true }); addEventListener('resize', agenda);

  /* ---------- abertura ---------- */
  /* A agulha segue o mouse e separa o vídeo editado do bruto. Clicar corta para outra cena. */
  const ordem = ['mar', 'tunel', 'palco', 'dunas', 'floresta'], cenaEl = $('.cena');
  const abertura = Film.add($('.editado'), 'mar', { max: 1500, t0: 12 }), bruto = Film.add($('.bruto canvas'), 'mar', { max: 960, t0: 12 });
  abertura.g.azul = 1; bruto.g.log = 1;
  $('.dica').textContent = mouse ? 'Mova o mouse para editar. Clique para cortar.' : 'Toque na imagem para cortar a cena.';
  let alvoX = null, x = .64, corte = 0, py = .5, pyA = .5;
  const poeAgulha = () => { hero.style.setProperty('--x', (x * 100).toFixed(2) + '%'); hero.style.setProperty('--xp', (x * hero.clientWidth).toFixed(1) + 'px'); };
  const hero = $('.hero');
  hero.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { alvoX = e.clientX / hero.clientWidth; pyA = e.clientY / innerHeight; if (reduz) { x = alvoX; poeAgulha(); } } });
  hero.addEventListener('pointerleave', () => { alvoX = null; });
  hero.addEventListener('click', e => {
    if (e.target.closest('a,button')) return;
    corte = (corte + 1) % ordem.length; abertura.cena = bruto.cena = ordem[corte]; abertura.dirty = bruto.dirty = true;
    cenaEl.classList.remove('corta'); void cenaEl.offsetWidth; cenaEl.classList.add('corta');
  });
  const anima = t => {
    requestAnimationFrame(anima); if (scrollY > innerHeight || document.hidden) return;
    const s = t / 1000, a = alvoX ?? .68 + Math.sin(s * .7) * .17; // sem mouse, a agulha passeia sozinha
    x += (a - x) * (alvoX === null ? .035 : .16); py += (pyA - py) * .05; poeAgulha();
    const px = (x - .5) * -.035, pv = (py - .5) * .025;
    abertura.pan = [px, pv]; bruto.pan = [px + Math.sin(s * 2.3) * .004 + Math.sin(s * 5.1) * .002, pv + Math.sin(s * 3.1) * .004]; // o bruto treme como câmera na mão
  };
  if (reduz) poeAgulha(); else requestAnimationFrame(anima);
  addEventListener('resize', poeAgulha);
  Film.cenas.forEach((n, i) => setTimeout(() => Film.prep(n), 300 + i * 120)); // prepara as cenas antes de aparecerem
  Film.icones.forEach((n, i) => setTimeout(() => Film.prep(n), 1100 + i * 200));

  /* ---------- conteúdo vindo de conteudo.js ---------- */
  const play = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg>';
  const idYT = u => (String(u || '').match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/) || [])[1];
  /* sem capa própria, usa a thumb do YouTube; com vídeo real, a etiqueta "Exemplo" some */
  C.trabalhos.forEach(t => {
    if (idYT(t.previa)) { t.video = t.video || t.previa; t.previa = ''; } // previa só aceita .mp4
    const id = idYT(t.video); if (t.video) t.exemplo = false;
    if (id && !t.capa) { t.capa = `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`; t.yt = id; }
  });
  $('.lista').innerHTML = C.trabalhos.map((t, i) => {
    const midia = t.previa ? `<video src="${esc(t.previa)}" ${t.capa ? `poster="${esc(t.capa)}"` : ''} muted loop playsinline preload="metadata"></video>`
      : t.capa ? `<img src="${esc(t.capa)}" alt="" loading="lazy" ${t.yt ? `data-yt="${t.yt}"` : ''}>` : '<canvas></canvas>';
    return `<button type="button" class="trab" data-a style="--at:${i % 2 * .1}s" aria-label="Assistir: ${esc(t.titulo)}, ${esc(t.tipo)}">
      <span class="img">${midia}${t.exemplo ? '<span class="ex">Exemplo</span>' : ''}${play}</span>
      <span class="leg"><strong>${esc(t.titulo)}</strong><span>${esc(t.tipo)}</span></span></button>`;
  }).join('');
  const cards = $$('.trab');
  $$('img[data-yt]').forEach(im => { // nem todo vídeo tem thumb em alta: nesse caso o YouTube devolve uma imagem de 120 px
    const reserva = () => { if (im.dataset.yt) { im.src = `https://i.ytimg.com/vi/${im.dataset.yt}/hqdefault.jpg`; delete im.dataset.yt; } };
    const confere = () => { if (im.naturalWidth <= 120) reserva(); };
    im.addEventListener('error', reserva); im.addEventListener('load', confere); if (im.complete && im.naturalWidth) confere();
  });
  cards.forEach((c, i) => {
    const cv = $('canvas', c), v = $('video', c); let toca = () => {};
    if (cv) { const f = Film.add(cv, C.trabalhos[i].cena, { t0: 14, max: 820 }); f.parado = mouse; toca = s => { f.parado = !s; }; }
    if (v && !reduz) {
      if (mouse) toca = s => s ? v.play().catch(() => {}) : v.pause();
      else new IntersectionObserver(e => e[0].isIntersecting ? v.play().catch(() => {}) : v.pause(), { threshold: .5 }).observe(v);
    }
    if (mouse) { ['mouseenter', 'focus'].forEach(e => c.addEventListener(e, () => toca(true))); ['mouseleave', 'blur'].forEach(e => c.addEventListener(e, () => toca(false))); }
    c.addEventListener('click', () => abre(i, c));
  });
  $('.servicos').innerHTML = C.servicos.map(s => `<li>${s.imagem ? `<img src="${esc(s.imagem)}" alt="" loading="lazy">` : '<canvas></canvas>'}
    <button type="button" class="aba" aria-expanded="false">${ICONE(s.icone || 'sparkles')}<span>${esc(s.nome)}</span></button>
    <div class="info"><h3>${esc(s.nome)}</h3><p>${esc(s.texto)}</p><a class="btn" href="#contato">Quero esse</a></div></li>`).join('');
  const paineis = $$('.servicos li').map((li, i) => {
    const cv = $('canvas', li), f = cv && Film.add(cv, C.servicos[i].icone3d || C.servicos[i].cena, { t0: i * 1.7, max: 1170 }); if (f) f.parado = true;
    const aba = $('.aba', li); let espera = 0;
    if (f && mouse) { // o ícone vira na direção do mouse
      li.addEventListener('pointermove', e => { const r = li.getBoundingClientRect(); f.alvo = [((e.clientX - r.left) / r.width - .5) * .05, ((e.clientY - r.top) / r.height - .5) * -.03]; });
      li.addEventListener('pointerleave', () => { f.alvo = [0, 0]; });
    }
    if (mouse) { // pequena espera para não abrir todos quando o mouse só atravessa
      li.addEventListener('mouseenter', () => { espera = setTimeout(() => abrePainel(i), 90); });
      li.addEventListener('mouseleave', () => clearTimeout(espera));
    }
    aba.addEventListener('click', () => abrePainel(i)); aba.addEventListener('focus', () => { if (aba.matches(':focus-visible')) abrePainel(i); });
    $('.info a', li).addEventListener('click', () => { $$('.tipos input')[i].checked = true; mostraMsg(); });
    return { li, aba, f };
  });
  function abrePainel(i) { paineis.forEach((p, j) => { p.li.classList.toggle('on', i === j); p.aba.setAttribute('aria-expanded', i === j); if (p.f) p.f.parado = i !== j; }); }
  abrePainel(0);

  /* ---------- ilha de edição do "Sobre": cada tarefa mostra o que faz ---------- */
  const tarefas = [
    { id: 'corte', nome: 'Corte', ic: 'scissors', texto: 'Tiro o que sobra e deixo cada plano na tela só pelo tempo que ele merece.' },
    { id: 'cor', nome: 'Cor', ic: 'palette', texto: 'A imagem sai apagada da câmera. A cor dá clima e deixa todos os planos com a mesma cara.' },
    { id: 'som', nome: 'Som', ic: 'audio-lines', texto: 'Trilha, efeitos e voz no volume certo. É o que faz o corte ser sentido.' },
    { id: 'legenda', nome: 'Legenda', ic: 'captions', texto: 'Texto no ritmo da fala, para funcionar até com o celular no mudo.' }
  ];
  const mon = $('.mon'), mf = Film.add($('canvas', mon), 'tunel', { max: 900, t0: 14 }), DUR = 5200;
  $('.mon-som').innerHTML = Array.from({ length: 44 }, (_, i) => `<i style="--i:${i};--v:${(.25 + .75 * Math.abs(Math.sin(i * .5) * Math.sin(i * 1.7 + 1))).toFixed(2)}"></i>`).join('');
  $('.mon-leg').innerHTML = 'Dá para entender tudo mesmo sem som'.split(' ').map(w => `<span>${w}</span>`).join(' ');
  $('.tarefas').innerHTML = tarefas.map(t => `<button type="button">${ICONE(t.ic)}<span>${t.nome}</span></button>`).join('');
  const bts = $$('.tarefas button'), pal = $$('.mon-leg span'), cortes = ['tunel', 'palco', 'mar', 'dunas', 'chuva', 'floresta', 'palco'];
  let tar = -1, ini = 0, plano = -1, fixo = false, ilhaVe = false;
  function poeTarefa(i, t = performance.now()) {
    tar = i; ini = t; plano = -1; mon.className = 'mon ' + tarefas[i].id; mf.g.split = -1; mf.dirty = true;
    mf.cena = ['tunel', 'dunas', 'palco', 'mar'][i];
    bts.forEach((b, j) => b.setAttribute('aria-pressed', i === j)); $('.tarefa-txt').textContent = tarefas[i].texto; quadroIlha(reduz ? .55 : 0);
  }
  function quadroIlha(p) { // p: 0 a 1 dentro da tarefa atual
    bts[tar].style.setProperty('--t', reduz ? 1 : p.toFixed(4));
    if (tar === 0) { const n = Math.min(cortes.length - 1, Math.floor(p * cortes.length)); if (n !== plano) { plano = n; mf.cena = cortes[n]; mf.dirty = true; if (!reduz) { mon.classList.remove('pulo'); void mon.offsetWidth; mon.classList.add('pulo'); } } }
    if (tar === 1) { const k = Math.min(1, Math.max(0, (p - .12) / .6)), s = 1 - k * k * (3 - 2 * k); mf.g.split = s > .002 ? s : -1; }
    if (tar === 3) { const n = Math.floor(p * 1.25 * pal.length); pal.forEach((w, i) => { w.className = i === n ? 'ja' : i < n ? 'foi' : ''; }); }
  }
  bts.forEach((b, i) => b.addEventListener('click', () => { fixo = true; poeTarefa(i); }));
  const rodaIlha = t => {
    if (!ilhaVe) return;
    let p = (t - ini) / DUR; if (p >= 1) { poeTarefa(fixo ? tar : (tar + 1) % 4, t); p = 0; } // depois de um clique, fica na tarefa escolhida
    quadroIlha(Math.max(0, p)); requestAnimationFrame(rodaIlha);
  };
  poeTarefa(0);
  if (!reduz) new IntersectionObserver(e => { const v = e[0].isIntersecting; if (v && !ilhaVe) { ilhaVe = true; poeTarefa(tar); requestAnimationFrame(rodaIlha); } else if (!v) ilhaVe = false; }, { threshold: .25 }).observe(mon);

  $('.tipos').innerHTML = C.servicos.map((s, i) => `<label><input type="radio" name="tipo" value="${esc(s.nome)}" ${i ? '' : 'checked'}><span>${ICONE(s.icone || 'sparkles')}${esc(s.nome)}</span></label>`).join('');

  const k = C.contato, zap = k.whatsapp.replace(/\D/g, '');
  const fone = zap.replace(/^55(\d\d)(\d{4,5})(\d{4})$/, '($1) $2-$3'), arroba = '@' + k.instagram.replace(/[?#].*$/, '').replace(/\/+$/, '').split('/').pop();
  const canais = [
    zap && ['whatsapp', 'WhatsApp', fone, 'https://wa.me/' + zap, fone], k.instagram && ['instagram', 'Instagram', arroba, k.instagram], k.email && ['mail', 'E-mail', k.email, 'mailto:' + k.email, k.email],
    k.youtube && ['youtube', 'YouTube', 'Ver canal', k.youtube], k.vimeo && ['vimeo', 'Vimeo', 'Ver perfil', k.vimeo], k.linkedin && ['linkedin', 'LinkedIn', 'Ver perfil', k.linkedin]
  ].filter(Boolean);
  $('.canais').innerHTML = canais.map(([ic, r, n, u, cp]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener"><span class="bola">${ICONE(ic)}</span><span><small>${esc(r)}</small><b>${esc(n)}</b></span>${cp ? '' : `<span class="vai">${ICONE('arrow-up-right')}</span>`}</a>${cp ? `<button type="button" class="copia" data-cp="${esc(cp)}" aria-label="Copiar ${esc(r)}">${ICONE('copy')}</button>` : ''}</li>`).join('');
  $('.redes').innerHTML = canais.map(([ic, r, , u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener" aria-label="${esc(r)}">${ICONE(ic)}</a></li>`).join('');
  $$('.copia').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.cp); b.innerHTML = ICONE('check'); setTimeout(() => { b.innerHTML = ICONE('copy'); }, 1600); } catch { /* sem permissão: o número continua visível */ }
  }));
  $('.zap').innerHTML = ICONE(zap ? 'whatsapp' : 'mail'); $('.subir span').innerHTML = ICONE('arrow-up');
  if (!zap && !k.email) console.warn('Preencha whatsapp ou email em js/conteudo.js para receber as mensagens.');
  if (C.foto) { const im = new Image(); im.src = C.foto; im.alt = 'Retrato de Adrian Souza'; $('.foto').append(im); $('.foto').hidden = false; }
  if (C.depoimentos.length) {
    $('.depo').hidden = false;
    $('.falas').innerHTML = C.depoimentos.map(d => `<blockquote data-a>${esc(d.texto)}<cite>${esc(d.nome)}${d.cargo ? ', ' + esc(d.cargo) : ''}</cite></blockquote>`).join('');
  }
  $('.ano').textContent = new Date().getFullYear();

  /* ---------- entradas ao rolar ---------- */
  const vis = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('v'); vis.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('[data-a]').forEach(e => vis.observe(e));

  /* ---------- player ---------- */
  const sala = $('.sala'), tela = $('.tela'); let idx = 0, filme = null, relogio = 0, origem = null;
  function player(url, titulo) {
    const yt = idYT(url), vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/);
    if (yt && (!location.protocol.startsWith('http') || /^[\d.]+$|^\[/.test(location.hostname))) { // o YouTube não toca nesses endereços; no site publicado toca normalmente
      const a = document.createElement('a'); a.className = 'local'; a.href = `https://www.youtube.com/watch?v=${yt}`; a.target = '_blank'; a.rel = 'noopener';
      a.style.backgroundImage = `url(https://i.ytimg.com/vi/${yt}/hqdefault.jpg)`; a.innerHTML = `<span class="btn">${play}Assistir no YouTube</span>`; return a;
    }
    if (yt || vm) {
      const f = document.createElement('iframe'); f.title = titulo; f.allow = 'autoplay; fullscreen; picture-in-picture'; f.referrerPolicy = 'strict-origin-when-cross-origin';
      f.src = yt ? `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0` : `https://player.vimeo.com/video/${vm[1]}?autoplay=1${vm[2] ? '&h=' + vm[2] : ''}`; return f;
    }
    const v = document.createElement('video'); v.src = url; v.controls = v.autoplay = v.playsInline = true; return v;
  }
  function limpa() { if (filme) Film.remove(filme); filme = null; clearInterval(relogio); tela.replaceChildren(); }
  function mostra(i) {
    limpa(); idx = i; const reel = i < 0;
    const t = reel ? { titulo: 'Showreel', tipo: 'Seleção de trabalhos', video: C.showreel, descricao: C.showreel ? '' : 'Prévia ilustrativa. O showreel entra aqui em breve.' } : C.trabalhos[i];
    tela.style.setProperty('--n', razao(t.formato));
    $('#sala-t').textContent = t.titulo; $('.meta').textContent = [t.tipo, t.funcoes].filter(Boolean).join('. ') + (t.exemplo ? ' (exemplo)' : ''); $('.desc').textContent = t.descricao || '';
    $('.sala-nav').style.display = reel || C.trabalhos.length < 2 ? 'none' : '';
    if (t.video) { tela.append(player(t.video, t.titulo)); return; }
    if (t.capa) { const im = new Image(); im.src = t.capa; im.alt = t.titulo; tela.append(im); return; }
    const cv = document.createElement('canvas'); tela.append(cv);
    filme = Film.add(cv, reel ? 'mar' : t.cena, { max: 1280, t0: 14 });
    if (reel && !reduz) { let j = 0; relogio = setInterval(() => { filme.cena = Film.cenas[++j % Film.cenas.length]; }, 2400); }
  }
  function abre(i, el) { origem = el; mostra(i); sala.showModal(); abertura.off = bruto.off = true; }
  sala.addEventListener('close', () => { limpa(); abertura.off = bruto.off = false; origem?.focus({ preventScroll: true }); });
  $('.fechar').onclick = () => sala.close();
  const passa = d => { if (idx >= 0) mostra((idx + d + C.trabalhos.length) % C.trabalhos.length); };
  $$('[data-ir]').forEach(b => b.onclick = () => passa(+b.dataset.ir));
  sala.addEventListener('keydown', e => { if (e.target.closest('video')) return; if (e.key === 'ArrowRight') passa(1); if (e.key === 'ArrowLeft') passa(-1); });
  $('[data-reel]').addEventListener('click', e => abre(-1, e.currentTarget));

  /* ---------- contato ---------- */
  const form = $('form'), aviso = $('.aviso');
  const texto = () => {
    const d = new FormData(form), nome = d.get('nome').trim(), ideia = d.get('ideia').trim();
    return `Oi, Adrian!${nome ? ` Aqui é ${nome}.` : ''}\nPreciso de: ${d.get('tipo')}${ideia ? '\n' + ideia : ''}`;
  };
  function mostraMsg() { $('.previa p').textContent = texto(); }
  form.addEventListener('input', () => { mostraMsg(); $('#b-nome').removeAttribute('aria-invalid'); aviso.textContent = ''; }); mostraMsg();
  form.addEventListener('submit', async e => {
    e.preventDefault(); const d = new FormData(form), nome = d.get('nome').trim(), cx = $('#b-nome');
    cx.setAttribute('aria-invalid', !nome); if (!nome) { aviso.textContent = 'Escreva seu nome para continuar.'; cx.focus(); return; }
    form.classList.remove('bate'); void form.offsetWidth; form.classList.add('bate');
    const msg = texto();
    if (zap) { window.open(`https://wa.me/${zap}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener'); aviso.textContent = 'Mensagem pronta. Continue no WhatsApp.'; }
    else if (k.email) { location.href = `mailto:${k.email}?subject=${encodeURIComponent('Projeto de vídeo: ' + d.get('tipo'))}&body=${encodeURIComponent(msg)}`; aviso.textContent = 'Mensagem pronta no seu aplicativo de e-mail.'; }
    else { try { await navigator.clipboard.writeText(msg); aviso.textContent = 'Mensagem copiada. É só colar na conversa.'; } catch { aviso.textContent = msg; } }
  });
  /* ---------- rodapé: onda de áudio e letreiro que reagem ao mouse ---------- */
  const rod = $('footer'), onda = $('.onda'), cx2 = onda.getContext('2d'), let_ = $('.letreiro');
  let_.innerHTML = [...'Adrian Souza'].map(c => c === ' ' ? '<i>&nbsp;</i>' : `<span>${c}</span>`).join('');
  const letras = $$('span', let_).map(el => ({ el, f: 0 })); let rx = null, ry = 0, cab = .3, forca = 0, rodVe = false;
  rod.addEventListener('pointermove', e => { rx = e.clientX; ry = e.clientY; }); rod.addEventListener('pointerleave', () => { rx = null; });
  const pintaOnda = t => {
    const w = onda.clientWidth, h = onda.clientHeight, dpr = Math.min(devicePixelRatio, 2), W = Math.round(w * dpr), H2 = Math.round(h * dpr);
    if (onda.width !== W || onda.height !== H2) { onda.width = W; onda.height = H2; }
    cx2.setTransform(dpr, 0, 0, dpr, 0, 0); cx2.clearRect(0, 0, w, h);
    const s = t / 1000, r = onda.getBoundingClientRect(), a = rx === null ? (s * .035) % 1 : (rx - r.left) / w;
    cab += (a - cab) * (rx === null ? .04 : .2); forca += ((rx === null ? 0 : 1) - forca) * .08;
    const n = Math.floor(w / 9);
    for (let i = 0; i < n; i++) {
      const x = i * 9 + 2, d = (x / w - cab) * w / 110;
      const base = .1 + .3 * Math.abs(Math.sin(i * .21 + s * .5) * Math.sin(i * .073 - s * .3)) + .12 * Math.abs(Math.sin(i * 1.7));
      const v = Math.min(1, base + Math.exp(-d * d) * (.18 + forca * .5) * (.6 + .4 * Math.sin(s * 7 + i * 1.3))), b = Math.max(4, v * h * .92);
      cx2.fillStyle = x / w < cab ? '#e9f0fb' : '#3f72d6'; cx2.beginPath();
      cx2.roundRect ? cx2.roundRect(x, (h - b) / 2, 4, b, 2) : cx2.rect(x, (h - b) / 2, 4, b); cx2.fill();
    }
  };
  const animaRod = t => {
    if (!rodVe) return;
    pintaOnda(t);
    const caixas = letras.map(l => l.el.getBoundingClientRect());
    letras.forEach((l, i) => {
      const b = caixas[i], d = rx === null ? 9 : Math.hypot(rx - (b.left + b.width / 2), (ry - (b.top + b.height / 2)) * .8) / 190;
      l.f += (Math.exp(-d * d) - l.f) * .14; l.el.style.setProperty('--f', l.f.toFixed(3));
    });
    requestAnimationFrame(animaRod);
  };
  new IntersectionObserver(e => { const v = e[0].isIntersecting; if (reduz) { if (v) pintaOnda(0); return; } if (v && !rodVe) { rodVe = true; requestAnimationFrame(animaRod); } else if (!v) rodVe = false; }).observe(rod);
  move();
})();
