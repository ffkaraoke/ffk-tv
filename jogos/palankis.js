/* FF JOGOS · Pálankis, o super-herói da natureza. Apresenta o lugar turístico: vem a voar da Amazónia, passa por belezas naturais,
   salva os animais dos bandidos e chega ao pé do FF. O filme segue o tempo da música (musica/palankis.mp3) e a letra passa em karaoke. */
(function (G) {
  'use strict';
  var PI2 = Math.PI * 2, C = G.Cen;
  function lim(v, a, b) { return v < a ? a : v > b ? b : v; } function sv(u) { u = lim(u, 0, 1); return u * u * (3 - 2 * u); } function mix(a, b, u) { return a + (b - a) * u; }
  function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, PI2); c.fill(); } function elip(c, x, y, a, b, r) { c.beginPath(); c.ellipse(x, y, a, b, r || 0, 0, PI2); c.fill(); }
  function pol(c, p) { c.beginPath(); c.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); }
  function lin(c, p, w, k) { c.strokeStyle = k; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); }
  function acaso(n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }

  /* ---------- o herói ---------- */
  /* a voar: a = inclinação do corpo (0 de pé, 1.2 quase deitado para a direita); (x, y) é a anca */
  function voa(c, x, y, s, a, t, o) {
    o = o || {}; var ux = Math.sin(a), uy = -Math.cos(a), rx = Math.cos(a), ry = Math.sin(a), k = Math.sin(t * 7) * .06, d = a < 0 ? -1 : 1, P = [], b, i;
    function p(u, r) { return [x + (ux * u + rx * r) * s, y + (uy * u + ry * r) * s]; }
    P[0] = p(1.62, 0); P[1] = p(1.72, -.12); P[2] = p(1.72, .12); P[3] = p(1, -.36); P[4] = p(1, .36);
    // o braço de cima vai esticado à frente, o outro fica junto ao corpo
    b = d > 0 ? [5, 7, 6, 8, -1] : [6, 8, 5, 7, 1]; P[b[0]] = p(1.5, b[4] * .5); P[b[1]] = p(2.02, b[4] * .5); P[b[2]] = p(.55, -b[4] * .56); P[b[3]] = p(.08, -b[4] * .52);
    if (o.bracos === 'sopra') { P[5] = [x + s * .2, y - s * 1.02]; P[7] = [x + s * .8, y - s * 1.12]; P[6] = [x + s * .75, y - s * .85]; P[8] = [x + s * 1.25, y - s * .9]; } if (o.bracos === 'cima') { P[5] = p(1.4, -.6); P[7] = p(1.9, -.7); P[6] = p(1.4, .6); P[8] = p(1.9, .7); }
    P[9] = p(0, -.2); P[10] = p(0, .2); P[11] = p(-.82, -.17 + k); P[12] = p(-.8, .17 - k); P[13] = p(-1.62, -.14 + k * 2.4); P[14] = p(-1.55, .14 - k * 2.4);
    for (i = 0; i < 4 && o.rasto; i++) { var q = (t * 2.2 + i * .25) % 1; c.globalAlpha = .55 * (1 - q); lin(c, [x - ux * s * (1.9 + q * 2) + (i - 1.5) * s * .34 * rx, y - uy * s * (1.9 + q * 2) + (i - 1.5) * s * .34 * ry, x - ux * s * (2.7 + q * 2.6) + (i - 1.5) * s * .34 * rx, y - uy * s * (2.7 + q * 2.6) + (i - 1.5) * s * .34 * ry], s * .05, '#fff'); } c.globalAlpha = 1;
    G.CorposFoto.desenha(c, P, s, { fato: 'palankis', t: t * 1.7 });
  }
  /* de pé, com os pés em y: imagens do Pálankis (palankis/), 600x680, figura com 640 de altura e pés na linha 672.
     As bocas e o piscar são retalhos por cima do focinho; DL é o desvio da cabeça em cada gesto */
  var IM = {}, DL = { abre: [0, 0], mostra: [0, 0], peito: [0, 0], aponta: [0, -1], conta: [0, -1], explica: [0, -1], pisca: [1, 0] }, NOMES = ['abre', 'psiu', 'mostra', 'peito', 'aponta', 'conta', 'explica', 'pisca', 'aceno', 'ali', 'esquerda', 'forca', 'espanto', 'coracao', 'anda0', 'anda1', 'anda2', 'anda3', 'bocas'], pedido = false, gA = null, gV = null, gT = 0;
  function carrega() { if (pedido) return; pedido = true; NOMES.forEach(function (n) { var i = new Image(); i.onload = function () { IM[n] = i; }; i.src = 'palankis/' + n + '.webp?v=1'; }); }
  function gesto(c, x, y, h, t, o) {
    o = o || {}; var g = o.g || 'pisca', k = h / 640, q, b; if (o.anda) g = 'anda' + ((o.anda > 0 ? 2 : 0) + Math.floor((o.passo || t * 5)) % 2); if (g !== gA) { if (IM[g]) { gV = gA; gA = g; gT = t; } else g = gA; } if (!IM[g]) return;
    c.fillStyle = 'rgba(0,0,0,.28)'; elip(c, x, y, h * .2, h * .025); q = o.anda ? 1 : Math.min(1, Math.max(0, (t - gT) / .2));
    function p(n, a) { var im = IM[n]; if (!im) return; c.save(); c.globalAlpha *= a; c.translate(x, y + (o.anda ? -Math.abs(Math.sin(t * 5 * Math.PI)) * h * .012 : 0)); c.rotate(o.fala ? Math.sin(t * 3.1) * .009 : 0); c.scale(k, k * (1 + (o.fala ? Math.abs(Math.sin(t * 7.5)) * .008 : Math.sin(t * 1.7) * .004))); c.drawImage(im, -300, -672); if (DL[n] && IM.bocas) { b = o.fala ? boca(t) : 0; retalho(c, b > .62 ? 2 : b > .24 ? 1 : 0, 300, 243, DL[n]); if (n === 'pisca' ? false : t % 4.1 < .14) retalho(c, 3, 336, 182, DL[n]); if (n === 'pisca' && t % 4.1 >= .14 && IM.abre) { c.drawImage(IM.abre, 306, 150, 58, 62, 306 - 300 + 1, 150 - 672, 58, 62); } } c.restore(); }
    if (q < 1 && gV && IM[gV]) { p(gV, 1); p(g, q); } else p(g, 1);
  }
  function retalho(c, n, x, y, d) { c.drawImage(IM.bocas, n * 110, 0, 110, 90, x - 55 + d[0] - 300, y - 45 + d[1] - 672, 110, 90); }
  function pe(c, x, y, s, t, g, o) { gesto(c, x, y + s * .1, s * 5.75, t, { g: g || 'pisca', fala: o && o.fala }); }
  function boca(t) { return Math.abs(Math.sin(t * 9.3)) * (.45 + .55 * Math.abs(Math.sin(t * 5.1 + 1))); }

  /* ---------- paisagens que só aparecem no filme ---------- */
  var cache = {};
  function tela(nome, w, h, f) { var k = nome + w + 'x' + h, v = cache[k]; if (v) return v; v = document.createElement('canvas'); v.width = Math.round(w); v.height = Math.round(h); f(v.getContext('2d'), v.width, v.height); cache[k] = v; return v; }
  function ceu(c, W, H, l) { var g = c.createLinearGradient(0, 0, 0, H); l.forEach(function (k, i) { g.addColorStop(i / (l.length - 1), k); }); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  function copas(c, W, H, y, r, n, cor, luz, sem) { for (var i = 0; i < n; i++) { var x = W * (i + acaso(i + sem) * .8) / n, yy = y - acaso(i * 3 + sem) * r * 1.3, R = r * (.75 + acaso(i * 7 + sem) * .6); c.fillStyle = cor; c.fillRect(x - R * .09, yy, R * .18, H - yy); circ(c, x, yy, R); circ(c, x - R * .7, yy + R * .35, R * .7); circ(c, x + R * .7, yy + R * .3, R * .72); c.fillStyle = luz; circ(c, x - R * .25, yy - R * .35, R * .45); circ(c, x + R * .55, yy, R * .3); } c.fillStyle = cor; c.fillRect(0, y + r * .5, W, H); }
  function palmeira(c, x, y, h, cor) { lin(c, [x, y, x + h * .06, y - h * .5, x + h * .02, y - h], h * .045, '#4a3420'); for (var i = 0; i < 7; i++) { var a = Math.PI + i / 6 * Math.PI, X = x + h * .02, Y = y - h; c.strokeStyle = cor; c.lineWidth = h * .05; c.lineCap = 'round'; c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(X + Math.cos(a) * h * .25, Y + Math.sin(a) * h * .28 - h * .05, X + Math.cos(a) * h * .42, Y + Math.sin(a) * h * .12 + h * .1); c.stroke(); } }
  var MATA = { amazonia: { ceu: ['#8fd6e8', '#d9f2d0', '#7cc59a'], l: [['#5fae86', '#79c39a'], ['#2f8557', '#49a06d'], ['#145237', '#1f6e4a']], sem: 3 }, maiombe: { ceu: ['#f2c879', '#f6e3ae', '#8fc48a'], l: [['#86b06a', '#a2c67f'], ['#4a8a45', '#66a659'], ['#1f5230', '#2f6e3f']], sem: 40 } };
  function mata(c, W, H, nome, u) {
    var m = MATA[nome]; c.drawImage(tela(nome + 'c', W, H, function (x, w, h) { ceu(x, w, h, m.ceu); x.fillStyle = 'rgba(255,250,210,.8)'; circ(x, w * .78, h * .2, h * .08); x.fillStyle = 'rgba(255,250,210,.25)'; circ(x, w * .78, h * .2, h * .17); }), 0, 0);
    [[.42, .1, 9, .018], [.56, .13, 8, .05], [.76, .16, 7, .11]].forEach(function (l, i) {
      var im = tela(nome + i, W * 1.7, H, function (x, w, h) {
        copas(x, w, h, h * l[0], h * l[1], l[2], m.l[i][0], m.l[i][1], m.sem + i * 9);
        if (i === 1) { x.fillStyle = '#4fb3c9'; x.beginPath(); x.moveTo(0, h * .74); x.quadraticCurveTo(w * .25, h * .66, w * .5, h * .73); x.quadraticCurveTo(w * .75, h * .8, w, h * .72); x.lineTo(w, h * .86); x.quadraticCurveTo(w * .7, h * .92, w * .5, h * .84); x.quadraticCurveTo(w * .25, h * .78, 0, h * .87); x.fill(); x.fillStyle = 'rgba(255,255,255,.35)'; for (var k = 0; k < 16; k++) x.fillRect(w * acaso(k + 5), h * (.745 + acaso(k + 60) * .06), w * .03, h * .004); }
        if (i === 2) for (k = 0; k < 4; k++) palmeira(x, w * (.12 + k * .26), h * .8, h * (.34 + acaso(k) * .1), m.l[2][1]);
      }); c.drawImage(im, -(u * l[3] * W) % (W * .7), 0);
    });
  }
  function mar(c, W, H, u) {
    c.drawImage(tela('mar', W, H, function (x, w, h) { ceu(x, w, h, ['#3b9ddd', '#a7dcf5', '#e8f7fb', '#e8f7fb']); x.fillStyle = '#fff7d1'; circ(x, w * .2, h * .17, h * .07); var g = x.createLinearGradient(0, h * .5, 0, h); g.addColorStop(0, '#2a8fc4'); g.addColorStop(1, '#0b4f86'); x.fillStyle = g; x.fillRect(0, h * .5, w, h); }), 0, 0);
    var i, x, y; c.fillStyle = 'rgba(255,255,255,.85)'; for (i = 0; i < 5; i++) { x = W * (1.3 - ((u * .05 + i * .29) % 1.6)); y = H * (.12 + acaso(i) * .22); elip(c, x, y, H * .1, H * .03); elip(c, x + H * .05, y - H * .025, H * .05, H * .035); }
    for (i = 0; i < 34; i++) { y = H * (.53 + i % 9 * .055); x = W * (1.1 - ((u * (.06 + i % 9 * .025) + acaso(i)) % 1.25)); c.fillStyle = 'rgba(255,255,255,' + (.18 + i % 9 * .03) + ')'; elip(c, x, y, H * (.02 + i % 9 * .006), H * .004); }
    for (i = 0; i < 3; i++) { var q = (u * .62 + i * .33) % 1.5, a = Math.PI * q, X = W * (.3 + i * .19 + q * .1); if (q < 1) { golfinho(c, X, H * .74 - Math.sin(a) * H * .16, H * .085, lerp(-.9, .9, q)); } if (q < .2 || q > .85 && q < 1.1) { c.fillStyle = 'rgba(255,255,255,.8)'; for (var k = 0; k < 5; k++) circ(c, X + (k - 2) * H * .02, H * .745 - Math.abs(Math.sin(k * 2 + u * 9)) * H * .03, H * .007); } }
  }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function golfinho(c, x, y, s, r) { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); c.fillStyle = '#4c7391'; c.beginPath(); c.moveTo(1.1, .02); c.quadraticCurveTo(.6, -.42, -.3, -.3); c.quadraticCurveTo(-.8, -.2, -1.1, 0); c.lineTo(-1.42, -.2); c.lineTo(-1.3, .06); c.lineTo(-1.44, .26); c.lineTo(-1.05, .1); c.quadraticCurveTo(-.2, .34, .6, .16); c.closePath(); c.fill(); pol(c, [-.05, -.3, -.3, -.62, -.36, -.27]); c.fillStyle = '#dce8ef'; c.beginPath(); c.moveTo(.9, .07); c.quadraticCurveTo(.2, .32, -.7, .12); c.quadraticCurveTo(.1, .12, .9, .07); c.fill(); c.fillStyle = '#12202b'; circ(c, .68, -.07, .045); c.restore(); }
  function imbondeiro(c, x, y, h) { c.fillStyle = '#8b6a4c'; c.beginPath(); c.moveTo(x - h * .17, y); c.quadraticCurveTo(x - h * .1, y - h * .3, x - h * .12, y - h * .56); c.lineTo(x + h * .12, y - h * .56); c.quadraticCurveTo(x + h * .1, y - h * .3, x + h * .18, y); c.fill(); c.fillStyle = 'rgba(0,0,0,.1)'; c.fillRect(x + h * .03, y - h * .55, h * .08, h * .52); [[-.34, -.8], [-.17, -.93], [.02, -.98], [.2, -.92], [.36, -.78]].forEach(function (p) { lin(c, [x + p[0] * h * .25, y - h * .53, x + p[0] * h * .7, y + (p[1] + .16) * h, x + p[0] * h, y + p[1] * h], h * .045, '#8b6a4c'); c.fillStyle = '#6d8f3a'; elip(c, x + p[0] * h, y + p[1] * h, h * .12, h * .06); c.fillStyle = '#86a84a'; elip(c, x + p[0] * h - h * .02, y + p[1] * h - h * .02, h * .07, h * .03); }); }
  function savana(c, W, H) {
    c.drawImage(tela('kissama', W, H, function (x, w, h) {
      ceu(x, w, h, ['#4fb0e0', '#bfe4ee', '#ffe2a6', '#ffe2a6']); x.fillStyle = '#fff3c4'; circ(x, w * .86, h * .15, h * .06); x.fillStyle = '#9fb98a'; x.beginPath(); x.moveTo(0, h * .5); for (var i = 0; i <= 12; i++) x.lineTo(w * i / 12, h * (.47 - .035 * Math.sin(i * 1.7))); x.lineTo(w, h * .6); x.lineTo(0, h * .6); x.fill();
      x.fillStyle = '#e0b45c'; x.fillRect(0, h * .53, w, h); x.fillStyle = '#d2a049'; x.beginPath(); x.moveTo(0, h * .68); x.quadraticCurveTo(w * .5, h * .61, w, h * .69); x.lineTo(w, h); x.lineTo(0, h); x.fill(); imbondeiro(x, w * .1, h * .6, h * .4); imbondeiro(x, w * .68, h * .57, h * .27); imbondeiro(x, w * .94, h * .61, h * .38);
      for (i = 0; i < 90; i++) { var X = w * acaso(i), Y = h * (.57 + acaso(i + 200) * .4), T = h * (.012 + (Y / h - .55) * .05); lin(x, [X - T * .6, Y - T, X, Y, X + T * .1, Y - T * 1.3], h * .0028, i % 3 ? '#b98a35' : '#8f9a3e'); }
    }), 0, 0);
  }

  /* ---------- animais e bandidos ---------- */
  function elefante(c, x, y, h, d, f, feliz) {
    c.fillStyle = 'rgba(0,0,0,.22)'; elip(c, x, y, h * .6, h * .04); c.save(); c.translate(x, y); c.scale(h * d, h); var i, s = Math.sin(f) * .05;
    [[-.36, 1], [.2, -1], [-.22, -1], [.34, 1]].forEach(function (p, i) { lin(c, [p[0], -.4, p[0] + s * p[1], -.07], .15, i < 2 ? '#7d8790' : '#97a1aa'); c.fillStyle = '#e8e2d2'; elip(c, p[0] + s * p[1] + .03, -.015, .07, .02); });
    lin(c, [-.52, -.62, -.62, -.45, -.6, -.3], .03, '#7d8790'); c.fillStyle = '#97a1aa'; elip(c, -.03, -.62, .52, .32); circ(c, .52, -.76, .25); var t = feliz ? -.35 + Math.sin(f * 1.5) * .08 : .25; lin(c, [.7, -.72, .86, -.62, .92 + (feliz ? .06 : 0), -.5 + t * .6, feliz ? 1.05 : .9, -.45 + t * 1.2], .1, '#97a1aa');
    c.fillStyle = '#f7f2e4'; pol(c, [.64, -.62, .82, -.52, .66, -.55]); c.fillStyle = '#838e98'; elip(c, .36, -.76, .17 + Math.sin(f * 1.3) * .02, .24, .15); c.fillStyle = '#c7a3a0'; elip(c, .36, -.74, .1, .16, .15); c.fillStyle = '#fff'; circ(c, .62, -.83, .035); c.fillStyle = '#1a1a1f'; circ(c, .63, -.83, .02); if (!feliz) { c.fillStyle = '#6cc4ff'; elip(c, .63, -.72 + (f * .06 % .12), .014, .025); } c.restore();
  }
  function bandido(c, x, y, h, d, f, r, n) { c.save(); c.translate(x, y); if (r) { c.translate(0, -h * .45 * Math.abs(Math.sin(r))); c.rotate(r); } G.Passam.figura(c, n ? 'bandido2' : 'bandido', 0, 0, h, d, f); c.restore(); }
  function carrinha(c, x, y, h, partido, t) {
    var i; c.save(); c.translate(x, y); c.scale(h, h); c.fillStyle = 'rgba(0,0,0,.25)'; elip(c, 0, 0, 1.25, .05); c.fillStyle = '#5b6b3a'; c.fillRect(-1.1, -.42, 1.75, .2); c.beginPath(); c.moveTo(.6, -.2); c.lineTo(.6, -.95); c.lineTo(.93, -.95); c.lineTo(1.08, -.58); c.lineTo(1.28, -.52); c.lineTo(1.28, -.2); c.closePath(); c.fill(); c.fillStyle = '#bfe3ee'; pol(c, [.7, -.87, .9, -.87, 1, -.6, .7, -.6]); c.fillStyle = '#ffe28a'; circ(c, 1.24, -.4, .04); [-.75, .95].forEach(function (p) { c.fillStyle = '#17171d'; circ(c, p, -.16, .17); c.fillStyle = '#b9bec4'; circ(c, p, -.16, .07); }); c.restore();
    c.save(); c.translate(x, y); c.scale(h, h); if (!partido) { for (i = 0; i <= 9; i++) lin(c, [-1.05 + i * .175, -.42, -1.05 + i * .175, -1.42], .028, '#8d959c'); lin(c, [-1.07, -1.42, .55, -1.42], .05, '#6f777e'); } else for (i = 0; i <= 9; i++) { var q = t - partido; if (q > 1.5) break; c.save(); c.translate(-1.05 + i * .175 + (i - 4.5) * q * .5, -.9 - q * 1.9 + q * q * 2.4); c.rotate(q * (6 + i)); lin(c, [0, -.4, 0, .4], .028, '#8d959c'); c.restore(); } c.restore();
  }
  function estrela(c, x, y, r, k, tx) { c.save(); c.translate(x, y); c.rotate(-.08); [['#d3202f', 1.12], ['#FFD400', 1]].forEach(function (f) { c.fillStyle = f[0]; c.beginPath(); for (var i = 0; i < 28; i++) { var a = i / 28 * PI2, R = r * f[1] * k * (i % 2 ? .72 : 1 + .1 * Math.sin(i * 5)); c.lineTo(Math.cos(a) * R * 1.5, Math.sin(a) * R); } c.closePath(); c.fill(); }); c.fillStyle = '#12060c'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 ' + Math.round(r * .46 * k) + 'px "Segoe UI",system-ui,Roboto,Arial,sans-serif'; c.fillText(tx, 0, 0); c.restore(); }
  function tontos(c, x, y, r, t) { for (var i = 0; i < 4; i++) { var a = t * 4 + i * PI2 / 4; c.fillStyle = '#FFD400'; c.beginPath(); for (var k = 0; k < 10; k++) { var b = k / 10 * PI2 + t, R = r * (k % 2 ? .1 : .24); c.lineTo(x + Math.cos(a) * r + Math.cos(b) * R, y + Math.sin(a) * r * .3 + Math.sin(b) * R); } c.fill(); } }
  function coracao(c, x, y, r) { c.fillStyle = '#ff4f6d'; c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.6, y - r * .2, x - r * .7, y - r * 1.2, x, y - r * .4); c.bezierCurveTo(x + r * .7, y - r * 1.2, x + r * 1.6, y - r * .2, x, y + r); c.fill(); }

  /* o salvamento: v = segundos desde o início da cena (18 s) */
  function salva(c, W, H, v, t) {
    savana(c, W, H); var g = H * .77, h = H * .24, cx = W * .2, solto = v > 9.3 ? 9.3 : 0, q, i, F = G.Passam.figura, an = t * 7;
    // animais na jaula e depois livres
    function livre(i, x) { q = sv((v - 9.7 - i * .35) / 2.2); return [mix(cx + (i - .5) * h * .85 - h * .25, W * x, q), mix(g - h * .4, g + H * .012 * i, Math.min(1, q * 2.5)) - Math.abs(Math.sin(t * 6 + i)) * h * (q > 0 && q < 1 ? .18 : v > 12 ? .07 : 0), q]; }
    var L = [livre(0, .36), livre(1, .54)]; if (!solto) { F(c, 'zebra', L[0][0], L[0][1], h * .92, 1, Math.sin(t * 2) * .2); F(c, 'palanca', L[1][0], L[1][1], h * .92, -1, Math.sin(t * 2 + 1) * .2); } carrinha(c, cx, g, h, solto, v); if (solto) { F(c, 'zebra', L[0][0], L[0][1], h * .98, 1, L[0][2] < 1 ? t * 11 : 0); F(c, 'palanca', L[1][0], L[1][1], h * 1.05, 1, L[1][2] < 1 ? t * 11 : 0); }
    // o elefante bebé, puxado por uma corda, e os dois bandidos
    var ve = v < 5.6, ex = W * (.72 - .05 * sv(v / 4)) + (ve ? Math.sin(t * 9) * H * .003 : 0), b0 = W * (.47 - .05 * sv(v / 4)), b1 = W * (.56 - .05 * sv(v / 4)), vv = sv((v - 5.9) / 1.9), cai = v > 7.8, a, x, y;
    elefante(c, v > 12 ? mix(ex, W * .7, sv((v - 12) / 1.5)) : ex, g + H * .008 - (v > 12 ? Math.abs(Math.sin(t * 5)) * h * .08 : 0), h * .72, ve ? -1 : v > 9.3 ? -1 : -1, v < 5 ? t * 4 : t * 2, v > 8.2);
    if (v < 5.9) { lin(c, [b1 + h * .16, g - h * .58, mix(b1, ex, .5), g - h * .36, ex - h * .3, g - h * .45], H * .006, '#c9a25a'); [[b0, 0], [b1, 1]].forEach(function (b) { bandido(c, b[0], g - (v > 3.6 ? Math.abs(Math.sin((v - 3.6) * 9)) * h * .08 : 0), h, v > 3.4 ? -1 : -1, v > 3.4 ? 0 : t * 6, 0, b[1]); }); if (v > 3.5) for (i = 0; i < 2; i++) { c.fillStyle = '#d3202f'; c.font = '900 ' + Math.round(H * .08) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', i ? b1 : b0, g - h * 1.25 - Math.abs(Math.sin(v * 8)) * H * .015); } }
    else for (i = 0; i < 2; i++) { x = mix(i ? b1 : b0, W * (.86 + i * .07), vv); y = g + i * H * .02 - Math.sin(vv * Math.PI) * H * (.38 + i * .08); bandido(c, x, y, h, -1, 0, cai ? Math.PI / 2 * (i ? 1 : -1) * -1 : vv * 11 * (i ? 1 : .8), i); if (cai) { if (v > 11.6) { a = lim((v - 11.6) / 1, 0, 1); for (var n = 0; n < 4 * a; n++) { c.strokeStyle = '#c9a25a'; c.lineWidth = H * .008; c.beginPath(); c.ellipse(x + (n - 1.5) * h * .1, y - h * .13, h * .03, h * .13, 0, 0, PI2); c.stroke(); } } tontos(c, x + (i ? 1 : -1) * h * .3 * -1, y - h * .36, h * .15, t + i); } }
    // o vento da capa
    if (v > 5.3 && v < 7.9) for (i = 0; i < 16; i++) { q = (t * 1.7 + acaso(i)) % 1; y = H * (.38 + acaso(i + 30) * .36); c.globalAlpha = Math.sin(q * Math.PI) * .8; x = W * mix(.3, 1, q); c.strokeStyle = '#fff'; c.lineWidth = H * .007; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + W * .06, y - H * .02, x + W * .12, y + Math.sin(i) * H * .02); c.stroke(); } c.globalAlpha = 1;
    // o herói
    var s = H * .068; if (v > 2.7 && v < 5.2) { q = sv((v - 2.7) / 2.5); voa(c, mix(-W * .12, W * .32, q), mix(H * .08, H * .42, q), s, mix(1.25, .25, q), t, { rasto: q < .8 }); } else if (v >= 5.2 && v < 8.4) voa(c, W * .32 + Math.sin(t * 20) * 1.5, H * .42 + Math.sin(t * 3) * H * .008, s, .25, t, { bracos: 'sopra' });
    else if (v >= 8.4 && v < 9.5) { q = sv((v - 8.4) / .9); voa(c, mix(W * .32, cx + W * .02, q), mix(H * .42, g - h * 1.1, q), s, mix(-.3, -1.1, q), t, { rasto: true }); } else if (v >= 9.5 && v < 11.2) { q = sv((v - 9.5) / 1.5); voa(c, mix(cx + W * .02, W * .45, q), mix(g - h * 1.1, g - s * 1.7, q), s, mix(.9, 0, q), t, {}); } else if (v >= 11.2 && v < 15.4) pe(c, W * .46, g + H * .02, s, t, v < 13.4 ? 'forca' : 'coracao'); else if (v >= 15.4) { q = (v - 15.4) / 2.4; q = q * q; voa(c, mix(W * .45, W * 1.05, q), mix(g - s * 1.7, -H * .1, q), s, mix(0, .9, Math.min(1, q * 3)), t, { rasto: q > .1, bracos: q < .15 ? 'cima' : null }); }
    if (v > 9.2 && v < 11.6) estrela(c, cx + W * .06, g - h * 1.15, H * .15, sv((v - 9.2) * 5) * (v > 11.2 ? 1 - (v - 11.2) * 2.5 : 1), 'PÁLANKIS!');
    if (v > 12) for (i = 0; i < 9; i++) { q = (v * .4 + acaso(i)) % 1; c.globalAlpha = 1 - q; coracao(c, W * (.3 + acaso(i + 9) * .45), g - h * .9 - q * H * .22, H * .013 * (1 + acaso(i))); } c.globalAlpha = 1;
  }

  /* ---------- o filme ---------- */
  var CENAS = [[0, 'amazonia', 'Floresta da Amazónia', 'A casa do Pálankis'], [7.5, 'mar', 'Oceano Atlântico', 'A caminho de Angola'], [11.4, 'kalandula', 'Quedas de Kalandula', 'Malanje'], [14.8, 'pungo', 'Pedras Negras', 'Malanje'], [18.1, 'maiombe', 'Floresta do Maiombe', 'Cabinda'], [21.3, 'namibe', 'Deserto do Namibe', 'Namibe'], [24.9, 'kissama', 'Parque da Kissama', 'Icolo e Bengo'], [42.9, 'leba', 'Serra da Leba', 'Huíla']], FIM = 50.2;
  var LETRA = [[5.8, 7.7, 'De Norte a Sul'], [8, 11.2, 'já não há quem o para'], [11.5, 14.7, 'De Cabinda ao Cunene'], [14.9, 17.8, 'o céu não se cala'], [18.2, 21.1, 'Do Maiombe à Kissama'], [21.4, 24.1, 'do Namibe ao Iona'], [25.5, 28.5, 'Ninguém estraga aquilo'], [28.5, 31.5, 'que ele guarda e apaixona'], [33.1, 36.3, 'Pálankis, Pálankis'], [36.4, 39.9, 'O nosso herói é o som que não cai'], [40.1, 43.2, 'Salvando o mundo num bater de asas'], [43.3, 46.4, 'A natureza é luz'], [46.6, 48.8, 'É casa, é paz']];
  /* passagem de cenário: o logotipo atravessa o ecrã à frente de tudo; k vai de 0 a 1 e a .5 está tudo tapado */
  function passa(c, W, H, k, logo) {
    if (k <= 0 || k >= 1) return; var x = mix(-W * 1.45, W * 1.45, k), w, h; c.save(); c.translate(x, 0); [['#FFD400', -W * .09], ['#ff4f93', -W * .045], ['#12060c', 0]].forEach(function (f, i) { c.fillStyle = f[0]; var a = W * (.09 - i * .045); pol(c, [-a - W * .06, 0, W + a + W * .12, 0, W + a, H, -a - W * .18, H]); }); if (logo && logo.width) { h = H * .5; w = h * logo.width / logo.height; if (w > W * .6) { w = W * .6; h = w * logo.height / logo.width; } c.drawImage(logo, W / 2 - w / 2, H / 2 - h / 2, w, h); } c.restore();
  }
  function lugar(c, W, H, nome, q, d) { var z = 1.28, k = lim(q / d, 0, 1); c.drawImage(C.fundo(nome, W, H), -W * (z - 1) * k, -H * (z - 1) * (.5 + .2 * Math.sin(k * 3)), W * z, H * z); }
  function filme(c, W, H, u, t, logo) {
    var i = 0, n, q, d, s = H * .084, x, y, F = G.Passam.figura; while (i < CENAS.length - 1 && u >= CENAS[i + 1][0]) i++; n = CENAS[i][1]; q = u - CENAS[i][0]; d = (i < CENAS.length - 1 ? CENAS[i + 1][0] : FIM) - CENAS[i][0];
    if (n === 'amazonia' || n === 'maiombe') {
      mata(c, W, H, n, n === 'amazonia' ? Math.max(0, q - 3) * 1.4 : q * 1.4 + 2); F(c, 'aves', W * (.2 + q * .09), H * .16, H * .1, 1, t * 6);
      if (n === 'amazonia') { if (q < 3.4) { pe(c, W * .32, H * .75, s, t, q < 1.6 ? 'aceno' : 'forca'); } else { y = sv((q - 3.4) / 1.6); voa(c, mix(W * .32, W * .52, y), mix(H * .75 - s * 2, H * .42, y) + Math.sin(t * 2.4) * H * .015, s, mix(0, 1.15, y), t, { rasto: y > .4 }); } arara(c, W * (1.1 - q * .13), H * (.17 + .03 * Math.sin(t * 2)), H * .05, t); arara(c, W * (1.25 - q * .13), H * (.24 + .03 * Math.sin(t * 2 + 1)), H * .04, t + 1); }
      else { gorila(c, W * (.82 - q * .1), H * .74, H * .26, t); x = W * (.18 + q * .13); voa(c, x, H * (.4 + .03 * Math.sin(t * 2.4)), s, 1.15, t, { rasto: true }); }
    } else if (n === 'mar') { mar(c, W, H, q); voa(c, W * (.24 + q * .1), H * (.36 + .025 * Math.sin(t * 2.6)), s, 1.2, t, { rasto: true }); F(c, 'gaivotas', W * (.12 + q * .1), H * .22, H * .11, 1, t * 6); }
    else if (n === 'kissama') salva(c, W, H, q, t);
    else {
      lugar(c, W, H, n, q, d); if (n === 'namibe') { F(c, 'orix', W * (.95 - q * .13), H * .74, H * .24, -1, t * 9); F(c, 'orix', W * (1.12 - q * .13), H * .77, H * .26, -1, t * 9 + 1); F(c, 'avestruz', W * (1.3 - q * .15), H * .75, H * .26, -1, t * 9); } else F(c, 'aves', W * (.1 + q * .11), H * .2, H * .11, 1, t * 6);
      if (n === 'leba') { y = q / d; voa(c, W * (.12 + y * .72), H * (.46 - .22 * Math.sin(y * 3) + .02 * Math.sin(t * 2.4)), s * mix(1.15, .75, y), 1.1, t, { rasto: true }); F(c, 'aves', W * (-.08 + y * .72), H * .4, H * .12, 1, t * 6 + 1); } else voa(c, W * (.12 + q / d * .7), H * (.42 + .05 * Math.sin(q * 1.8)), s, 1.12 - .2 * Math.cos(q * 1.8), t, { rasto: true });
    }
    if (q > .4 && q < 4.2 || n === 'kissama' && q < 5) { var e = Math.min(1, (q - .4) * 3); c.save(); c.globalAlpha = Math.max(0, e); c.fillStyle = 'rgba(18,6,12,.78)'; c.font = '900 ' + Math.round(H * .046) + 'px "Segoe UI",system-ui,Roboto,Arial,sans-serif'; var w1 = c.measureText(CENAS[i][2]).width; c.fillRect(W * .03, H * .045, w1 + H * .06, H * .115); c.fillStyle = '#FFD400'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(CENAS[i][2], W * .03 + H * .03, H * .085); c.fillStyle = '#fff'; c.font = '700 ' + Math.round(H * .027) + 'px "Segoe UI",system-ui,Roboto,Arial,sans-serif'; c.fillText(CENAS[i][3], W * .03 + H * .03, H * .132); c.restore(); }
    karaoke(c, W, H, u, t);
    CENAS.forEach(function (z, k) { passa(c, W, H, (u - z[0]) / .9 + .5, logo); }); passa(c, W, H, (u - FIM) / .9 + .5, logo);
  }
  function arara(c, x, y, s, t) { var a = Math.sin(t * 9) * .9; c.save(); c.translate(x, y); c.scale(-s, s); c.fillStyle = '#1d63c9'; pol(c, [-.5, .05, -1.7, .32, -1.6, .1]); c.fillStyle = '#d3202f'; elip(c, 0, 0, .62, .27, -.12); circ(c, .62, -.18, .22); c.fillStyle = '#17171d'; pol(c, [.8, -.26, 1.04, -.12, .82, -.04]); c.fillStyle = '#fff'; circ(c, .68, -.22, .07); c.fillStyle = '#17171d'; circ(c, .7, -.22, .035); c.fillStyle = '#FFD400'; pol(c, [.3, -.08, -.35, -.02, -.35, -.2 - a * .9]); c.fillStyle = '#1d63c9'; pol(c, [.2, -.08, -.4, 0, -.65, -.1 - a * 1.25]); c.restore(); }
  function gorila(c, x, y, h, t) { c.save(); c.translate(x, y); c.scale(h, h); c.fillStyle = 'rgba(0,0,0,.25)'; elip(c, 0, 0, .5, .04); var b = Math.sin(t * 7) * .06; c.fillStyle = '#23252b'; elip(c, -.17, -.12, .13, .14); elip(c, .17, -.12, .13, .14); elip(c, 0, -.42, .33, .36); lin(c, [-.28, -.6, -.4, -.4 + b, -.16, -.45 + b], .14, '#2d3038'); lin(c, [.28, -.6, .4, -.4 - b, .16, -.45 - b], .14, '#2d3038'); c.fillStyle = '#23252b'; circ(c, 0, -.83, .19); elip(c, 0, -.98, .11, .09); c.fillStyle = '#6a625e'; elip(c, 0, -.77, .13, .11); c.fillStyle = '#fff'; circ(c, -.055, -.86, .024); circ(c, .055, -.86, .024); c.fillStyle = '#111'; circ(c, -.055, -.86, .013); circ(c, .055, -.86, .013); lin(c, [-.05, -.73, 0, -.715, .05, -.73], .014, '#231d1b'); c.restore(); }

  /* a letra: o verso de agora enche-se de amarelo ao ritmo da voz e por baixo já se lê o seguinte */
  function karaoke(c, W, H, u, t) {
    var i = 0, l, a, y = H * .815, z = H * .068, w, x, f; while (i < LETRA.length && u > LETRA[i][1] + .25) i++; if (i >= LETRA.length) return; l = LETRA[i];
    c.save(); c.fillStyle = 'rgba(18,6,12,.8)'; c.fillRect(0, y - H * .015, W, H * .2); c.textBaseline = 'middle'; c.textAlign = 'center'; f = function (n, p) { return p + ' ' + Math.round(n) + 'px "Segoe UI",system-ui,Roboto,Arial,sans-serif'; };
    if (!i && u < l[0] - 2.6) { c.fillStyle = '#FFD400'; c.font = f(H * .055, '900'); c.fillText('A música do Pálankis', W / 2, y + H * .05); c.fillStyle = '#fff'; c.font = f(H * .036, '700'); c.fillText('Cantem connosco!', W / 2, y + H * .125); c.restore(); return; }
    c.font = f(z, '900'); w = c.measureText(l[2]).width; if (w > W * .9) { z *= W * .9 / w; c.font = f(z, '900'); w = W * .9; } x = W / 2 - w / 2; a = lim((u - l[0]) / (l[1] - l[0]), 0, 1); c.textAlign = 'left'; c.fillStyle = '#fff'; c.fillText(l[2], x, y + H * .055); c.save(); c.beginPath(); c.rect(x - 4, y - H * .02, w * a + 4, H * .15); c.clip(); c.fillStyle = '#FFD400'; c.fillText(l[2], x, y + H * .055); c.restore();
    if (u < l[0] && (!i || l[0] - LETRA[i - 1][1] > 1)) for (var k = 0; k < 3; k++) { c.fillStyle = l[0] - u > (k + .2) * .6 ? '#ff4f93' : 'rgba(255,255,255,.25)'; circ(c, x - H * .035 - k * H * .03, y + H * .055, H * .01); }
    if (LETRA[i + 1]) { c.textAlign = 'center'; c.fillStyle = 'rgba(255,255,255,.65)'; c.font = f(H * .036, '700'); c.fillText(LETRA[i + 1][2], W / 2, y + H * .135); } c.restore();
  }
  carrega();
  G.Palankis = { voa: voa, pe: pe, gesto: gesto, filme: filme, passa: passa, fim: FIM, musica: { k: 'palankis', t: 'Pálankis', u: 'musica/palankis.mp3', local: true }, limpa: function () { cache = {}; } };
})(this);
