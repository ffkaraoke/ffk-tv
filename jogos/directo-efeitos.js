/* TV DIRECTO · imagem: segue a cara (MediaPipe Face Mesh), deforma-a em caricatura e desenha a máscara por cima.
   Tudo é feito no telemóvel; a TV recebe só a imagem já pronta. */
(function (G) {
  'use strict';
  var PI2 = Math.PI * 2, MAXB = 15, MAXC = 3;
  function lim(v, a, b) { return v < a ? a : v > b ? b : v; }
  /* ---------- caricaturas: cada empurrão é [x, y, raio, aumento, dx, dy]; pontos já em píxeis ---------- */
  var CAR = [
    ['', 'Nenhuma'],
    ['caricatura', 'Caricatura', function (f) { return [e2(f, .34, .34), b(f.n, f.w * .3, .42), b(f.b, f.w * .42, .34), s(f.q, f.h * .5, .1, f.v, f.h * .16)]; }, 1],
    ['cabecao', 'Cabeção', function (f) { return [b(f.c, f.h * 1.15, .5)]; }],
    ['olhoes', 'Olhões', function (f) { return [e2(f, .4, .58)]; }],
    ['bocarra', 'Bocarra', function (f) { return [b(f.b, f.w * .55, .6)]; }],
    ['narigao', 'Narigão', function (f) { return [b(f.n, f.w * .38, .66)]; }],
    ['queixao', 'Queixão', function (f) { return [s(f.q, f.h * .62, .22, f.v, f.h * .3)]; }],
    ['testao', 'Testão', function (f) { return [s(f.o, f.h * .66, .25, f.v, -f.h * .3)]; }],
    ['bochechas', 'Bochechas', function (f) { return [b(mv(f, -.3, .16), f.w * .42, .55), b(mv(f, .3, .16), f.w * .42, .55)]; }],
    ['fininho', 'Fininho', function (f) { return [s(mv(f, -.42, .2), f.h * .55, 0, f.u, f.w * .2), s(mv(f, .42, .2), f.h * .55, 0, f.u, -f.w * .2)]; }],
    ['sorriso', 'Sorrisão', function (f) { return [s(f.k1, f.w * .3, 0, [f.u[0] * -1 - f.v[0], f.u[1] * -1 - f.v[1]], f.w * .1), s(f.k2, f.w * .3, 0, [f.u[0] - f.v[0], f.u[1] - f.v[1]], f.w * .1), b(f.b, f.w * .5, .3)]; }],
    ['minuscula', 'Cara pequena', function (f) { return [b(f.n, f.h * .62, -.75)]; }],
    ['desenho', 'Desenho animado', function () { return []; }, 1]
  ];
  function b(p, r, k) { return [p[0], p[1], r, k, 0, 0]; }
  function s(p, r, k, d, n) { return [p[0], p[1], r, k, d[0] * n, d[1] * n]; }
  function e2(f, r, k) { return [b(f.e, f.w * r, k), b(f.d, f.w * r, k)]; }
  function mv(f, x, y) { return [f.c[0] + f.u[0] * x * f.w + f.v[0] * y * f.h, f.c[1] + f.u[1] * x * f.w + f.v[1] * y * f.h]; }
  function junta(l) { var o = []; l.forEach(function (z) { if (Array.isArray(z[0])) o = o.concat(z); else o.push(z); }); return o; }
  function volta(B, x, y) { for (var i = 0; i < B.length; i++) { var z = B[i], dx = x - z[0], dy = y - z[1], q = 1 - (dx * dx + dy * dy) / (z[2] * z[2]); if (q > 0) { q *= q; x = z[0] + dx * (1 - z[3] * q) - z[4] * q; y = z[1] + dy * (1 - z[3] * q) - z[5] * q; } } return [x, y]; }
  /* onde vai parar um ponto da cara depois de deformada */
  function ida(B, p) { if (!B.length) return p; var q = p.slice(), i, r; for (i = 0; i < 8; i++) { r = volta(B, q[0], q[1]); q[0] += (p[0] - r[0]) * .8; q[1] += (p[1] - r[1]) * .8; } return q; }

  /* ---------- máscaras: desenhadas com a cara a 200 de largura; e, d = olhos, n = nariz, b = boca, ab = boca aberta 0..1 ---------- */
  function el(c, x, y, a, h, cor, g) { c.fillStyle = cor; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, h), g || 0, 0, PI2); c.fill(); }
  function risco(c, ps, w, cor) { c.strokeStyle = cor; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); ps.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.stroke(); }
  function forma(c, ps, cor, bo, lw) { c.beginPath(); c.moveTo(ps[0][0], ps[0][1]); for (var i = 1; i < ps.length; i++) { var p = ps[i]; if (p.length === 2) c.lineTo(p[0], p[1]); else if (p.length === 4) c.quadraticCurveTo(p[0], p[1], p[2], p[3]); else c.bezierCurveTo(p[0], p[1], p[2], p[3], p[4], p[5]); } c.closePath(); if (cor) { c.fillStyle = cor; c.fill(); } if (bo) { c.strokeStyle = bo; c.lineWidth = lw || 5; c.lineJoin = 'round'; c.stroke(); } }
  function olho(c, p, r, ab, cor) { el(c, p[0], p[1], r, r * Math.max(.1, ab), '#fff'); if (ab > .25) { el(c, p[0], p[1] + r * .08, r * .52, r * .52 * Math.min(1, ab * 1.2), cor || '#2b1608'); el(c, p[0] - r * .16, p[1] - r * .16, r * .17, r * .17 * ab, '#fff'); } }
  function boca(c, p, l, ab, cor, dentes) { var h = 6 + ab * 62; el(c, p[0], p[1] + h * .3, l, h, '#3a0a12'); c.save(); c.beginPath(); c.ellipse(p[0], p[1] + h * .3, l, h, 0, 0, PI2); c.clip(); el(c, p[0], p[1] + h * 1.05, l * .75, h * .6, '#e8506a'); if (dentes !== false && ab > .08) { c.fillStyle = '#fff'; c.fillRect(p[0] - l, p[1] - h * .8, l * 2, h * .42); } c.restore(); c.strokeStyle = cor || '#2b1608'; c.lineWidth = 6; c.beginPath(); c.ellipse(p[0], p[1] + h * .3, l, h, 0, 0, PI2); c.stroke(); }
  function grad(c, y0, y1, a, z) { var g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, z); return g; }
  function topo(f) { return f.o[1]; }
  var MAS = [
    ['', 'Nenhuma'],
    ['leao', 'Leão', function (c, f, t) {
      var i, a, y = f.n[1] - 14, x = f.n[0] * .5; for (i = 0; i < 22; i++) { a = i / 22 * PI2; el(c, x + Math.cos(a) * 138, y + Math.sin(a) * 152, 46, 30, i % 2 ? '#8a3d10' : '#a84e14', a + Math.sin(t * 2 + i) * .05); } for (i = 0; i < 20; i++) { a = i / 20 * PI2 + .1; el(c, x + Math.cos(a) * 112, y + Math.sin(a) * 126, 38, 25, i % 2 ? '#c96a1a' : '#d97a20', a); }
      [-1, 1].forEach(function (d) { el(c, x + d * 92, y - 118, 32, 32, '#d98a2b'); el(c, x + d * 92, y - 114, 18, 18, '#7a3a12'); }); el(c, x, y + 4, 114, 128, grad(c, y - 120, y + 130, '#ffc65c', '#e89a32')); el(c, f.b[0], f.b[1] - 4, 66, 50 + f.ab * 30, '#fff1d0'); boca(c, [f.b[0], f.b[1] + 6], 34, f.ab);
      [-1, 1].forEach(function (d) { for (i = 0; i < 3; i++) risco(c, [[f.b[0] + d * 40, f.b[1] - 16 + i * 12], [f.b[0] + d * 112, f.b[1] - 30 + i * 18]], 3, '#fff'); }); forma(c, [[f.n[0] - 30, f.n[1] - 6], [f.n[0], f.n[1] - 20, f.n[0] + 30, f.n[1] - 6], [f.n[0], f.n[1] + 26]], '#4a1c14'); olho(c, f.e, 23, f.pe); olho(c, f.d, 23, f.pd); risco(c, [[f.e[0] - 26, f.e[1] - 34], [f.e[0] + 20, f.e[1] - 28]], 9, '#8a3d10'); risco(c, [[f.d[0] + 26, f.d[1] - 34], [f.d[0] - 20, f.d[1] - 28]], 9, '#8a3d10'); }],
    ['macaco', 'Macaco', function (c, f) {
      var y = f.n[1] - 14, x = f.n[0] * .5; [-1, 1].forEach(function (d) { el(c, x + d * 124, y - 10, 42, 46, '#5a3418'); el(c, x + d * 126, y - 8, 26, 30, '#f0b98a'); }); el(c, x, y - 6, 122, 138, grad(c, y - 140, y + 130, '#7a4a24', '#4f2c13')); forma(c, [[x - 20, y - 138], [x - 40, y - 176, x - 4, y - 158], [x - 4, y - 190, x + 16, y - 158], [x + 44, y - 172, x + 20, y - 136]], '#5a3418');
      el(c, f.e[0], f.e[1] - 2, 44, 50, '#f6cda2'); el(c, f.d[0], f.d[1] - 2, 44, 50, '#f6cda2'); el(c, f.b[0], f.b[1] + 6, 82, 60 + f.ab * 26, '#f6cda2'); el(c, f.n[0] - 10, f.n[1] - 2, 6, 8, '#5a2c14'); el(c, f.n[0] + 10, f.n[1] - 2, 6, 8, '#5a2c14'); boca(c, [f.b[0], f.b[1] + 8], 46, f.ab); olho(c, f.e, 22, f.pe); olho(c, f.d, 22, f.pd); }],
    ['palanca', 'Palanca', function (c, f) {
      var y = f.n[1] - 14, x = f.n[0] * .5; [-1, 1].forEach(function (d) { forma(c, [[x + d * 22, y - 120], [x + d * 40, y - 250, x + d * 150, y - 300, x + d * 178, y - 210], [x + d * 130, y - 262, x + d * 78, y - 220, x + d * 60, y - 108]], '#2a2224', '#0c0809', 5); for (var i = 0; i < 6; i++) risco(c, [[x + d * (32 + i * 11), y - 142 - i * 20], [x + d * (58 + i * 12), y - 138 - i * 19]], 4, '#6b5a50'); forma(c, [[x + d * 84, y - 74], [x + d * 160, y - 128, x + d * 176, y - 70], [x + d * 140, y - 40, x + d * 92, y - 40]], '#3a2620', '#0c0809', 4); });
      forma(c, [[x, y - 142], [x + 104, y - 136, x + 100, y - 20], [x + 96, y + 70, f.b[0] + 58, f.b[1] + 34 + f.ab * 50], [f.b[0], f.b[1] + 74 + f.ab * 60, f.b[0] - 58, f.b[1] + 34 + f.ab * 50], [x - 96, y + 70, x - 100, y - 20], [x - 104, y - 136, x, y - 142]], grad(c, y - 140, y + 140, '#2f2628', '#141011')); forma(c, [[x, y - 118], [f.n[0] + 20, f.n[1] - 60], [f.n[0], f.n[1] - 26], [f.n[0] - 20, f.n[1] - 60]], '#fff');
      [[f.e, -1], [f.d, 1]].forEach(function (z) { risco(c, [[z[0][0] + z[1] * 30, z[0][1] - 44], [z[0][0] + z[1] * 34, z[0][1] + 20], [f.b[0] + z[1] * 50, f.b[1] - 24]], 14, '#fff'); }); el(c, f.b[0], f.b[1] + 4, 56, 44 + f.ab * 36, '#f3ece6'); el(c, f.n[0] - 16, f.n[1] + 8, 9, 7, '#141011'); el(c, f.n[0] + 16, f.n[1] + 8, 9, 7, '#141011'); boca(c, [f.b[0], f.b[1] + 10], 30, f.ab); olho(c, f.e, 21, f.pe, '#c9861a'); olho(c, f.d, 21, f.pd, '#c9861a'); }],
    ['africana', 'Máscara africana', function (c, f) {
      var y = f.n[1] - 14, x = f.n[0] * .5, i, m = '#e8c27a'; for (i = -5; i < 6; i++) { risco(c, [[x + i * 14, y - 120], [x + i * 30, y - 212 + Math.abs(i) * 7]], 11, i % 2 ? '#c8372d' : '#f2b233'); el(c, x + i * 30, y - 214 + Math.abs(i) * 7, 9, 9, '#fff'); }
      forma(c, [[x, y - 152], [x + 122, y - 148, x + 108, y - 6], [x + 88, y + 110, f.b[0], f.b[1] + 92 + f.ab * 40], [x - 88, y + 110, x - 108, y - 6], [x - 122, y - 148, x, y - 152]], grad(c, y - 150, y + 150, '#8a4a22', '#4a220d'), '#2a1206', 7); for (i = 0; i < 9; i++) forma(c, [[x - 72 + i * 18, y - 118], [x - 63 + i * 18, y - 98], [x - 81 + i * 18, y - 98]], i % 2 ? '#c8372d' : m); risco(c, [[x - 84, y - 88], [x + 84, y - 88]], 5, m);
      [f.e, f.d].forEach(function (p, k) { el(c, p[0], p[1], 38, 27, m); el(c, p[0], p[1], 31, 20, '#1c0c04'); olho(c, p, 15, k ? f.pd : f.pe); for (i = 0; i < 4; i++) el(c, p[0] + (k ? 1 : -1) * 12, p[1] + 38 + i * 15, 5, 5, '#fff'); }); forma(c, [[f.n[0], y - 74], [f.n[0] + 12, f.n[1] - 30], [f.n[0] + 30, f.n[1] + 10], [f.n[0], f.n[1] + 20, f.n[0] - 30, f.n[1] + 10], [f.n[0] - 12, f.n[1] - 30]], '#a4602f', '#2a1206', 4); el(c, f.b[0], f.b[1] + 8 + f.ab * 14, 50, 24 + f.ab * 50, m); boca(c, [f.b[0], f.b[1] + 4], 38, f.ab, '#2a1206'); }],
    ['robo', 'Robô', function (c, f, t) {
      var y = f.n[1] - 14, x = f.n[0] * .5, i; risco(c, [[x, y - 140], [x, y - 196]], 8, '#6d7a88'); el(c, x, y - 204, 15, 15, Math.sin(t * 8) > 0 ? '#ff4040' : '#7a1c1c'); [-1, 1].forEach(function (d) { c.fillStyle = '#59636f'; c.fillRect(x + d * 122 - 17, y - 44, 34, 72); }); c.beginPath(); ret(c, x - 114, y - 140, 228, 290 + f.ab * 34, 34); c.fillStyle = grad(c, y - 140, y + 150, '#dfe7ef', '#8793a0'); c.fill(); c.strokeStyle = '#3c454f'; c.lineWidth = 7; c.stroke();
      c.beginPath(); ret(c, x - 92, f.e[1] - 40, 184, 80, 22); c.fillStyle = '#12202c'; c.fill(); [[f.e, f.pe], [f.d, f.pd]].forEach(function (z) { el(c, z[0][0], z[0][1], 25, 25 * Math.max(.12, z[1]), '#35e0ff'); el(c, z[0][0], z[0][1], 12, 12 * Math.max(.12, z[1]), '#fff'); }); forma(c, [[f.n[0], f.n[1] - 16], [f.n[0] + 15, f.n[1] + 14], [f.n[0] - 15, f.n[1] + 14]], '#ff8a3c'); c.beginPath(); ret(c, f.b[0] - 62, f.b[1] - 20, 124, 40 + f.ab * 60, 12); c.fillStyle = '#12202c'; c.fill(); for (i = 0; i < 7; i++) { var h = 6 + f.ab * 60 * (.5 + .5 * Math.abs(Math.sin(t * 17 + i * 1.7))); c.fillStyle = '#53d06a'; c.fillRect(f.b[0] - 53 + i * 16, f.b[1] + f.ab * 30 - h / 2, 10, h); } [[-96, -122], [96, -122], [-96, 130], [96, 130]].forEach(function (z) { el(c, x + z[0], y + z[1], 7, 7, '#59636f'); }); }],
    ['extra', 'Extraterrestre', function (c, f, t) {
      var y = f.n[1] - 14, x = f.n[0] * .5; [-1, 1].forEach(function (d) { risco(c, [[x + d * 40, y - 130], [x + d * 74, y - 190 + Math.sin(t * 5 + d) * 6]], 8, '#4faa3f'); el(c, x + d * 76, y - 196 + Math.sin(t * 5 + d) * 6, 15, 15, '#d9ff5a'); }); forma(c, [[x, y - 162], [x + 172, y - 158, x + 112, y + 10], [x + 70, y + 112, f.b[0], f.b[1] + 78 + f.ab * 40], [x - 70, y + 112, x - 112, y + 10], [x - 172, y - 158, x, y - 162]], grad(c, y - 160, y + 140, '#a6ef6a', '#4a9c3a'), '#2a6320', 6);
      [[f.e, .32, f.pe], [f.d, -.32, f.pd]].forEach(function (z) { el(c, z[0][0], z[0][1], 44, 28 * Math.max(.15, z[2]), '#0b0f14', z[1]); el(c, z[0][0] - 12, z[0][1] - 8, 11, 6 * z[2], '#fff', z[1]); }); el(c, f.n[0] - 6, f.n[1] + 6, 4, 6, '#2a6320'); el(c, f.n[0] + 6, f.n[1] + 6, 4, 6, '#2a6320'); boca(c, [f.b[0], f.b[1] + 4], 28, f.ab, '#2a6320', false); [[-70, -96, 11], [62, -110, 14], [84, -70, 8]].forEach(function (z) { el(c, x + z[0], y + z[1], z[2], z[2], 'rgba(42,99,32,.4)'); }); }],
    ['palhaco', 'Palhaço', function (c, f, t) {
      var i, y = topo(f); [-1, 1].forEach(function (d) { for (i = 0; i < 9; i++) el(c, d * (100 + (i % 3) * 19), -84 + Math.floor(i / 3) * 40 + (i % 2) * 8, 32, 32, ['#ff4f93', '#FFD400', '#3db7ff'][(i + (d > 0 ? 1 : 0)) % 3]); }); forma(c, [[-52, y + 4], [6, y - 128], [52, y + 4], [0, y + 22, -52, y + 4]], '#3db7ff', '#12456e', 5); el(c, 6, y - 130, 17, 17, '#fff'); [[-14, -26], [16, -40], [2, -76]].forEach(function (p) { el(c, p[0], y + p[1], 9, 9, '#FFD400'); });
      [f.e, f.d].forEach(function (p) { forma(c, [[p[0], p[1] - 66], [p[0] + 13, p[1] - 26], [p[0] - 13, p[1] - 26]], '#1c6fd1'); forma(c, [[p[0] - 11, p[1] + 26], [p[0] + 11, p[1] + 26], [p[0], p[1] + 62]], '#1c6fd1'); }); c.globalAlpha = .9; [[-1, f.k1], [1, f.k2]].forEach(function (z) { el(c, z[1][0] + z[0] * 26, z[1][1] - 24, 22, 20, '#ff7a9c'); }); c.globalAlpha = 1; c.strokeStyle = '#fff'; c.lineWidth = 19; c.beginPath(); c.ellipse(f.b[0], f.b[1] + f.ab * 16, 58, 30 + f.ab * 46, 0, 0, PI2); c.stroke(); c.strokeStyle = '#e3122d'; c.lineWidth = 9; c.beginPath(); c.ellipse(f.b[0], f.b[1] + f.ab * 16, 48, 21 + f.ab * 46, 0, 0, PI2); c.stroke(); el(c, f.n[0], f.n[1], 31, 31, '#e3122d'); el(c, f.n[0] - 10, f.n[1] - 11, 9, 7, 'rgba(255,255,255,.75)'); }],
    ['coelho', 'Coelho', function (c, f, t) {
      var y = topo(f); [-1, 1].forEach(function (d) { c.save(); c.translate(d * 46, y + 14); c.rotate(d * .16 + Math.sin(t * 3 + d) * .05); el(c, 0, -84, 32, 96, '#fff'); el(c, 0, -78, 17, 74, '#ff9fbf'); c.restore(); }); [-1, 1].forEach(function (d) { el(c, f.b[0] + d * 25, f.b[1] - 20, 34, 25, '#fff'); for (var i = 0; i < 3; i++) risco(c, [[f.b[0] + d * 36, f.b[1] - 24 + i * 8], [f.b[0] + d * 112, f.b[1] - 40 + i * 19]], 3, '#fff'); }); forma(c, [[f.n[0] - 20, f.n[1] - 8], [f.n[0], f.n[1] - 18, f.n[0] + 20, f.n[1] - 8], [f.n[0], f.n[1] + 18]], '#ff5f8f'); c.fillStyle = '#fff'; c.strokeStyle = '#b8b8c4'; c.lineWidth = 3; [-15, 1].forEach(function (x) { c.beginPath(); ret(c, f.b[0] + x, f.b[1] - 4, 15, 30, 4); c.fill(); c.stroke(); }); }],
    ['galo', 'Galo', function (c, f) {
      var y = topo(f); [[-34, 0, 26], [0, -20, 32], [34, 0, 26]].forEach(function (z) { el(c, z[0], y + z[1] - 6, z[2], z[2] + 10, '#e3122d'); }); el(c, f.n[0] - 14, f.b[1] + 44 + f.ab * 34, 15, 25, '#e3122d'); el(c, f.n[0] + 14, f.b[1] + 44 + f.ab * 34, 15, 25, '#e3122d'); forma(c, [[f.n[0] - 50, f.b[1] - 6 + f.ab * 22], [f.n[0], f.b[1] + 56 + f.ab * 70, f.n[0] + 50, f.b[1] - 6 + f.ab * 22]], '#d97a00', '#7a4200', 4); forma(c, [[f.n[0] - 58, f.n[1] + 10], [f.n[0], f.n[1] - 58, f.n[0] + 58, f.n[1] + 10], [f.n[0], f.b[1] + 40]], '#ffb400', '#7a4200', 5); el(c, f.n[0] - 15, f.n[1] - 6, 5, 7, '#7a4200'); el(c, f.n[0] + 15, f.n[1] - 6, 5, 7, '#7a4200'); }],
    ['heroi', 'Super-herói', function (c, f) { var m = [(f.e[0] + f.d[0]) / 2, (f.e[1] + f.d[1]) / 2]; c.beginPath(); c.moveTo(-112, m[1] - 34); c.quadraticCurveTo(f.e[0], m[1] - 62, m[0], m[1] - 26); c.quadraticCurveTo(f.d[0], m[1] - 62, 112, m[1] - 34); c.quadraticCurveTo(108, m[1] + 34, f.d[0], m[1] + 38); c.quadraticCurveTo(m[0] + 18, m[1] + 32, m[0], m[1] + 14); c.quadraticCurveTo(m[0] - 18, m[1] + 32, f.e[0], m[1] + 38); c.quadraticCurveTo(-108, m[1] + 34, -112, m[1] - 34); [f.e, f.d].forEach(function (p) { c.moveTo(p[0] + 27, p[1]); c.ellipse(p[0], p[1], 27, 16, 0, 0, PI2); }); c.fillStyle = '#d3202f'; c.fill('evenodd'); c.strokeStyle = '#FFD400'; c.lineWidth = 5; c.stroke(); }],
    ['bigode', 'Óculos e bigode', function (c, f) { [f.e, f.d].forEach(function (p) { el(c, p[0], p[1], 42, 40, 'rgba(255,255,255,.2)'); c.strokeStyle = '#111'; c.lineWidth = 11; c.beginPath(); c.ellipse(p[0], p[1], 42, 40, 0, 0, PI2); c.stroke(); risco(c, [[p[0] - 32, p[1] - 58], [p[0], p[1] - 68], [p[0] + 32, p[1] - 58]], 15, '#1c120c'); }); risco(c, [[f.e[0] + 42, f.e[1]], [f.d[0] - 42, f.d[1]]], 10, '#111'); var x = f.n[0], y = f.n[1]; el(c, x, y - 8, 33, 38, '#f0a07a'); el(c, x - 11, y - 22, 9, 10, 'rgba(255,255,255,.5)'); forma(c, [[x, y + 20], [x + 40, y + 6, x + 96, y + 52], [x + 60, y + 58, x + 34, y + 56], [x + 12, y + 56, x, y + 40], [x - 12, y + 56, x - 34, y + 56], [x - 60, y + 58, x - 96, y + 52], [x - 40, y + 6, x, y + 20]], '#1c120c'); }],
    ['rei', 'Rei', function (c, f) { var y = topo(f) + 6; forma(c, [[-98, y + 14], [-112, y - 78], [-54, y - 34], [0, y - 104], [54, y - 34], [112, y - 78], [98, y + 14], [0, y + 34, -98, y + 14]], grad(c, y - 100, y + 30, '#ffe77a', '#e0a100'), '#7a5200', 6);[[-112, -84, '#e3122d'], [0, -112, '#3db7ff'], [112, -84, '#53d06a']].forEach(function (z) { el(c, z[0], y + z[1], 13, 13, z[2]); }); [-56, 0, 56].forEach(function (x, i) { el(c, x, y - (i === 1 ? 2 : 6), 13, 10, ['#53d06a', '#e3122d', '#3db7ff'][i]); }); forma(c, [[f.k1[0] - 36, f.k1[1] - 44], [f.b[0] - 40, f.b[1] - 22, f.b[0], f.b[1] - 24], [f.b[0] + 40, f.b[1] - 22, f.k2[0] + 36, f.k2[1] - 44], [f.k2[0] + 52, f.q[1] + 34, 0, f.q[1] + 74], [f.k1[0] - 52, f.q[1] + 34, f.k1[0] - 36, f.k1[1] - 44]], '#f4f4f8'); boca(c, [f.b[0], f.b[1] + 2], 30, f.ab, '#b9b9c6'); }],
    ['secreto', 'Entrevista secreta', null]
  ];
  function ret(c, x, y, w, h, r) { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  /* ---------- roupa: o corpo dos nossos personagens, sem cabeça, preso debaixo do queixo ---------- */
  var ROU = [['', 'A própria'], ['rei', 'Rei'], ['palhaco', 'Palhaço'], ['bailarina', 'Bailarina'], ['galinha', 'Galinha'], ['barrigudo', 'Barrigudo'], ['general', 'General'], ['policia', 'Polícia'], ['cozinheiro', 'Cozinheiro'], ['astronauta', 'Astronauta'], ['heroi', 'Super FF'], ['pirata', 'Pirata'], ['robo', 'Robô'], ['zungueira', 'Zungueira'], ['rainha', 'Rainha Njinga'], ['zulu', 'Guerreiro zulu'], ['viking', 'Viking'], ['mumia', 'Múmia'], ['et', 'Extraterrestre'], ['capota', 'Galinha-do-mato'], ['palankis', 'Pálankis'], ['fevereiro', '4 de Fevereiro']], corpos = null, CORPO = {};
  function corpo(k, base) {
    var o = CORPO[k]; if (o) return o.cv ? o : null; o = CORPO[k] = {}; if (!corpos) corpos = fetch(base + 'corpos/corpos.json?v=1').then(function (x) { return x.json(); });
    corpos.then(function (D) { var im = new Image(); im.onload = function () { var d = D[k], cv = document.createElement('canvas'), x = cv.getContext('2d'); cv.width = 660; cv.height = 640; ['capa', 'bE1', 'bD1', 'pE1', 'pD1', 'pE2', 'pD2', 'torso', 'bE2', 'bD2'].forEach(function (n) { var p = d.partes[n]; if (p) x.drawImage(im, p[0], p[1], p[2], p[3], p[4], p[5], p[2], p[3]); }); o.x = d.cara[0] * 64; o.y = d.pesc * 64; x.clearRect(o.x - 27, 0, 54, o.y - 3); o.cv = cv; }; im.onerror = function () { delete CORPO[k]; }; im.src = base + 'corpos/' + k + '.webp?v=1'; }, function () { corpos = null; delete CORPO[k]; }); return null;
  }
  function veste(c, f, B, k, t, base) { var o = corpo(k, base); if (!o) return; var q = ida(B, f.q), u = f.w * 2.75 / 118, a = Math.atan2(f.u[1], f.u[0]) * .35 + Math.sin(t * 2.2) * .018; c.save(); c.translate(q[0] + f.v[0] * f.h * .03, q[1] + f.v[1] * f.h * .03); c.rotate(a); c.scale(u, u); c.imageSmoothingQuality = 'high'; c.drawImage(o.cv, -o.x, -o.y); c.restore(); }

  /* ---------- a imagem passa por WebGL: deformação e desenho animado ---------- */
  var VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  var FS = 'precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 s;uniform int n;uniform float d;uniform vec4 B[' + MAXB + '];uniform vec2 V[' + MAXB + '];' +
    'vec3 px(vec2 q){return texture2D(t,clamp(q/s,vec2(.001),vec2(.999))).rgb;}float lu(vec3 c){return dot(c,vec3(.3,.59,.11));}' +
    'void main(){vec2 p=v*s;for(int i=0;i<' + MAXB + ';i++){if(i>=n)break;vec2 e=p-B[i].xy;float q=1.-dot(e,e)/(B[i].z*B[i].z);if(q>0.){q*=q;p=B[i].xy+e*(1.-B[i].w*q)-V[i]*q;}}vec3 c=px(p);' +
    'if(d>.5){float r=s.x/640.;vec3 a=c;float w=1.;for(int i=0;i<8;i++){float g=float(i)*.7854;vec2 o=vec2(cos(g),sin(g))*r*2.2;vec3 z=px(p+o);float k=exp(-14.*abs(lu(z)-lu(c)));a+=z*k;w+=k;}a/=w;' +
    'float gx=lu(px(p+vec2(r,0.)))-lu(px(p-vec2(r,0.))),gy=lu(px(p+vec2(0.,r)))-lu(px(p-vec2(0.,r)));float l=lu(a),m=floor(l*7.+.5)/7.;a*=mix(1.,(m+.03)/(l+.03),.8);l=lu(a);a=mix(vec3(l),a,1.55);a*=1.-smoothstep(.09,.24,sqrt(gx*gx+gy*gy))*.85;c=a;}gl_FragColor=vec4(clamp(c,0.,1.),1.);}';
  function Vidro() {
    var cv = document.createElement('canvas'), g = cv.getContext('webgl', { preserveDrawingBuffer: true, antialias: false }), o = { cv: cv }; if (!g) return null;
    function sh(tp, x) { var z = g.createShader(tp); g.shaderSource(z, x); g.compileShader(z); if (!g.getShaderParameter(z, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(z)); return z; }
    var P = g.createProgram(); g.attachShader(P, sh(g.VERTEX_SHADER, VS)); g.attachShader(P, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(P); g.useProgram(P); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); var a = g.getAttribLocation(P, 'p'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    g.bindTexture(g.TEXTURE_2D, g.createTexture()); [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]].forEach(function (z) { g.texParameteri(g.TEXTURE_2D, z[0], z[1]); });
    var u = {}; ['s', 'n', 'd', 'B', 'V'].forEach(function (k) { u[k] = g.getUniformLocation(P, k); }); var b4 = new Float32Array(MAXB * 4), v2 = new Float32Array(MAXB * 2);
    o.pinta = function (f, W, H, B, des) { if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; g.viewport(0, 0, W, H); } g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, f); B = B.slice(0, MAXB); B.forEach(function (z, i) { b4.set(z.slice(0, 4), i * 4); v2.set(z.slice(4, 6), i * 2); }); g.uniform2f(u.s, W, H); g.uniform1i(u.n, B.length); g.uniform1f(u.d, des ? 1 : 0); g.uniform4fv(u.B, b4); g.uniform2fv(u.V, v2); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); };
    return o;
  }

  /* ---------- pontos da cara ---------- */
  var ID = { o: 10, q: 152, l1: 234, l2: 454, n: 4, k1: 61, k2: 291, s: 13, i: 14, e1: 33, e2: 133, e3: 159, e4: 145, d1: 362, d2: 263, d3: 386, d4: 374 };
  function med() { var x = 0, y = 0, n = arguments.length, i; for (i = 0; i < n; i++) { x += arguments[i][0]; y += arguments[i][1]; } return [x / n, y / n]; }
  function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
  function pontos(L, W, H) { var o = {}; for (var k in ID) o[k] = [L[ID[k]].x * W, L[ID[k]].y * H]; return o; }
  function cara(p) {
    var f = {}, w = dist(p.l1, p.l2), h = dist(p.o, p.q), v; w = Math.max(w, h * .62); v = [(p.q[0] - p.o[0]) / h, (p.q[1] - p.o[1]) / h]; f.w = w; f.h = h; f.v = v; f.u = [v[1], -v[0]]; f.c = med(p.o, p.q); f.e = med(p.e1, p.e2, p.e3, p.e4); f.d = med(p.d1, p.d2, p.d3, p.d4); f.n = p.n; f.k1 = p.k1; f.k2 = p.k2; f.b = med(p.k1, p.k2, p.s, p.i); f.o = p.o; f.q = p.q;
    f.ab = lim((dist(p.s, p.i) / h - .012) / .2, 0, 1); f.pe = lim((dist(p.e3, p.e4) / Math.max(1, dist(p.e1, p.e2)) - .1) / .16, 0, 1); f.pd = lim((dist(p.d3, p.d4) / Math.max(1, dist(p.d1, p.d2)) - .1) / .16, 0, 1); return f;
  }
  function local(f, B) { // a cara em medidas da máscara
    var k = 200 / f.w, c = ida(B, f.c), o = { ab: f.ab, pe: f.pe, pd: f.pd, k: k, c: c }; ['e', 'd', 'n', 'b', 'k1', 'k2', 'o', 'q'].forEach(function (z) { var p = ida(B, f[z]), x = p[0] - c[0], y = p[1] - c[1]; o[z] = [(x * f.u[0] + y * f.u[1]) * k, (x * f.v[0] + y * f.v[1]) * k]; }); return o;
  }

  /* ---------- motor ---------- */
  function Motor(saida, base) {
    var o = { quem: { j: { mascara: '', caricatura: '', roupa: '' }, e: { mascara: '', caricatura: '', roupa: '' } }, troca: false, unico: '', caras: 0, pronto: false, erro: '' }, fr = document.createElement('canvas'), fx = fr.getContext('2d', { willReadFrequently: false }), mini = document.createElement('canvas'), mx = mini.getContext('2d'), c = saida.getContext('2d', { alpha: false }), vidro = null, malha = null, cg = null, vistas = [], res = null;
    try { vidro = Vidro(); } catch (e) { setTimeout(function () { throw e; }); }
    o.carrega = function () {
      if (!cg) cg = new Promise(function (ok, mau) { var s = document.createElement('script'); s.src = base + 'lib/facemesh/face_mesh.js'; s.onload = ok; s.onerror = mau; document.head.appendChild(s); }).then(function () { malha = new G.FaceMesh({ locateFile: function (f) { return base + 'lib/facemesh/' + f; } }); malha.setOptions({ maxNumFaces: MAXC, refineLandmarks: false, minDetectionConfidence: .5, minTrackingConfidence: .5 }); malha.onResults(function (r) { res = r.multiFaceLandmarks || []; }); return malha.initialize(); }).then(function () { o.pronto = true; }, function () { cg = null; o.erro = 'Não consegui abrir as máscaras. Vê a Internet e tenta outra vez.'; });
      return cg;
    };
    function segue(ls, W, H) { // junta cada cara à do quadro anterior e alisa o movimento
      var novas = ls.map(function (L) { return { p: pontos(L, W, H), f: 0 }; }); novas.forEach(function (n) { var m = null, d = 1e9; vistas.forEach(function (v) { var x = dist(v.p.n, n.p.n); if (!v.u && x < d) { d = x; m = v; } }); var w = dist(n.p.l1, n.p.l2); if (m && d < w) { m.u = 1; n.papel = m.papel; var a = lim(.45 + d / w * 3, .45, 1); for (var k in n.p) { n.p[k][0] = m.p[k][0] + (n.p[k][0] - m.p[k][0]) * a; n.p[k][1] = m.p[k][1] + (n.p[k][1] - m.p[k][1]) * a; } } });
      vistas.forEach(function (v) { if (!v.u && v.f < 6) { v.f++; novas.push({ p: v.p, f: v.f, papel: v.papel }); } }); vistas = novas.slice(0, MAXC);
    }
    /* jornalista à esquerda, entrevistado à direita (ou ao contrário, com "troca"); quem fica sozinho mantém o papel que tinha */
    function papeis(W) { var l = vistas.slice().sort(function (a, b) { return a.p.n[0] - b.p.n[0]; }), E = o.troca ? 'e' : 'j', R = o.troca ? 'j' : 'e'; if (l.length > 1) l.forEach(function (v, i) { v.papel = i ? R : E; }); else if (l.length && !l[0].papel) l[0].papel = l[0].p.n[0] < W / 2 ? E : R; }
    function lista(L, k) { return L.filter(function (z) { return z[0] === k; })[0] || L[0]; }
    o.usa = function () { return (o.unico ? [o.unico] : ['j', 'e']).some(function (k) { var q = o.quem[k]; return q.mascara || q.roupa || q.caricatura && q.caricatura !== 'desenho'; }); };
    /* um quadro: devolve uma promessa, para nunca haver dois ao mesmo tempo */
    o.quadro = async function (video, W, H, t) {
      if (fr.width !== W || fr.height !== H) { fr.width = W; fr.height = H; vistas = []; } fx.drawImage(video, 0, 0, W, H); var Q = o.unico ? { j: o.quem[o.unico], e: o.quem[o.unico] } : o.quem, quer = o.usa(), des = lista(CAR, Q.j.caricatura)[3] || lista(CAR, Q.e.caricatura)[3], sec = Q.j.mascara === 'secreto' || Q.e.mascara === 'secreto';
      if (quer) { if (!o.pronto) o.carrega(); else { var e = 480 / Math.max(W, H); mini.width = Math.round(W * e); mini.height = Math.round(H * e); mx.drawImage(fr, 0, 0, mini.width, mini.height); res = null; try { await malha.send({ image: mini }); } catch (x) { o.pronto = false; cg = null; malha = null; } if (res) segue(res, W, H); papeis(W); } } else vistas = [];
      var fs = quer ? vistas.map(function (v) { var f = cara(v.p); f.q0 = Q[o.unico || v.papel || 'e']; return f; }) : []; if (o.unico && !sec && fs.length > 1) fs = [fs.reduce(function (a, b) { return b.w > a.w ? b : a; })]; var Bs = fs.map(function (f) { var k = lista(CAR, f.q0.caricatura); return k[2] ? junta(k[2](f)) : []; }), todos = [].concat.apply([], Bs); o.caras = fs.length; if (fs.length) { var g = fs.reduce(function (a, b) { return b.w > a.w ? b : a; }); o.onde = [g.c[0] / W, g.c[1] / H]; } else if (!quer) o.onde = null;
      if (saida.width !== W || saida.height !== H) { saida.width = W; saida.height = H; } if (vidro && (todos.length || des)) { vidro.pinta(fr, W, H, todos, des); c.drawImage(vidro.cv, 0, 0); } else c.drawImage(fr, 0, 0);
      fs.forEach(function (f, i) { if (f.q0.roupa) veste(c, f, Bs[i], f.q0.roupa, t + i, base); });
      fs.forEach(function (f, i) { var m = lista(MAS, f.q0.mascara); if (sec && fs.length === 1 || m[0] === 'secreto') { esconde(c, f, W, H); return; } if (!m[0]) return; var l = local(f, Bs[i]); c.save(); c.translate(l.c[0], l.c[1]); c.rotate(Math.atan2(f.u[1], f.u[0])); c.scale(1 / l.k, 1 / l.k); m[2](c, l, t); c.restore(); });
      /* na entrevista secreta nunca pode escapar uma cara: enquanto não a encontra, esconde a imagem toda */
      if (sec && !fs.length) mosaico(c, 0, 0, W, H, 14);
    };
    function mosaico(c, x, y, w, h, n) { mini.width = n; mini.height = Math.max(1, Math.round(n * h / w)); mx.drawImage(fr, x, y, w, h, 0, 0, mini.width, mini.height); c.imageSmoothingEnabled = false; c.drawImage(mini, x, y, w, h); c.imageSmoothingEnabled = true; }
    function esconde(c, f, W, H) { var r = Math.max(f.w, f.h) * .95; c.save(); c.beginPath(); c.arc(f.c[0], f.c[1], r, 0, PI2); c.clip(); mosaico(c, f.c[0] - r, f.c[1] - r, r * 2, r * 2, 7); c.restore(); }
    return o;
  }
  /* miniatura para os botões, com uma cara neutra */
  var NEUTRA = { e: [-40, -24], d: [40, -24], n: [0, 20], b: [0, 62], k1: [-32, 60], k2: [32, 60], o: [0, -118], q: [0, 120], ab: .22, pe: 1, pd: 1 };
  function mini(cv, k) {
    var c = cv.getContext('2d'), n = cv.width, m = MAS.filter(function (z) { return z[0] === k; })[0]; c.save(); c.translate(n / 2, n * .6); c.scale(n / 420, n / 420); if (!m[2] || /palhaco|coelho|galo|heroi|bigode|rei/.test(k) || !k) { el(c, 0, 0, 98, 124, '#8a5836'); el(c, 0, -92, 88, 44, '#1c120c'); if (k !== 'secreto') { olho(c, NEUTRA.e, 16, 1); olho(c, NEUTRA.d, 16, 1); el(c, 0, 20, 14, 10, '#6d4228'); risco(c, [[-26, 60], [0, 72], [26, 60]], 8, '#4a1a14'); } else for (var i = 0; i < 25; i++) { c.fillStyle = ['#8a5836', '#5a3420', '#b07a50', '#3a2214', '#9a6640'][(i * 7) % 5]; c.fillRect(-100 + (i % 5) * 40, -110 + Math.floor(i / 5) * 40, 40, 40); } } if (m[2]) m[2](c, NEUTRA, 1); c.restore();
  }
  G.Directo = { Motor: Motor, CAR: CAR, MAS: MAS, ROU: ROU, mini: mini };
})(this);
