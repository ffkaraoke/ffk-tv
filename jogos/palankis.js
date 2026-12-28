/* FF JOGOS · Pálankis, o super-herói da natureza. Apresenta o lugar turístico: vem a voar da Floresta do Maiombe, passa por belezas naturais,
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
  /* ---------- o herói com as poses desenhadas (elenco.js) ---------- */
  var EL = G.Elenco;
  function pose(c, n, x, y, h, o) { return EL.pinta(c, 'p', n, x, y, h, o); }
  /* voo por um caminho f(q) = [x, y, tamanho]: o corpo aponta sempre para onde vai e a capa deixa um rasto de luz */
  function voo(c, f, q, t, h, o) {
    o = o || {}; var p = f(q), b = f(q + .03), a = Math.atan2(b[1] - p[1], b[0] - p[0]), d = 1, i, m, n, w, k = p[2] || 1; if (o.vira) { d = -1; a = Math.PI - a; a = -a + Math.PI * 2; a = Math.atan2(Math.sin(a), Math.cos(a)); }
    c.save(); c.lineCap = 'round'; for (n = 0; n < 2; n++) for (i = 13; i > 0; i--) { m = f(Math.max(o.q0 || 0, q - i * .028)); w = f(Math.max(o.q0 || 0, q - (i - 1) * .028)); if (m[0] === w[0] && m[1] === w[1]) continue; c.globalAlpha = (1 - i / 14) * (n ? .75 : .4); c.strokeStyle = n ? '#FFD400' : '#ff3b30'; c.lineWidth = h * k * (n ? .035 : .13) * (1 - i / 15); c.beginPath(); c.moveTo(m[0], m[1]); c.lineTo(w[0], w[1]); c.stroke(); } c.restore();
    if (!pose(c, 'mergulha', p[0], p[1] + Math.sin(t * 5) * h * .008, h * k, { ar: true, d: d, r: d > 0 ? a - .42 : a + .42 }) && G.CorposFoto) voa(c, p[0], p[1], h * k / 5.75, 1.2, t, {});
  }
  function po(c, x, y, r, q, cor) { if (q < 0 || q > 1) return; c.save(); c.globalAlpha *= (1 - q) * .75; c.fillStyle = cor || '#e9d3a4'; for (var i = 0; i < 9; i++) { var a = Math.PI * (i + .5) / 9; elip(c, x - Math.cos(a) * r * (.5 + q * 1.5), y - Math.sin(a) * r * .32 * q, r * .3 * (.5 + q), r * .2 * (.5 + q)); } c.restore(); }
  function onda(c, x, y, r, q, cor) { if (q < 0 || q > 1) return; c.save(); c.globalAlpha *= 1 - q; c.strokeStyle = cor || '#FFD400'; c.lineWidth = r * .09 * (1 - q); c.beginPath(); c.ellipse(x, y, r * (.3 + q * 1.6), r * (.3 + q * 1.6) * .22, 0, 0, PI2); c.stroke(); c.restore(); }
  /* chegada ao lugar: vem de cima a grande velocidade, aterra com a mão no chão, levanta-se e faz a pose. u em segundos; devolve true quando já está de pé */
  function chega(c, x, y, h, W, H, u, t) {
    if (u < .85) { voo(c, function (q) { var k = lim(q / .85, 0, 1); return [mix(x - W * .75, x, k), mix(-H * .3, y - h * .42, k * k), mix(.45, 1, k)]; }, u, t, h); return false; }
    var v = u - .85, tr = v < .35 ? Math.sin(v * 70) * h * .012 * (1 - v / .35) : 0; onda(c, x, y, h * .55, v / .7); onda(c, x, y, h * .4, (v - .12) / .7, '#ff3b30'); po(c, x, y, h * .3, v / .9);
    if (v < .75) pose(c, 'aterra', x + tr, y, h, { e: v < .12 ? .86 + v : 1 }); else if (v < 1.05) pose(c, 'pronto', x, y, h); else if (v < 1.9) pose(c, 'maos', x, y, h, { e: 1 + .02 * Math.sin(v * 9) }); else return true; return false;
  }
  /* despedida: agacha-se, salta e voa para longe. u de 0 a 1.9 s */
  function parte(c, x, y, h, W, H, u, t) {
    if (u < .3) { pose(c, 'agacha', x, y, h); return; } var v = u - .3; po(c, x, y, h * .3, v / .7); onda(c, x, y, h * .5, v / .5);
    if (v < .28) { pose(c, 'salta', x + W * .02 * v, y - h * 1.3 * v, h, { s: true }); return; } voo(c, function (q) { var k = Math.max(0, (q - .28) / 1.25); return [x + W * (.02 + (x > W * .5 ? .55 : .95) * k * k), y - h * .85 - H * .75 * k, 1 - .45 * k]; }, v, t, h, { q0: .28 });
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
  var MATA = { maiombe: { ceu: ['#f2c879', '#f6e3ae', '#8fc48a'], l: [['#86b06a', '#a2c67f'], ['#4a8a45', '#66a659'], ['#1f5230', '#2f6e3f']], sem: 40 } };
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
  function savana(c, W, H, noite) {
    c.drawImage(tela('kissama' + (noite ? 'n' : ''), W, H, function (x, w, h) {
      ceu(x, w, h, ['#4fb0e0', '#bfe4ee', '#ffe2a6', '#ffe2a6']); x.fillStyle = '#fff3c4'; if (!noite) circ(x, w * .86, h * .15, h * .06); x.fillStyle = '#9fb98a'; x.beginPath(); x.moveTo(0, h * .5); for (var i = 0; i <= 12; i++) x.lineTo(w * i / 12, h * (.47 - .035 * Math.sin(i * 1.7))); x.lineTo(w, h * .6); x.lineTo(0, h * .6); x.fill();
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

  /* o salvamento: v = segundos desde o início da cena (18 s). O Caçador Sombra e os capangas prendem os animais; o Pálankis aterra, trata deles e abre a jaula */
  var FC = [.63, .75, .86];
  function salva(c, W, H, v, t) {
    var tr = v > 4.15 && v < 4.5 ? Math.sin(v * 80) * H * .006 : 0; c.save(); c.translate(tr, tr * .6); savana(c, W, H);
    var g = H * .78, h = H * .27, hp = H * .47, hc = H * .4, cx = W * .17, solto = v > 9.5 ? 9.5 : 0, q, i, x, y, F = G.Passam.figura, X, o;
    function V(n, x, y, o) { EL.pinta(c, 'v', n, x, y, H * .42, o); } function K(n, x, y, o) { EL.pinta(c, 'c', n, x, y, hc, o); }
    function livre(i, x) { q = sv((v - 9.9 - i * .35) / 2); return [mix(cx + (i - .5) * h * .85 - h * .25, W * x, q), mix(g - h * .4, g + H * .012 * i, Math.min(1, q * 2.5)) - Math.abs(Math.sin(t * 6 + i)) * h * (q > 0 && q < 1 ? .18 : v > 12.4 ? .07 : 0), q]; }
    var L = [livre(0, .3), livre(1, .4)]; if (!solto) { F(c, 'zebra', L[0][0], L[0][1], h * .92, 1, Math.sin(t * 2) * .2); F(c, 'palanca', L[1][0], L[1][1], h * .92, -1, Math.sin(t * 2 + 1) * .2); } carrinha(c, cx, g, h, solto, v);
    // o caçador: manda, assusta-se, foge e tropeça na própria rede
    if (v < 3) V(v % 1.6 < .9 ? 'punho' : 'parado', W * .37, g - H * .005, { e: 1 + .012 * Math.sin(t * 8) }); else if (v < 4.2) V('mau', W * .37, g - H * .005); else if (v < 6) V('trava', W * (.37 - .02 * sv(v - 4.2)), g - H * .005, { d: -1 }); else if (v < 9.9) V(v < 8.4 ? 'espreita' : 'levanta', W * .34, g - H * .005); 
    // os capangas e o elefante bebé preso na rede
    var ve = v < 5.2, ex = W * .93 + (ve ? Math.sin(t * 9) * H * .004 : 0), eh = h * .8;
    function voaC(i, t0, x0, x1) { q = (v - t0) / .85; if (q < 1) { K('cai', mix(x0, x1, q), g - hc * .5 - Math.sin(q * Math.PI) * H * .26, { ar: true, r: q * 5.5 }); } else { x = x1; K('chao', x, g + H * (.012 * i), { d: i % 2 ? -1 : 1 }); po(c, x, g, h * .5, (q - 1) / .8); if (v < t0 + 4) tontos(c, x - h * .05, g - hc * .82, h * .15, t + i); } }
    if (v < 5.6) K(v > 3.4 ? 'para' : 'puxa', W * FC[1], g + H * .004, {}); else if (v >= 6.9) voaC(1, 6.9, W * .58, W * .8);
    if (v >= 5.6 && v < 6.9) { q = (v - 5.6) / 1.3; K(Math.floor(v * 6) % 2 ? 'corre' : 'correrede', mix(W * FC[1], W * .58, q), g - Math.abs(Math.sin(v * 12)) * H * .015, { d: -1 }); }
    elefante(c, v > 12.4 ? mix(W * .93, W * .56, sv((v - 12.4) / 1.8)) : ex, g + H * .01 - (v > 12.4 ? Math.abs(Math.sin(t * 5)) * h * .08 : 0), eh, -1, ve ? t * 4 : v > 12.4 && v < 14.2 ? t * 8 : t * 2, v > 8.4);
    if (v < 4.6) K(v > 3.4 ? 'espreita' : 'rede', W * FC[0], g + H * .014 - (v < 3.4 ? Math.abs(Math.sin(t * 5)) * H * .012 : 0), { d: v > 3.4 ? -1 : 1 }); else if (v < 5.4) { q = (v - 4.6) / .8; K('bate', mix(W * FC[0], W * .575, q), g + H * .014, { d: 1 }); } else voaC(0, 5.4, W * .575, W * .71);
    if (v < 4.6) K(v > 3.4 ? 'para' : 'bastao', W * .5, g + H * .02, { d: v > 3.4 ? -1 : 1 }); else if (v < 8.1) { q = sv((v - 4.6) / .6); K(v < 7.2 ? 'redes' : 'bate', mix(W * .5, W * .84, q), g + H * .02, { d: -1 }); } else voaC(2, 8.1, W * .84, W * .89);
    if (v > 3.3 && v < 4.4) for (i = 0; i < 3; i++) { c.fillStyle = '#d3202f'; c.font = '900 ' + Math.round(H * .08) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', W * [.37, .5, .63][i], g - hc * 1.12 - Math.abs(Math.sin(v * 8 + i)) * H * .015); }
    if (solto) { F(c, 'zebra', L[0][0], L[0][1], h * .98, 1, L[0][2] < 1 ? t * 11 : 0); F(c, 'palanca', L[1][0], L[1][1], h * 1.05, 1, L[1][2] < 1 ? t * 11 : 0); }
    if (v >= 9.9) { q = (v - 9.9) / 1.7; if (q < 1) V('corre' + Math.floor(v * 7) % 2, mix(W * .34, W * .66, q), g + H * .035 - Math.abs(Math.sin(v * 11)) * H * .015); else if (v < 12.1) { q = (v - 11.6) / .5; V('mergulha', mix(W * .66, W * .72, q), g - H * .16 + H * .1 * q, { ar: true, r: q * .35 }); } else { po(c, W * .74, g + H * .035, h * .6, (v - 12.1) / .8); if (v < 12.7) V('chao', W * .74, g + H * .035, { s: true }); else { V('sentado', W * .74, g + H * .035); q = lim((v - 12.9) / .8, 0, 1); for (i = 0; i < 4 * q; i++) { c.strokeStyle = i % 2 ? '#4d8a35' : '#6faa45'; c.lineWidth = H * .011; c.beginPath(); c.ellipse(W * .74 - H * .015, g - H * .045 - i * H * .03, H * .1, H * .022, .08, 0, PI2); c.stroke(); } } } }
    // o herói
    if (v > 2.9 && v < 4.15) { q = lim((v - 2.9) / 1.25, 0, 1); c.fillStyle = 'rgba(0,0,0,' + .3 * q + ')'; elip(c, mix(W * .1, W * .47, q), g + H * .02, hp * .3 * q, hp * .04 * q); voo(c, function (z) { var k = lim((z - 2.9) / 1.25, 0, 1); return [mix(-W * .12, W * .47, k), mix(-H * .2, g - hp * .4, k * k), mix(.5, 1, k)]; }, v, t, hp, { q0: 2.9 }); }
    X = W * .47; if (v >= 4.15) { onda(c, X, g + H * .02, hp * .55, (v - 4.15) / .7); po(c, X, g + H * .02, hp * .3, (v - 4.15) / .9); } o = g + H * .02;
    if (v >= 4.15 && v < 4.85) pose(c, 'aterra', X, o, hp); else if (v >= 4.85 && v < 5.25) pose(c, 'pronto', X, o, hp); else if (v >= 5.25 && v < 5.85) pose(c, 'pontape', X + W * .03, o - H * .05, hp, { s: true }); else if (v >= 5.85 && v < 6.6) pose(c, 'guarda', X, o, hp); else if (v >= 6.6 && v < 7.3) { q = (v - 6.6) / .7; pose(c, q < .3 ? 'salta' : 'pontape', X + W * .03 * q, o - Math.sin(q * Math.PI) * H * .14, hp, { s: true }); } else if (v >= 7.3 && v < 7.75) pose(c, 'cruza', X, o, hp); else if (v >= 7.75 && v < 8.6) pose(c, 'espada', X, o, hp);
    if (v > 7.8 && v < 8.5) { q = (v - 7.8) / .7; c.save(); c.globalAlpha = 1 - q; for (i = 0; i < 3; i++) { c.strokeStyle = ['#fff', '#FFD400', '#7dff9a'][i]; c.lineWidth = H * (.03 - i * .007); c.lineCap = 'round'; c.beginPath(); c.arc(mix(X, W * .86, q), o - hp * .5, H * (.2 + i * .03), -1.1, 1.1); c.stroke(); } c.restore(); }
    [[5.35, X + W * .1, o - hp * .42, 'PUM!'], [6.85, X + W * .12, o - hp * .55, 'TUMBA!'], [8.15, W * .85, o - hp * .5, 'ZÁS!']].forEach(function (z) { q = v - z[0]; if (q > 0 && q < .55) estrela(c, z[1], z[2], H * .085, sv(q * 7) * (q > .4 ? 1 - (q - .4) * 6 : 1), z[3]); });
    if (v >= 8.6 && v < 9.2) { q = (v - 8.6) / .6; pose(c, 'salta2', mix(X, cx + W * .19, q), o - Math.sin(q * Math.PI) * H * .22, hp, { s: true, d: -1 }); } else if (v >= 9.2 && v < 10.6) pose(c, 'espada2', cx + W * .19, o, hp); 
    if (v > 9.4 && v < 9.8) { q = (v - 9.4) / .4; c.save(); c.globalAlpha = 1 - q; lin(c, [cx + W * .14, o - hp * 1.05, cx - W * .1 * q, o - hp * .35], H * .02 * (1 - q * .5), '#fff6b0'); c.restore(); }
    if (v > 9.4 && v < 11.4) estrela(c, cx + W * .02, g - h * 1.5, H * .13, sv((v - 9.4) * 5) * (v > 11 ? 1 - (v - 11) * 2.5 : 1), 'LIVRES!');
    if (v >= 10.6 && v < 11.1) { q = (v - 10.6) / .5; pose(c, 'voo', mix(cx + W * .19, W * .5, q), o - Math.sin(q * Math.PI) * H * .12, hp, { s: true }); } else if (v >= 11.1 && v < 12.4) pose(c, 'maos', W * .5, o, hp); else if (v >= 12.4 && v < 15.4) gesto(c, W * .5, o, hp, t, { g: v < 14 ? 'coracao' : 'forca' }); else if (v >= 15.4) parte(c, W * .5, o, hp, W, H, v - 15.4, t);
    if (v > 12.4) for (i = 0; i < 9; i++) { q = (v * .4 + acaso(i)) % 1; c.globalAlpha = 1 - q; coracao(c, W * (.26 + acaso(i + 9) * .36), g - h * .9 - q * H * .22, H * .013 * (1 + acaso(i))); } c.globalAlpha = 1; c.restore();
  }

  /* ---------- o filme ---------- */
  var CENAS = [[0, 'casa', 'Floresta do Maiombe', 'Cabinda, a casa do Pálankis'], [7.5, 'mar', 'Oceano Atlântico', 'A caminho do Sul'], [11.4, 'kalandula', 'Quedas de Kalandula', 'Malanje'], [14.8, 'pungo', 'Pedras Negras', 'Malanje'], [18.1, 'tundavala', 'Fenda da Tundavala', 'Huíla'], [21.3, 'namibe', 'Deserto do Namibe', 'Namibe'], [24.9, 'kissama', 'Parque da Kissama', 'Icolo e Bengo'], [42.9, 'leba', 'Serra da Leba', 'Huíla']], FIM = 50.2;
  var LETRA = [[5.8, 7.7, 'De Norte a Sul'], [8, 11.2, 'já não há quem o para'], [11.5, 14.7, 'De Cabinda ao Cunene'], [14.9, 17.8, 'o céu não se cala'], [18.2, 21.1, 'Do Maiombe à Kissama'], [21.4, 24.1, 'do Namibe ao Iona'], [25.5, 28.5, 'Ninguém estraga aquilo'], [28.5, 31.5, 'que ele guarda e apaixona'], [33.1, 36.3, 'Pálankis, Pálankis'], [36.4, 39.9, 'O nosso herói é o som que não cai'], [40.1, 43.2, 'Salvando o mundo num bater de asas'], [43.3, 46.4, 'A natureza é luz'], [46.6, 48.8, 'É casa, é paz']];
  /* passagem de cenário: o logotipo atravessa o ecrã à frente de tudo; k vai de 0 a 1 e a .5 está tudo tapado */
  function passa(c, W, H, k, logo) {
    if (k <= 0 || k >= 1) return; var x = mix(-W * 1.45, W * 1.45, k), w, h; c.save(); c.translate(x, 0); [['#FFD400', -W * .09], ['#ff4f93', -W * .045], ['#12060c', 0]].forEach(function (f, i) { c.fillStyle = f[0]; var a = W * (.09 - i * .045); pol(c, [-a - W * .06, 0, W + a + W * .12, 0, W + a, H, -a - W * .18, H]); }); if (logo && logo.width) { h = H * .5; w = h * logo.width / logo.height; if (w > W * .6) { w = W * .6; h = w * logo.height / logo.width; } c.drawImage(logo, W / 2 - w / 2, H / 2 - h / 2, w, h); } c.restore();
  }
  function lugar(c, W, H, nome, q, d) { var z = 1.28, k = lim(q / d, 0, 1); c.drawImage(C.fundo(nome, W, H), -W * (z - 1) * k, -H * (z - 1) * (.5 + .2 * Math.sin(k * 3)), W * z, H * z); }
  function filme(c, W, H, u, t, logo) {
    var i = 0, n, q, d, s = H * .084, x, y, F = G.Passam.figura; while (i < CENAS.length - 1 && u >= CENAS[i + 1][0]) i++; n = CENAS[i][1]; q = u - CENAS[i][0]; d = (i < CENAS.length - 1 ? CENAS[i + 1][0] : FIM) - CENAS[i][0];
    var hp = H * .46, w, R, f, o, ic = i;
    if (n === 'casa') { // acena, salta do chão, dá uma volta no ar e segue viagem
      mata(c, W, H, 'maiombe', Math.max(0, q - 2.6) * 1.4); gorila(c, W * .8, H * .75, H * .26, t); F(c, 'aves', W * (.2 + q * .09), H * .16, H * .1, 1, t * 6); papagaio(c, W * (1.1 - q * .13), H * (.17 + .03 * Math.sin(t * 2)), H * .05, t); papagaio(c, W * (1.25 - q * .13), H * (.24 + .03 * Math.sin(t * 2 + 1)), H * .04, t + 1); x = W * .36; y = H * .78; if (G.Entrada) G.Entrada.arvore(c, x - W * .11 * Math.max(0, q - 2.6) * 1.4, H * .75, H * .62, H, 1, 0, t);
      if (q < 1.7) gesto(c, x, y, hp, t, { g: 'aceno' }); else if (q < 2.1) pose(c, 'agacha', x, y, hp); else if (q < 2.6) { pose(c, 'salta', x, y - H * .55 * (q - 2.1), hp, { s: true }); } else voo(c, function (z) { z -= 2.6; R = H * .11; var a = Math.min(PI2, z * 3.4); return [x + W * (.03 * z + .034 * z * z) + R * Math.sin(a), y - H * .4 + R * .8 * (Math.cos(a) - 1), 1]; }, q, t, hp, { q0: 2.6 }); po(c, x, y, hp * .3, (q - 2.1) / .8, '#d9e8b8'); onda(c, x, y, hp * .5, (q - 2.1) / .6);
    } else if (n === 'mar') { // rente à água, a levantar espuma
      mar(c, W, H, q); f = function (z) { return [W * (-.12 + z * .32), H * (.5 + .11 * Math.sin(z * 2.1 + .3)), 1]; }; w = f(q); for (i = 0; i < 16; i++) { x = f(q - i * .05); R = Math.max(0, 1 - (H * .74 - x[1]) / (H * .3)); c.fillStyle = 'rgba(255,255,255,' + (.75 * R * (1 - i / 16)) + ')'; elip(c, x[0] - H * .05, H * .72 + (i % 3) * H * .008, H * (.02 + i * .004), H * .008); circ(c, x[0] - H * .04 + acaso(i) * H * .05, H * .71 - Math.abs(Math.sin(i * 1.7)) * H * .1 * (1 - i / 16), H * .007); } voo(c, f, q, t, hp); F(c, 'gaivotas', W * (.12 + q * .1), H * .2, H * .11, 1, t * 6);
    } else if (n === 'kissama') salva(c, W, H, q, t);
    else {
      lugar(c, W, H, n, q, d); w = q / d; F(c, 'aves', W * (.1 + q * .11), H * .2, H * .11, 1, t * 6);
      if (n === 'kalandula') voo(c, function (z) { z /= d; return [W * (1.02 - .95 * z + .1 * Math.sin(z * 5)), H * (.2 + .42 * z - .16 * Math.sin(z * 6)), .22 + 1.15 * z * z]; }, q, t, hp, { vira: true }); // nasce lá ao fundo e passa pela câmara
      else if (n === 'pungo') { o = 1.13; i = Math.floor(q / o); R = (q % o) / o; x = W * (-.06 + .4 * (i + R)); y = H * .8 - Math.sin(R * Math.PI) * H * .3; pose(c, R < .3 ? 'salta' : R < .72 ? 'voo' : 'salta2', x, y, hp, { s: true }); c.fillStyle = 'rgba(0,0,0,.25)'; elip(c, x, H * .81, hp * .24 * (1 - .5 * Math.sin(R * Math.PI)), hp * .03); if (i) { po(c, W * (-.06 + .4 * i), H * .81, hp * .28, R * 1.6, '#c9c2b4'); onda(c, W * (-.06 + .4 * i), H * .81, hp * .45, R * 2); } } // aos saltos por cima das pedras
      else if (n === 'tundavala') { if (q < 1.15) { R = q / 1.15; for (i = 0; i < 7; i++) lin(c, [W * (.18 + i * .045), H * (-.1 + R * .5 - acaso(i) * .2), W * (.18 + i * .045), H * (.02 + R * .5 - acaso(i) * .2)], H * .004, 'rgba(255,255,255,.6)'); pose(c, 'cai', W * (.26 + .06 * R), H * (-.2 + .72 * R * R + .1 * R), hp, { ar: true, r: R * 6.283 }); } else voo(c, function (z) { z = (z - 1.15) / 2.05; return [W * (.32 + .85 * z * (.4 + .6 * z)), H * (.62 + .22 * Math.sin(z * 3.1) - .75 * z * z), 1]; }, q, t, hp, { q0: 1.15 }); } // mergulha na fenda e volta a subir
      else if (n === 'namibe') { F(c, 'orix', W * (-.1 + q * .3), H * .73, H * .25, 1, t * 12); F(c, 'avestruz', W * (-.3 + q * .32), H * .75, H * .27, 1, t * 12); o = .52; R = (q % o) / o; x = W * (-.05 + q * .31); y = H * .84 - Math.sin(R * Math.PI) * H * .07; for (i = 0; i < 5; i++) po(c, x - W * (.05 + i * .045), H * .84, hp * .13, (q * 2.4 + i * .2) % 1, '#efd09a'); pose(c, Math.floor(q / o) % 2 ? 'salta2' : 'voo', x, y, hp, { s: true }); F(c, 'orix', W * (-.24 + q * .33), H * .9, H * .28, 1, t * 12 + 1); } // corre com os animais do deserto
      else { voo(c, function (z) { z /= d; return [W * (-.05 + 1.05 * z), H * (.55 - .34 * Math.sin(z * 2.6) + .1 * Math.sin(z * 9)), 1.05 - .62 * z]; }, q, t, hp); F(c, 'aves', W * (-.08 + w * .72), H * .36, H * .12, 1, t * 6 + 1); }
    } i = ic;
        if (q > .4 && q < 4.2 || n === 'kissama' && q < 5) { var e = Math.min(1, (q - .4) * 3); c.save(); c.globalAlpha = Math.max(0, e); c.fillStyle = 'rgba(18,6,12,.78)'; c.font = '900 ' + Math.round(H * .046) + 'px "Segoe UI",system-ui,Roboto,Arial,sans-serif'; var w1 = c.measureText(CENAS[i][2]).width; c.fillRect(W * .03, H * .045, w1 + H * .06, H * .115); c.fillStyle = '#FFD400'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(CENAS[i][2], W * .03 + H * .03, H * .085); c.fillStyle = '#fff'; c.font = '700 ' + Math.round(H * .027) + 'px "Segoe UI",system-ui,Roboto,Arial,sans-serif'; c.fillText(CENAS[i][3], W * .03 + H * .03, H * .132); c.restore(); }
    karaoke(c, W, H, u, t);
    CENAS.forEach(function (z, k) { passa(c, W, H, (u - z[0]) / .9 + .5, logo); }); passa(c, W, H, (u - FIM) / .9 + .5, logo);
  }
  /* papagaio-cinzento de cauda vermelha, que vive no Maiombe */
  function papagaio(c, x, y, s, t) { var a = Math.sin(t * 9) * .9; c.save(); c.translate(x, y); c.scale(-s, s); c.fillStyle = '#c4161f'; pol(c, [-.5, .05, -1.2, .3, -1.15, .02]); c.fillStyle = '#9aa1a9'; elip(c, 0, 0, .62, .27, -.12); circ(c, .62, -.18, .22); c.fillStyle = '#17171d'; pol(c, [.8, -.26, 1.04, -.12, .82, -.04]); c.fillStyle = '#fff'; circ(c, .68, -.22, .07); c.fillStyle = '#17171d'; circ(c, .7, -.22, .035); c.fillStyle = '#7d858e'; pol(c, [.3, -.08, -.35, -.02, -.35, -.2 - a * .9]); c.fillStyle = '#5d656e'; pol(c, [.2, -.08, -.4, 0, -.65, -.1 - a * 1.25]); c.restore(); }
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
  carrega(); EL.carrega(['p', 'v', 'c']);
  G.Palankis = { chega: chega, parte: parte, voo: voo, pose: pose, arte: { mata: mata, savana: savana, mar: mar, imbondeiro: imbondeiro, elefante: elefante, gorila: gorila, papagaio: papagaio, carrinha: carrinha, estrela: estrela, tontos: tontos, coracao: coracao, po: po, onda: onda, palmeira: palmeira, copas: copas, tela: tela, ceu: ceu }, voa: voa, pe: pe, gesto: gesto, filme: filme, passa: passa, fim: FIM, musica: { k: 'palankis', t: 'Pálankis', u: 'musica/palankis.mp3', local: true }, limpa: function () { cache = {}; } };
})(this);
