/* Liga as letras, as entradas, as páginas dos projetos e a cortina das trocas. */
(function () {
'use strict';
var R = document.documentElement, $ = function (s, e) { return [].slice.call((e || document).querySelectorAll(s)); }, id = function (i) { return document.getElementById(i); };
function guarda(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
var pedeCalma = matchMedia('(prefers-reduced-motion: reduce)').matches, esc = guarda('animar'), calmo = esc ? esc === 'nao' : pedeCalma;
R.classList.toggle('calmo', calmo);
var toque = matchMedia('(pointer: coarse)').matches, dpr = Math.min(window.devicePixelRatio || 1, 2), W = 0, H = 0;

// ---------- títulos: as palavras sobem uma a uma ----------
function parte(el) {
  var p = el.textContent.trim().split(/\s+/); el.setAttribute('aria-label', p.join(' ')); el.textContent = '';
  p.forEach(function (w, i) { var a = document.createElement('span'), b = document.createElement('span'); a.className = 'pl'; a.setAttribute('aria-hidden', 'true'); b.style.setProperty('--n', i); b.textContent = w; a.appendChild(b); el.appendChild(a); if (i < p.length - 1) el.appendChild(document.createTextNode(' ')); });
}
$('[data-t]').forEach(parte);
var ver = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && !R.classList.contains('abrindo')) { e.target.classList.add('v'); ver.unobserve(e.target); } }); }, { threshold: .18, rootMargin: '0px 0px -6% 0px' });
var perto = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('vivo', e.isIntersecting && !calmo); }); }, { rootMargin: '40px' });
function observa() { $('[data-t]:not(.v),.obra:not(.v),.outros li:not(.v),.servicos li:not(.v)').forEach(function (e) { ver.unobserve(e); ver.observe(e); }); $('.d').forEach(function (e) { perto.unobserve(e); perto.observe(e); }); }

// ---------- letras elásticas ----------
var blocos = [];
function bloco(el, linhas, op) {
  var b = { el: el, linhas: linhas, op: op || {}, vis: false, nasce: op && op.nasce || 0, k: '' };
  b.io = new IntersectionObserver(function (es) { b.vis = es[es.length - 1].isIntersecting; acorda(); }, { rootMargin: '30px' }); b.io.observe(el);
  function p(x, y) { if (!b.l) return; if (x === null) { b.l.aponta(null); return; } var r = el.getBoundingClientRect(); b.l.aponta(x - r.left, y - r.top); acorda(); }
  var zona = op && op.zona || el;
  zona.addEventListener('mousemove', function (e) { if (!toque) p(e.clientX, e.clientY); });
  zona.addEventListener('mouseleave', function () { p(null); });
  zona.addEventListener('touchstart', function (e) { p(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  zona.addEventListener('touchmove', function (e) { p(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  ['touchend', 'touchcancel'].forEach(function (n) { zona.addEventListener(n, function () { p(null); }); });
  blocos.push(b); medeBloco(b); return b;
}
function medeBloco(b) {
  var w = Math.floor(b.el.clientWidth); if (!w) return;
  var L = typeof b.linhas === 'function' ? b.linhas(w) : b.linhas, k = L.join('|'), ent = b.l ? b.l.entra : 0;
  if (!b.l || b.k !== k) { b.l = new Letras(b.el.querySelector('canvas'), L, { meio: typeof b.op.meio === 'function' ? b.op.meio(w) : b.op.meio, onda: b.op.onda, entre: b.op.entre }); b.k = k; b.l.entra = ent; }
  b.l.op.meio = typeof b.op.meio === 'function' ? b.op.meio(w) : b.op.meio;
  b.l.mede(w, b.op.max ? b.op.max(w) : 900, dpr); b.cor = getComputedStyle(b.el).color;
  b.l.desenha(b.cor);
}
var nome = bloco(id('l-nome'), function (w) { return w < 860 ? ['IGOR', 'DUTRA'] : ['IGOR DUTRA']; }, { meio: function (w) { return w < 860 ? .4 : .16; }, onda: .5, zona: id('inicio') });
bloco(id('l-tec'), function (w) { return w < 700 ? ['TYPESCRIPT', 'REACT NEXT.JS', 'TANSTACK', 'TAILWIND CSS', 'POSTGRESQL', 'SUPABASE', 'RUST PYTHON'] : ['TYPESCRIPT REACT', 'NEXT.JS TANSTACK', 'TAILWIND CSS SUPABASE', 'POSTGRESQL RUST PYTHON']; }, { meio: .4, onda: .5, entre: .02 });
bloco(id('l-fim'), function (w) { return w < 700 ? ['TEM UM', 'PROJETO', 'EM MENTE?'] : ['TEM UM PROJETO', 'EM MENTE?']; }, { meio: .36, onda: .5, zona: id('contato'), max: function () { return innerHeight * .34; } });

// ---------- medidas e movimento com a rolagem ----------
var corre = [], hTopo = 0;
function y() { return window.pageYOffset; }
function mede() {
  W = R.clientWidth; H = innerHeight; blocos.forEach(medeBloco); marcaCorre(); pinta(true);
}
function marcaCorre() {
  corre = $(caso.hidden ? '#pagina [data-p],#pagina .tela img,#pagina .cel img' : '#caso [data-p]').map(function (e) { var q = e.parentNode.getBoundingClientRect(); return { e: e, t: q.top + y(), h: q.height, alt: e.offsetHeight, k: e.getAttribute('data-p') || (e.parentNode.className === 'cel' ? 'c' : 't') }; });
  corre = corre.filter(function (c) { return c.k !== 't'; });
}
function pinta() {
  var s = y();
  for (var i = 0; i < corre.length; i++) {
    var c = corre[i]; if (c.t > s + H + 200 || c.t + c.h < s - 200) continue;
    var f = (s + H - c.t) / (H + c.h); f = Math.max(0, Math.min(1, f));
    if (calmo) f = c.k === 'longa' ? 0 : .5;
    var v = c.k === 'longa' ? -Math.max(0, c.alt - c.h) * suave((f - .22) / .7) : c.k === 'c' ? 0 : (.5 - f) * parseFloat(c.k);
    c.e.style.transform = 'translate3d(0,' + v.toFixed(1) + 'px,0)';
  }
  if (nome.l) nome.l.sai = calmo ? 0 : suave((s - H * .12) / (H * .9));
}
function suave(k) { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }

// topo: some ao descer, volta ao subir
var topo = id('topo'), ult = 0;
function cabeca() { var s = y(); if (Math.abs(s - ult) > 6) { topo.classList.toggle('some', s > ult && s > 120); ult = s; } topo.classList.toggle('cheio', s > H * .4 || !caso.hidden); }

// ---------- quadro ----------
var ped = 0, antes = 0, quietos = 0, comeco = 0, rolou = true, medir = location.hash === '#medir', med = id('medidor'), tempos = []; med.hidden = !medir;
function quadro(t) {
  ped = 0; var bruto = t - antes, dt = Math.min(.034, bruto / 1000 || .016), vivo = false; antes = t;
  if (rolou) { rolou = false; pinta(); vivo = true; }
  for (var i = 0; i < blocos.length; i++) {
    var b = blocos[i]; if (!b.vis || !b.l || !b.el.offsetParent && b.el.offsetWidth === 0) continue;
    if (calmo) { if (b.l.entra !== 1 || b.sujo) { b.l.entra = 1; b.l.desenha(b.cor); b.sujo = false; } continue; }
    if (!R.classList.contains('abrindo') && cort.className !== 'fecha') b.l.entra = Math.min(1, b.l.entra + dt / 1.15);
    b.l.passo(dt); b.l.desenha(b.cor); vivo = true;
  }
  if (vivo && bruto < 200) ritmo(bruto);
  if (vivo) { quietos = 0; acorda(); } else if (++quietos < 3) acorda(); else antes = 0;
}
function acorda() { if (!ped && !document.hidden) { if (!antes) antes = performance.now() - 16; ped = requestAnimationFrame(quadro); } }
// se o aparelho não acompanha, as letras perdem nitidez antes de perder fluidez
function ritmo(ms) {
  tempos.push(ms); if (tempos.length < 60) return; var o = tempos.slice().sort(function (a, b) { return a - b; }), m = o[30]; tempos = [];
  if (m > 21 && m < 30 && dpr > 1) { dpr = 1; blocos.forEach(medeBloco); }
  if (medir) med.textContent = Math.round(1000 / m) + ' quadros por segundo';
}

// ---------- página de cada projeto ----------
var caso = id('caso'), pagina = id('pagina'), cort = id('cortina'), aberto = null, guardaY = 0, bc = [], ocupado = false, voltaFoco = null;
function acha(h) { return PROJETOS.filter(function (p) { return '#' + p.id === h; })[0] || null; }
function monta(p) {
  var n = PROJETOS[(PROJETOS.indexOf(p) + 1) % PROJETOS.length];
  solta();
  caso.style.cssText = '--c:' + p.cor + ';--x:' + p.tinta + ';--b:' + p.bt + ';--bt:' + p.btt + ';--n:' + n.cor + ';--nx:' + n.tinta;
  caso.innerHTML = '<div class="c-topo"><h1 class="letras" tabindex="-1"><span class="leitor">' + p.nome + '</span><canvas aria-hidden="true"></canvas></h1></div>' +
    '<div class="c-txt"><p data-t>' + p.texto + '</p><ul>' + p.itens.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ul><a class="bt ir" href="' + p.url + '" target="_blank" rel="noopener"><span>' + p.rot + '</span></a></div>' +
    (p.fotos === false ? '' : '<div class="longa"><img data-p="longa" src="' + (p.dir || 'fotos/') + p.id + '-tudo.webp' + (p.v || '') + '" width="1000" height="' + p.alt + '" alt="Página inteira da ' + p.nome + ', que rola junto com a tela"></div>' +
    '<div class="duo"><img data-p="220" src="' + (p.dir || 'fotos/') + p.id + '-cel.webp' + (p.v || '') + '" width="560" height="1127" alt="' + p.nome + ' no celular"></div>') +
    '<a class="prox" href="#' + n.id + '"><small>Próximo projeto</small><span class="letras" role="img" aria-label="' + n.nome + '" style="display:block"><canvas></canvas></span></a>' +
    '<a class="bt volta" href="#projetos"><span>Voltar</span></a>';
  parte(caso.querySelector('[data-t]'));
}
function solta() { bc.forEach(function (b) { b.io.disconnect(); blocos.splice(blocos.indexOf(b), 1); }); bc = []; }
function ligaCaso(p) {
  var n = PROJETOS[(PROJETOS.indexOf(p) + 1) % PROJETOS.length], h = innerHeight, op = function (z) { return { meio: .3, onda: .5, zona: z, max: function () { return h * .42; } }; };
  bc = [bloco(caso.querySelector('.c-topo .letras'), p.linhas, op(caso.querySelector('.c-topo'))), bloco(caso.querySelector('.prox .letras'), n.linhas, op(caso.querySelector('.prox')))];
}
function mostra(p, alvo) { // troca o conteúdo, por baixo da cortina
  if (p) { if (!aberto) guardaY = y(); monta(p); pagina.hidden = true; caso.hidden = false; window.scrollTo(0, 0); ligaCaso(p); caso.querySelector('h1').focus({ preventScroll: true }); }
  else { solta(); caso.hidden = true; caso.innerHTML = ''; pagina.hidden = false; }
  var era = aberto; aberto = p; document.title = p ? (p.cru || p.nome) + ', Igor Dutra' : 'Igor Dutra | Sites, sistemas e automações com IA';
  topo.style.setProperty('background', p ? p.cor : ''); topo.style.color = p ? p.tinta : ''; topo.classList.remove('some'); ult = 0;
  mede(); if (!p) { var o = era && $('.obra[href="#' + era.id + '"]')[0]; if (alvo && alvo !== 'projetos') { var a = id(alvo); if (a) window.scrollTo(0, a.getBoundingClientRect().top + y()); } else { window.scrollTo(0, guardaY); if (o) o.focus({ preventScroll: true }); } }
  ult = y(); rolou = true; observa(); cabeca(); acorda();
}
function troca(p, alvo) {
  if (ocupado) return; if (calmo) { mostra(p, alvo); return; }
  ocupado = true; var cor = p ? p.cor : getComputedStyle(R).getPropertyValue('--o');
  cort.firstElementChild.style.background = cor; cort.lastElementChild.textContent = p ? p.cru || p.nome : ''; cort.lastElementChild.style.color = p ? p.tinta : '';
  cort.className = ''; void cort.offsetWidth; cort.className = 'fecha';
  setTimeout(function () {
    mostra(p, alvo);
    setTimeout(function () { cort.className = 'abre'; setTimeout(function () { cort.className = ''; ocupado = false; rota(); }, 640); }, 240);
  }, 600);
}
function rota() { // o endereço manda: assim o botão de voltar do aparelho funciona
  var h = location.hash, p = acha(h); if (ocupado) return;
  if (p !== aberto && (p || aberto)) troca(p, h.slice(1)); 
}
window.addEventListener('hashchange', rota);
document.addEventListener('click', function (e) {
  var a = e.target.closest ? e.target.closest('a[href^="#"]') : null; if (!a) return; var h = a.getAttribute('href');
  if (acha(h) || aberto) return; // vira troca de página
  var d = id(h.slice(1)); if (!d) return; e.preventDefault();
  if (history.replaceState) try { history.replaceState(null, '', h); } catch (x) {}
  window.scrollTo({ top: h === '#inicio' ? 0 : d.getBoundingClientRect().top + y() - (h === '#contato' ? 0 : 10), behavior: calmo ? 'auto' : 'smooth' });
});

// ---------- dia e noite ----------
var bT = id('tema');
function rotT() { var e = R.getAttribute('data-tema') === 'escuro'; bT.setAttribute('aria-label', e ? 'Amanhecer' : 'Anoitecer'); bT.title = e ? 'Amanhecer' : 'Anoitecer'; }
bT.addEventListener('click', function () {
  var r = bT.getBoundingClientRect(); R.style.setProperty('--x0', r.left + r.width / 2 + 'px'); R.style.setProperty('--y0', r.top + r.height / 2 + 'px');
  function m() { var e = R.getAttribute('data-tema') === 'escuro'; if (e) R.removeAttribute('data-tema'); else R.setAttribute('data-tema', 'escuro'); guarda('tema', e ? 'claro' : 'escuro'); rotT(); blocos.forEach(function (b) { b.cor = getComputedStyle(b.el).color; b.sujo = true; if (b.l) b.l.desenha(b.cor); }); acorda(); }
  if (document.startViewTransition && !calmo) document.startViewTransition(m); else m();
});
rotT();

// ---------- pausar ----------
var bM = $('.mov');
function rotM() { bM.forEach(function (b) { b.textContent = calmo ? 'Ligar animações' : 'Pausar animações'; }); bM[0].hidden = !(pedeCalma && calmo); }
bM.forEach(function (b) { b.addEventListener('click', function () { calmo = !calmo; guarda('animar', calmo ? 'nao' : 'sim'); R.classList.toggle('calmo', calmo); rotM(); if (!calmo && y() < H) nome.l.entra = 0; blocos.forEach(function (x) { x.sujo = true; }); observa(); rolou = true; acorda(); }); });
rotM();

// ---------- lista única de projetos ----------
// A mesma lista monta esta página e o perfil do GitHub. O que está no index.html é a cópia de segurança:
// se a lista não chegar ou vier com defeito, a página fica como está.
var LISTA = 'https://raw.githubusercontent.com/igordutradev/igordutradev/main/projetos/', daqui = {};
$('.obra').forEach(function (a) { daqui[a.getAttribute('href').slice(1)] = 1; });
function limpo(t, max) { return typeof t === 'string' ? t.slice(0, max || 900).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }) : ''; }
function confere(p) {
  var cor = /^#[0-9a-f]{6}$/i;
  if (!p || !/^[a-z0-9-]{1,48}$/.test(p.id) || !p.nome || !/^https?:\/\/[^\s"'<>]+$/.test(p.url) || ![p.cor, p.tinta, p.bt, p.btt].every(function (c) { return cor.test(c); })) return null;
  var L = (p.linhas || []).filter(function (l) { return typeof l === 'string' && l && l.split('').every(function (c) { return c === ' ' || GLIFOS[c]; }); });
  if (!L.length) return null;
  return { id: p.id, nome: limpo(p.nome, 80), cru: String(p.nome).slice(0, 80), linhas: L, cor: p.cor, tinta: p.tinta, bt: p.bt, btt: p.btt, alt: p.alt > 0 ? Math.round(p.alt) : 1600, legenda: limpo(p.legenda, 160), texto: limpo(p.texto), itens: (p.itens || []).slice(0, 6).map(function (i) { return limpo(i, 200); }), url: limpo(p.url, 400), rot: limpo(p.rot, 80) || 'Abrir o site', fotos: p.fotos !== false, v: typeof p.versao === 'string' && /^[a-z0-9]{1,16}$/.test(p.versao) ? '?v=' + p.versao : '', dir: daqui[p.id] && !p.versao ? 'fotos/' : LISTA + 'img/' };
}
function cartao(p) {
  var a = document.createElement('a'), f = p.dir + p.id; a.className = 'obra'; a.href = '#' + p.id; a.style.setProperty('--c', p.cor); a.style.setProperty('--x', p.tinta);
  a.innerHTML = '<div class="quadro' + (p.fotos ? '' : ' so') + '"><i></i><b aria-hidden="true">' + p.nome + '</b><div class="tela"><img src="' + f + '.webp' + p.v + '" width="1400" height="868" alt="Site ' + p.nome + ' no computador"></div><div class="cel"><img src="' + f + '-cel.webp' + p.v + '" width="560" height="1127" alt="Site ' + p.nome + ' no celular"></div></div><h3>' + p.nome + '</h3>' + (p.legenda ? '<p>' + p.legenda + '</p>' : '');
  $('img', a).forEach(function (i) { if (!p.fotos) i.parentNode.parentNode.removeChild(i.parentNode); else i.addEventListener('error', function () { p.fotos = false; a.firstElementChild.className = 'quadro so'; }); });
  return a;
}
function aplica(d) {
  var novos = (d && d.projetos || []).map(confere); if (!novos.length || novos.some(function (p) { return !p; })) return;
  var g = $('.grade')[0], ul = $('.outros ul')[0], outros = (d.outros || []).filter(function (o) { return o && o.nome; });
  novos.forEach(function (p) { var e = $('.obra', g).filter(function (a) { return a.getAttribute('href') === '#' + p.id; })[0]; if (e && p.v) { g.removeChild(e); e = null; } g.appendChild(e || cartao(p)); });
  $('.obra', g).forEach(function (a) { if (!novos.some(function (p) { return '#' + p.id === a.getAttribute('href'); })) g.removeChild(a); });
  var li = outros.map(function (o) { return '<li><h3>' + limpo(o.nome, 80) + '</h3><p>' + limpo(o.texto, 300) + '</p></li>'; }).join('');
  if ($('li', ul).map(function (l) { return l.textContent; }).join('|') !== outros.map(function (o) { return o.nome + (o.texto || ''); }).join('|')) ul.innerHTML = li;
  ul.parentNode.hidden = !outros.length;
  if (aberto) aberto = novos.filter(function (p) { return p.id === aberto.id; })[0] || aberto;
  window.PROJETOS = novos; mede(); observa(); rolou = true; acorda(); rota();
}
if (window.fetch) fetch(LISTA + 'lista.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(aplica).catch(function () {});

// ---------- começo ----------
var secs = $('#topo nav a');
var onde = new IntersectionObserver(function (es) { es.forEach(function (e) { var a = secs.filter(function (l) { return l.hash === '#' + e.target.id; })[0]; if (a) { if (e.isIntersecting) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); } }); }, { rootMargin: '-45% 0px -50% 0px' });
['projetos', 'servicos', 'contato'].forEach(function (i) { onde.observe(id(i)); });
window.addEventListener('scroll', function () { rolou = true; cabeca(); acorda(); }, { passive: true });
var esp; window.addEventListener('resize', function () { if (R.clientWidth === W && Math.abs(innerHeight - H) < 130) return; clearTimeout(esp); esp = setTimeout(function () { mede(); acorda(); }, 120); });
document.addEventListener('visibilitychange', function () { if (!document.hidden) { antes = 0; tempos = []; acorda(); } });
var p0 = acha(location.hash);
function abre() {
  if (!R.classList.contains('abrindo') && comeco) return; comeco = 1;
  if (p0) mostra(p0); mede();
  if (calmo) { R.classList.remove('abrindo'); observa(); acorda(); return; }
  cort.className = 'fecha'; void cort.offsetWidth; cort.className = 'abre'; R.classList.remove('abrindo'); observa(); acorda(); setTimeout(function () { cort.className = ''; }, 650);
}
mede();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setTimeout(abre, 120); }); 
setTimeout(abre, 900);
window.addEventListener('load', function () { mede(); observa(); acorda(); });
})();
