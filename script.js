const VIDEO_YOUTUBE = '';

const VELOCIDADE_AUTOMATICA = 0.5;

document.documentElement.classList.add('js');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const abrir = $('#abrir');
const abreDossie = () => { if (!abrir.checked) { abrir.checked = true; abrir.dispatchEvent(new Event('change')); } };
addEventListener('keydown', e => { if (e.key === 'Enter' && !e.target.closest('button,a,summary')) abreDossie(); });
abrir.addEventListener('change', () => {
  if (!abrir.checked) return;
  abrir.disabled = true;
  setTimeout(() => { scrollTo(0, 0); fios(); movePastas(); }, 520);
});

const raiz = document.documentElement;
function aplicaTema(escuro) {
  raiz.dataset.tema = escuro ? 'escuro' : 'claro';
  $$('.tema').forEach(b => { b.setAttribute('aria-pressed', escuro); b.textContent = escuro ? '☀' : '☾'; b.setAttribute('aria-label', escuro ? 'Ativar modo claro' : 'Ativar modo escuro'); });
}
let temaSalvo = null; try { temaSalvo = localStorage.getItem('tema'); } catch (_) {}
aplicaTema(temaSalvo ? temaSalvo === 'escuro' : matchMedia('(prefers-color-scheme: dark)').matches);
$$('.tema').forEach(b => b.addEventListener('click', () => {
  const escuro = raiz.dataset.tema !== 'escuro'; aplicaTema(escuro);
  try { localStorage.setItem('tema', escuro ? 'escuro' : 'claro'); } catch (_) {}
}));

const menu = $('.menu');
$$('.lista a').forEach(a => a.addEventListener('click', () => menu.removeAttribute('open')));
document.addEventListener('click', e => { if (!menu.contains(e.target)) menu.removeAttribute('open'); });

const idYoutube = u => { const m = (u || '').match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/); return m ? m[1] : (/^[\w-]{11}$/.test(u || '') ? u : ''); };
const vid = idYoutube(VIDEO_YOUTUBE);
if (vid) $('#tela').innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${vid}" title="Vídeo de apresentação" allow="accelerometer;encrypted-media;picture-in-picture" allowfullscreen loading="lazy"></iframe>`;

const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('v'); io.unobserve(e.target); }
}), { threshold: .12 });
$$('.fl,.fr,.fu,.board').forEach(e => io.observe(e));

const pastas = $$('.divs');
function movePastas() {
  const h = innerHeight;
  const medidas = pastas.map(d => d.getBoundingClientRect());
  pastas.forEach((d, n) => {
    const r = medidas[n];
    if (!r.height) return;
    const t = (h - (r.top + r.height / 2)) / h;
    const antes = d._o;
    d._o = Math.max(d._o || 0, Math.min(1, Math.max(0, (t - .12) / .38)));
    if (d._o !== antes) d.style.setProperty('--o', d._o.toFixed(3));
  });
}
let quadroPastas = 0;
addEventListener('scroll', () => { quadroPastas ||= requestAnimationFrame(() => { quadroPastas = 0; movePastas(); }); }, { passive: true }); addEventListener('resize', movePastas); movePastas();

function fios() {
  const m = $('.mural4'); if (!m || !m.offsetWidth) return;
  let s = $('#fiosT');
  if (!s) { s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.id = 'fiosT'; s.setAttribute('aria-hidden', 'true'); m.appendChild(s); }
  const pts = $$('.passo', m).map(a => { const p = $('.pol', a); return [a.offsetLeft + p.offsetLeft + p.offsetWidth / 2, a.offsetTop + p.offsetTop]; });
  let d = '', pin = '';
  pts.forEach((a, i) => {
    pin += `<circle cx="${a[0]}" cy="${a[1]}" r="5.5" fill="currentColor"/>`;
    if (i) { const b = pts[i - 1], sag = Math.min(46, Math.hypot(a[0] - b[0], a[1] - b[1]) / 5);
      d += `<path style="--i:${i}" d="M${b[0]} ${b[1]} Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 + sag} ${a[0]} ${a[1]}" pathLength="1"/>`; }
  });
  s.innerHTML = d + pin;
}
addEventListener('resize', fios);
document.fonts && document.fonts.ready.then(fios);

const lb = document.createElement('div');
lb.className = 'lbjs'; lb.hidden = true;
lb.innerHTML = '<button class="fechar" aria-label="Fechar imagem">✕</button><button class="lbseta e" aria-label="Foto anterior">‹</button><button class="lbseta d" aria-label="Próxima foto">›</button><p class="vazio">Foto ainda não adicionada</p><img alt=""><p class="cont"></p>';
document.body.appendChild(lb);
const lbImg = $('img', lb), lbVazio = $('.vazio', lb), lbCont = $('.cont', lb);
let z = { s: 1, x: 0, y: 0 }, arrasto = null, inicioX = 0, moveu = false, lista = [], ix = 0, galMoveu = false;
const aplicaZoom = () => lbImg.style.transform = `translate(${z.x}px,${z.y}px) scale(${z.s})`;
function mostra(i) {
  ix = (i + lista.length) % lista.length;
  const src = lista[ix], varias = lista.length > 1;
  z = { s: 1, x: 0, y: 0 }; aplicaZoom();
  lbImg.style.display = src ? 'block' : 'none'; lbVazio.style.display = src ? 'none' : 'block';
  if (src) lbImg.src = src;
  lbCont.textContent = varias ? `${ix + 1} / ${lista.length}` : '';
  $$('.lbseta', lb).forEach(b => b.style.display = varias ? 'grid' : 'none');
  lb.hidden = false;
}
const vai = d => mostra(ix + d);
const fechaFoto = () => { lb.hidden = true; };
$('.fechar', lb).onclick = fechaFoto;
$('.lbseta.e', lb).onclick = () => vai(-1);
$('.lbseta.d', lb).onclick = () => vai(1);
lb.addEventListener('click', e => { if (e.target === lb) fechaFoto(); });
lb.addEventListener('wheel', e => { e.preventDefault(); z.s = Math.min(5, Math.max(.5, z.s + (e.deltaY < 0 ? .2 : -.2))); aplicaZoom(); }, { passive: false });

lbImg.addEventListener('pointerdown', e => { arrasto = [e.clientX - z.x, e.clientY - z.y]; inicioX = e.clientX; moveu = false; lbImg.setPointerCapture(e.pointerId); });
lbImg.addEventListener('pointermove', e => {
  if (!arrasto) return;
  if (Math.abs(e.clientX - inicioX) > 4) moveu = true;
  if (z.s > 1) { z.x = e.clientX - arrasto[0]; z.y = e.clientY - arrasto[1]; }
  else z.x = e.clientX - inicioX;
  aplicaZoom();
});
lbImg.addEventListener('pointerup', () => {
  if (!arrasto) return; arrasto = null;
  if (!moveu) { z = z.s > 1 ? { s: 1, x: 0, y: 0 } : { s: 2.5, x: 0, y: 0 }; aplicaZoom(); }
  else if (z.s <= 1) { if (Math.abs(z.x) > 60 && lista.length > 1) vai(z.x < 0 ? 1 : -1); else { z.x = 0; aplicaZoom(); } }
});
lbImg.addEventListener('pointercancel', () => { arrasto = null; z.x = 0; aplicaZoom(); });
document.addEventListener('click', e => {
  const a = e.target.closest('.gal a'); if (!a) return;
  e.preventDefault();
  if (galMoveu) { galMoveu = false; return; }
  const tiles = $$('a', a.closest('.gal'));
  lista = tiles.map(t => { const im = $('img', t); return im && im.complete && im.naturalWidth ? im.src : ''; });
  mostra(tiles.indexOf(a));
});
addEventListener('keydown', e => {
  if (!lb.hidden) {
    if (e.key === 'Escape') fechaFoto(); else if (e.key === 'ArrowRight') vai(1); else if (e.key === 'ArrowLeft') vai(-1);
    return;
  }
  if (e.key === 'Escape' && location.hash.startsWith('#p-')) location.hash = '#c-' + location.hash.slice(3);
});

let galArr = null;
$$('.modal .gal').forEach(g => {
  const w = document.createElement('div'); w.className = 'galwrap';
  g.before(w); w.appendChild(g);
  [['e', '‹', 'Fotos anteriores', -1], ['d', '›', 'Próximas fotos', 1]].forEach(([c, t, r, d]) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'gseta ' + c; b.textContent = t; b.setAttribute('aria-label', r);
    b.onclick = () => g.scrollBy({ left: d * g.clientWidth * .8, behavior: 'smooth' });
    w.appendChild(b);
  });
  const atualiza = () => {
    const max = g.scrollWidth - g.clientWidth;
    w.classList.toggle('rola', max > 2); w.classList.toggle('inicio', g.scrollLeft <= 2); w.classList.toggle('fim', g.scrollLeft >= max - 2);
  };
  g.addEventListener('scroll', atualiza, { passive: true });
  addEventListener('resize', atualiza); addEventListener('hashchange', () => setTimeout(atualiza, 50));
  $$('img', g).forEach(i => i.addEventListener('load', atualiza));
  g.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { galArr = [e.clientX, g.scrollLeft, g]; galMoveu = false; } });
  $$('a', g).forEach(a => a.setAttribute('draggable', 'false'));
  atualiza();
});
addEventListener('pointermove', e => { if (!galArr) return; const dx = e.clientX - galArr[0]; if (Math.abs(dx) > 5) galMoveu = true; galArr[2].scrollLeft = galArr[1] - dx; });
addEventListener('pointerup', () => { galArr = null; });

const trk = $('.trk'), mov = $('.mov');
let pausa = false, pos = 0, visivel = false;
if (trk) new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }).observe(trk);
const auto = () => $('#m-auto').checked;
(function tick() {
  if (visivel && !pausa && auto()) {
    pos += VELOCIDADE_AUTOMATICA;
    if (pos >= trk.scrollWidth - trk.clientWidth - 1) pos = 0;
    trk.scrollLeft = Math.round(pos);
  }
  requestAnimationFrame(tick);
})();
const pausar = v => { pausa = v; if (!v) pos = trk.scrollLeft; };
['pointerenter', 'focusin'].forEach(t => mov.addEventListener(t, () => pausar(true)));
['pointerleave', 'focusout'].forEach(t => mov.addEventListener(t, () => pausar(false)));
$('.seta.e').onclick = () => trk.scrollBy({ left: -260, behavior: 'smooth' });
$('.seta.d').onclick = () => trk.scrollBy({ left: 260, behavior: 'smooth' });
$$('.ctrl label').forEach(l => l.addEventListener('click', () => setTimeout(() => { pos = trk.scrollLeft; if (!auto()) trk.scrollLeft = 0; }, 0)));
let arrastar = null;
trk.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && auto()) { arrastar = [e.clientX, trk.scrollLeft]; trk.style.cursor = 'grabbing'; } });
addEventListener('pointermove', e => { if (arrastar) trk.scrollLeft = arrastar[1] - (e.clientX - arrastar[0]); });
addEventListener('pointerup', () => { if (arrastar) { arrastar = null; trk.style.cursor = ''; pos = trk.scrollLeft; } });

(function pilhaA5() {
  const sec = $('#projetos'), paper = sec && $('.paper', sec);
  if (!paper || !$('.card', paper)) return;
  const el = (tag, classe, texto) => { const n = document.createElement(tag); n.className = classe; if (texto) n.textContent = texto; return n; };

  const abas = el('div', 'abas'), sobre = el('p', 'intro sobre'), pilha = el('div', 'pilha'), nav = el('div', 'pnav');
  pilha.tabIndex = 0;
  pilha.setAttribute('aria-label', 'Experiências e projetos: use as setas para trocar de folha');
  const janelas = el('div', 'paper janelas'), folhas = [], grupos = [];

  $$('.grp', paper).forEach(g => {
    const h3 = $('h3', g), nome = h3.firstChild.textContent.trim();
    const intro = $('.intro', g);
    grupos.push({ nome, texto: intro ? intro.textContent : '', inicio: folhas.length });
    $$('.card', g).forEach(card => {
      card.classList.remove('fu', 'v');
      const txt = $('div.txt', card), modal = document.getElementById(card.hash.slice(1));
      const titulo = modal && $$('.db h4', modal).find(h => h.textContent.startsWith('Desafio'));
      if (titulo && titulo.nextElementSibling) txt.appendChild(el('p', 'desafio', titulo.nextElementSibling.textContent));
      txt.appendChild(el('span', 'abre', 'Abrir experiência'));
      card.setAttribute('draggable', 'false');
      const f = el('article', 'a5'), topo = el('div', 'a5-topo');
      topo.append(el('span', '', nome), el('span', 'num'));
      f.append(topo, card);
      folhas.push({ f, id: card.id.slice(2), g: grupos.length - 1 });
      pilha.appendChild(f);
    });
    $$('.modal, .lightbox', g).forEach(m => janelas.appendChild(m));
    g.remove();
  });

  const folha = (nome, id, ...conteudo) => {
    const f = el('article', 'a5'), topo = el('div', 'a5-topo');
    topo.append(el('span', '', nome), el('span', 'num'));
    f.append(topo, ...conteudo); return { f, id, g: -1 };
  };
  const skills = $('.skills', paper);
  if (skills) folhas.unshift(folha('Síntese', 'skills', skills));

  const rosto = el('div', 'rosto');
  rosto.append(el('h3', '', 'Arquivo de Evidências'), el('p', 'caso', 'Caso nº 027 / 2027'), el('p', '', 'Aqui reúno o que venho aprendendo e construindo no estágio, no negócio da família e na graduação. Escolha por onde começar.'));
  folhas.unshift(folha('Apresentação', 'rosto', rosto));
  const n = folhas.length;
  const link = (texto, i) => { const b = el('button', '', texto); b.type = 'button'; b.append(el('em', '', String(i + 1))); b.onclick = () => { vaiPara(i); pilha.focus({ preventScroll: true }); }; return b; };
  folhas.forEach((x, i) => {
    if (x.id === 'skills') rosto.append(link('Competências em movimento', i));
    else if (x.g >= 0) {
      if (!folhas[i - 1] || folhas[i - 1].g !== x.g) rosto.append(el('h4', '', grupos[x.g].nome));
      rosto.append(link($('.card h4', x.f).textContent, i));
    }
    const num = $('.num', x.f);
    num.textContent = `${i + 1} de ${n}`;
    if (i) { const v = el('button', 'indice', 'Índice'); v.type = 'button'; v.onclick = () => { vaiPara(0); pilha.focus({ preventScroll: true }); }; num.prepend(v); }
    pilha.appendChild(x.f);
  });

  let atual = 0;
  function vaiPara(i) {
    atual = (i + n) % n;
    folhas.forEach((x, k) => {
      const d = (k - atual + n) % n;
      x.f.dataset.pos = d < 3 ? d : (d === n - 1 ? 'saiu' : 'fundo');
      x.f.inert = d !== 0;
    });
  }
  [['‹', 'Folha anterior', -1], ['›', 'Próxima folha', 1]].forEach(([t, rotulo, d]) => {
    const b = el('button', d < 0 ? 'ant' : 'prox', t); b.type = 'button'; b.setAttribute('aria-label', rotulo);
    b.onclick = () => vaiPara(atual + d); nav.appendChild(b);
  });
  const palco = el('div', 'palco'); palco.append(pilha, nav);

  let x0 = null, arrastou = false;
  pilha.addEventListener('pointerdown', e => { x0 = e.clientX; arrastou = false; });
  addEventListener('pointerup', e => {
    if (x0 === null) return;
    const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 45) { arrastou = true; vaiPara(atual + (dx < 0 ? 1 : -1)); }
  });
  addEventListener('pointercancel', () => { x0 = null; });
  pilha.addEventListener('click', e => { if (arrastou) { e.preventDefault(); arrastou = false; } }, true);
  pilha.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') vaiPara(atual + 1); else if (e.key === 'ArrowLeft') vaiPara(atual - 1); else return;
    e.preventDefault(); pilha.focus();
  });

  const peloEndereco = () => {
    const i = folhas.findIndex(x => location.hash === '#c-' + x.id || location.hash === '#p-' + x.id);
    if (i >= 0) vaiPara(i);
  };
  addEventListener('hashchange', peloEndereco);

  paper.append(palco);
  paper.classList.replace('paper', 'solto');
  sec.appendChild(janelas);
  vaiPara(0); peloEndereco();
})();

(function rolagem() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const receitas = [
    ['main h2',        -90,   0,  0, 1],
    ['#inicio .polaroide',         160,  60,  14, .9],
    ['#relato .tela',                0,  90,  0, .78],
    ['.board .passo:nth-of-type(odd)',  -130, 70, -9, .92],
    ['.board .passo:nth-of-type(even)',  130, 70,  9, .92],
    ['#projetos .palco',             0, 160,  7, .86],
    ['#movimentacoes .mov',        220,   0,  0, .94],
    ['#contato .paper, #contato [class*=cart]', 0, 120, -6, .9]
  ];
  const itens = [];
  receitas.forEach(([sel, x, y, r, s]) => document.querySelectorAll(sel).forEach(el => itens.push({ el, x, y, r, s })));
  const topo = el => { let t = 0; for (; el; el = el.offsetParent) t += el.offsetTop; return t; };
  let pendente = false;
  function move() {
    pendente = false;
    const h = innerHeight, fim = scrollY + h >= document.documentElement.scrollHeight - 4;
    const curso = innerWidth < 600 ? .45 : 1;
    itens.forEach(i => {
      if (!i.el.offsetParent) return;
      const bruto = fim ? 1 : Math.min(1, Math.max(0, (scrollY + h - topo(i.el)) / (h * .55)));
      if (bruto === i.ultimo) return;
      i.ultimo = bruto;
      const falta = Math.pow(1 - bruto, 3);
      i.el.style.translate = `${i.x * curso * falta}px ${i.y * curso * falta}px`;
      i.el.style.rotate = `${i.r * falta}deg`;
      i.el.style.scale = String(1 - (1 - i.s) * falta);
    });
  }
  const pede = () => { if (!pendente) { pendente = true; requestAnimationFrame(move); } };
  addEventListener('scroll', pede, { passive: true });
  addEventListener('resize', () => { itens.forEach(i => { i.ultimo = null; }); pede(); });
  document.getElementById('abrir').addEventListener('change', () => setTimeout(move, 560));
  move();
})();
