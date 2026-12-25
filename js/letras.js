/* Letras elásticas: cada linha ocupa sempre a largura toda, e as letras trocam espaço entre si.
   Desenhadas a partir dos contornos da fonte em um canvas, sem mexer no layout da página. */
(function () {
'use strict';
var G = window.GLIFOS, CAP = 686;
function Letras(canvas, linhas, op) {
  this.c = canvas; this.x = canvas.getContext('2d'); this.op = op || {}; this.t = Math.random() * 9;
  this.linhas = linhas.map(function (s) {
    return s.split('').map(function (ch) { var g = G[ch]; return { ch: ch, g: g, u: .5, v: 0, a: 0, esp: ch === ' ' }; });
  });
  this.dedo = null; this.entra = 0; this.sai = 0; this.toque = 0;
}
var VAO = 26, ESP = 150; // espaço entre letras e entre palavras, em unidades da fonte
function larg(l, u) { return l.esp ? ESP : (l.g[1] - l.g[0]) * (1 - u) + (l.g[3] - l.g[2]) * u; }
Letras.prototype = {
  // devolve a altura que o bloco precisa para essa largura
  mede: function (w, max, dpr) {
    var o = this, y = 0, vao = Math.max(6, w * (o.op.entre || .016));
    o.w = w; o.dpr = dpr; o.m = o.linhas.map(function (L) {
      var a = 0, b = 0; L.forEach(function (l) { a += larg(l, 0); b += larg(l, 1); }); var f = VAO * (L.length - 1);
      var meio = a + (b - a) * (o.op.meio || .42) + f, s = w / meio, h = Math.min(CAP * s, max); s = h / CAP;
      // linha muito curta para a largura: estica só o que faltar
      var pode = (b + f) * s, kx = Math.max(1, w / (a + (b - a) * .9 + f) / s); if (pode > w) kx = Math.min(kx, 1.0);
      var tem = function (cs) { return L.some(function (l) { return cs.indexOf(l.ch) >= 0; }); }, ac = tem('ÁÀÂÃÉÊÍÓÔÕÚÜÑ') ? h * .29 : 0, ce = tem('Ç') ? h * .31 : 0;
      y += ac; var r = { y: y, h: h, s: s, kx: Math.max(1, kx), f: f, ac: ac, ce: ce }; y += h + ce + vao; return r;
    });
    o.h = Math.ceil(y - vao); o.pad = Math.ceil(o.m[0].h * .04) + 2;
    o.c.width = Math.round(w * dpr); o.c.height = Math.round((o.h + o.pad * 2) * dpr);
    o.c.style.width = w + 'px'; o.c.style.height = (o.h + o.pad * 2) + 'px'; o.c.style.margin = -o.pad + 'px 0';
    o.assenta(); return o.h;
  },
  assenta: function () { this.passo(0, true); this.linhas.forEach(function (L) { L.forEach(function (l) { l.u = l.a; l.v = 0; }); }); },
  // x, y dentro do bloco; null quando o dedo sai
  aponta: function (x, y) { this.dedo = x === null ? null : [x, y - 0]; },
  passo: function (dt, ja) {
    var o = this; o.t += dt; o.toque += ((o.dedo ? 1 : 0) - o.toque) * (1 - Math.exp(-dt * 5));
    if (o.dedo) o.ult = o.dedo;
    o.linhas.forEach(function (L, i) {
      var m = o.m[i], alvo = o.w / (m.s * m.kx) - m.f, ds = [], x = 0, k = o.toque, d = o.ult, perto = 0;
      if (d) { var dy = d[1] < m.y ? m.y - d[1] : d[1] > m.y + m.h ? d[1] - m.y - m.h : 0; perto = k * Math.exp(-Math.pow(dy / (m.h * .55), 2)); }
      L.forEach(function (l, j) {
        var c = (x + larg(l, l.u) / 2) * m.s * m.kx, on = Math.sin(o.t * 1.15 - j * .95 + i * 2.1) * (o.op.onda === undefined ? .42 : o.op.onda) * (ja === true && !dt ? .8 : 1);
        x += larg(l, l.u) + VAO;
        var p = d ? 1.5 * Math.exp(-Math.pow((c - d[0]) / (m.h * .62), 2)) : 0;
        ds.push(on * (1 - perto) + p * perto);
      });
      // acha a base que faz a linha fechar na largura
      var lo = -2.2, hi = 2.2, b = 0, q, soma, n;
      for (n = 0; n < 16; n++) { b = (lo + hi) / 2; soma = 0; for (q = 0; q < L.length; q++) soma += larg(L[q], Math.max(0, Math.min(1, b + ds[q]))); if (soma > alvo) hi = b; else lo = b; }
      for (q = 0; q < L.length; q++) {
        var l = L[q]; l.a = Math.max(0, Math.min(1, b + ds[q]));
        l.v += (l.a - l.u) * 150 * dt; l.v *= Math.exp(-dt * 15); l.u += l.v * dt;
      }
    });
  },
  desenha: function (cor) {
    var o = this, x = o.x, D = o.dpr, n = 0, tot = 0; o.linhas.forEach(function (L) { tot += L.length; });
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, o.c.width, o.c.height); x.fillStyle = cor;
    o.linhas.forEach(function (L, i) {
      var m = o.m[i], soma = 0; L.forEach(function (l) { soma += larg(l, l.u); });
      var kx = o.w / ((soma + m.f) * m.s), px = 0, lado = (i % 2 ? 1 : -1) * o.sai * o.w * .55; // fecha exato na borda
      if (kx > 1.6) kx = m.kx;
      x.save(); x.beginPath(); x.rect(0, (o.pad + m.y - m.ac - m.h * .03) * D, o.w * D, (m.h * 1.06 + m.ac + m.ce) * D); x.clip(); x.beginPath();
      L.forEach(function (l) {
        var k = Math.max(0, Math.min(1, (o.entra * (1 + tot * .055) - n * .055))); n++; k = 1 - Math.pow(1 - k, 4);
        if (!l.esp) {
          var g = l.g, u = l.u, sx = m.s * kx * D, sy = m.s * D, x0 = (px * m.s * kx + lado) * D - (g[0] + (g[2] - g[0]) * u) * sx, y0 = (o.pad + m.y + m.h + (1 - k) * (m.h * 1.1 + m.ac + m.ce)) * D, C = g[4];
          for (var q = 0; q < C.length; q++) {
            var c = C[q];
            if (c[0] === 2) x.quadraticCurveTo(x0 + (c[1] + (c[2] - c[1]) * u) * sx, y0 - (c[3] + (c[4] - c[3]) * u) * sy, x0 + (c[5] + (c[6] - c[5]) * u) * sx, y0 - (c[7] + (c[8] - c[7]) * u) * sy);
            else if (c[0] === 1) x.lineTo(x0 + (c[1] + (c[2] - c[1]) * u) * sx, y0 - (c[3] + (c[4] - c[3]) * u) * sy);
            else if (c[0] === 0) x.moveTo(x0 + (c[1] + (c[2] - c[1]) * u) * sx, y0 - (c[3] + (c[4] - c[3]) * u) * sy);
            else x.closePath();
          }
        }
        px += larg(l, l.u) + VAO;
      });
      x.fill(); x.restore();
    });
  }
};
window.Letras = Letras;
})();
