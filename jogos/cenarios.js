/* FF JOGOS · cenários e bonecos, tudo desenhado em código (sem imagens para descarregar) */
(function (G) {
  'use strict';
  var PI2 = Math.PI * 2, CHAO = .88, HOR = .62;
  function alea(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function deg(c, x0, y0, x1, y1, cs) { var g = c.createLinearGradient(x0, y0, x1, y1), i; for (i = 0; i < cs.length; i++) g.addColorStop(i / (cs.length - 1), cs[i]); return g; }
  function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, PI2); c.fill(); }
  function poli(c, ps) { c.beginPath(); for (var i = 0; i < ps.length; i++) { if (i) c.lineTo(ps[i][0], ps[i][1]); else c.moveTo(ps[i][0], ps[i][1]); } c.closePath(); c.fill(); }
  /* barra de triângulos inspirada nos panos angolanos: assinatura do palco */
  function pano(c, x, y, w, h, cs) {
    var n = Math.max(6, Math.round(w / h / 1.1)), l = w / n, i; c.fillStyle = cs[0]; c.fillRect(x, y, w, h);
    for (i = 0; i < n; i++) {
      c.fillStyle = cs[1 + i % (cs.length - 1)]; poli(c, [[x + i * l, y + h], [x + (i + .5) * l, y], [x + (i + 1) * l, y + h]]);
      c.fillStyle = cs[0]; poli(c, [[x + (i + .28) * l, y + h], [x + (i + .5) * l, y + h * .45], [x + (i + .72) * l, y + h]]);
    }
  }
  var PINTA = {
    palco: function (c, W, H) {
      c.fillStyle = deg(c, 0, 0, 0, H * HOR, ['#1b0613', '#5a1038', '#a51d5e']); c.fillRect(0, 0, W, H);
      var i, x, n = 14; // cortina
      for (i = 0; i < n; i++) { x = i / n * W; c.fillStyle = deg(c, x, 0, x + W / n, 0, ['rgba(0,0,0,.38)', 'rgba(255,120,170,.13)', 'rgba(0,0,0,.38)']); c.fillRect(x, 0, W / n + 1, H * .7); }
      c.fillStyle = deg(c, 0, H * .68, 0, H, ['#3a1420', '#1a080e']); c.fillRect(0, H * .68, W, H);
      c.strokeStyle = 'rgba(255,170,120,.16)'; c.lineWidth = H * .002;
      for (i = -14; i <= 14; i++) { c.beginPath(); c.moveTo(W / 2 + i * W * .05, H * .68); c.lineTo(W / 2 + i * W * .13, H); c.stroke(); }
      pano(c, 0, H * .945, W, H * .055, ['#12060c', '#ff4f93', '#FFD400', '#fff3dc', '#d3202f']);
      c.fillStyle = '#0c0408'; c.fillRect(0, 0, W, H * .035); for (i = 0; i < 9; i++) { x = (i + .5) / 9 * W; c.fillStyle = '#0c0408'; c.fillRect(x - H * .018, H * .03, H * .036, H * .035); c.fillStyle = i % 2 ? '#FFD400' : '#ff9ac2'; circ(c, x, H * .068, H * .013); }
    },
    praia: function (c, W, H) {
      c.fillStyle = deg(c, 0, 0, 0, H * .6, ['#38205e', '#c2415f', '#ff9a4d', '#ffd98a']); c.fillRect(0, 0, W, H);
      c.fillStyle = '#fff0b8'; circ(c, W * .68, H * .5, H * .1);
      c.fillStyle = deg(c, 0, H * .56, 0, H * .72, ['#e08a5a', '#1f6d86', '#134c66']); c.fillRect(0, H * .56, W, H * .2);
      var r = alea(5), i, x; c.fillStyle = 'rgba(255,240,190,.5)'; for (i = 0; i < 40; i++) c.fillRect(W * .68 + (r() - .5) * W * .3 * (i / 40 + .2), H * (.565 + i * .0036), W * (.01 + r() * .03), H * .002);
      // a baía ao fundo
      c.fillStyle = '#5b2a4c'; for (i = 0; i < 26; i++) { x = i / 26 * W * .52; c.fillRect(x, H * (.56 - .02 - r() * .13), W * .017, H * .16); } c.fillStyle = 'rgba(255,220,120,.75)'; for (i = 0; i < 60; i++) c.fillRect(r() * W * .51, H * (.5 + r() * .055), W * .0022, H * .004);
      c.fillStyle = deg(c, 0, H * .7, 0, H, ['#f1c27a', '#c98a4b']); c.beginPath(); c.moveTo(0, H * .73); c.quadraticCurveTo(W * .5, H * .69, W, H * .74); c.lineTo(W, H); c.lineTo(0, H); c.fill();
      palmeira(c, W * .07, H * .82, H * .62, 1); palmeira(c, W * .95, H * .8, H * .5, -1);
    },
    rua: function (c, W, H) {
      c.fillStyle = deg(c, 0, 0, 0, H * .7, ['#0d1436', '#33256b', '#7a3a78']); c.fillRect(0, 0, W, H);
      var r = alea(9), i, x = 0, w, h, cs = ['#e86a4a', '#2f9e8f', '#f2b134', '#c94f7c', '#4c78c9', '#e3d3b4'], j;
      for (i = 0; i < 70; i++) { c.fillStyle = 'rgba(255,255,255,' + (.2 + r() * .6) + ')'; c.fillRect(r() * W, r() * H * .35, 2, 2); }
      for (i = 0; x < W; i++) {
        w = W * (.13 + r() * .07); h = H * (.2 + r() * .14); c.fillStyle = cs[i % 6]; c.fillRect(x, H * .72 - h, w - 2, h);
        c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x, H * .72 - h, w - 2, H * .018); c.fillStyle = '#2a1626'; c.fillRect(x + w * .62, H * .72 - H * .14, w * .22, H * .14);
        c.fillStyle = '#ffe08a'; c.fillRect(x + w * .14, H * .72 - H * .13, w * .28, H * .065); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(x + w * .275, H * .72 - H * .13, w * .012, H * .065); x += w;
      }
      c.fillStyle = deg(c, 0, H * .72, 0, H, ['#a9643f', '#6b3a27']); c.fillRect(0, H * .72, W, H);
      for (j = 0; j < 3; j++) { // bandeirolas
        var y0 = H * (.07 + j * .1), n = 22; c.strokeStyle = '#f5e6cf'; c.lineWidth = H * .002; c.beginPath();
        for (i = 0; i <= n; i++) { var bx = i / n * W, by = y0 + Math.sin(i / n * Math.PI) * H * .07; if (i) c.lineTo(bx, by); else c.moveTo(bx, by); } c.stroke();
        for (i = 0; i < n; i++) { var a = (i + .5) / n, px = a * W, py = y0 + Math.sin(a * Math.PI) * H * .07; c.fillStyle = cs[(i + j) % 6]; poli(c, [[px - W * .012, py], [px + W * .012, py], [px, py + H * .04]]); }
      }
      caixa(c, W * .03, H * .86, H * .26); caixa(c, W * .97 - H * .15, H * .86, H * .26);
    },
    ceu: function (c, W, H) {
      c.fillStyle = deg(c, 0, 0, 0, H * .8, ['#2f8fe0', '#8fd0f5', '#e2f6ff']); c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(255,255,255,.9)'; var r = alea(3), i, j, x, y, s;
      for (i = 0; i < 6; i++) { x = (i + r() * .6) / 6 * W; y = H * (.12 + r() * .3); s = H * (.03 + r() * .025); for (j = 0; j < 5; j++) circ(c, x + (j - 2) * s * 1.05, y - (j === 2 ? s * .7 : j % 2 ? s * .4 : 0), s * (j === 2 ? 1.2 : .9)); c.fillRect(x - s * 2.1, y, s * 4.2, s * .85); }
      c.fillStyle = '#6fc06a'; c.beginPath(); c.moveTo(0, H * .7); c.quadraticCurveTo(W * .25, H * .55, W * .55, H * .7); c.quadraticCurveTo(W * .8, H * .58, W, H * .68); c.lineTo(W, H); c.lineTo(0, H); c.fill();
      c.fillStyle = deg(c, 0, H * .7, 0, H, ['#4fae52', '#2b7a3a']); c.beginPath(); c.moveTo(0, H * .74); c.quadraticCurveTo(W * .5, H * .69, W, H * .75); c.lineTo(W, H); c.lineTo(0, H); c.fill();
      for (i = 0; i < 40; i++) { x = r() * W; y = H * (.78 + r() * .2); c.fillStyle = ['#fff', '#FFD400', '#ff7fb0'][i % 3]; circ(c, x, y, H * .005); }
    },
    espaco: function (c, W, H) {
      c.fillStyle = deg(c, 0, 0, W, H, ['#060418', '#1a0f45', '#3a1259']); c.fillRect(0, 0, W, H); var r = alea(21), i;
      for (i = 0; i < 160; i++) { c.fillStyle = 'rgba(255,255,255,' + (.25 + r() * .75) + ')'; circ(c, r() * W, r() * H * .7, H * (.001 + r() * .002)); }
      c.fillStyle = deg(c, W * .1, H * .1, W * .25, H * .4, ['#ffb25a', '#d8436f']); circ(c, W * .17, H * .25, H * .12); c.strokeStyle = 'rgba(255,220,170,.8)'; c.lineWidth = H * .012; c.beginPath(); c.ellipse(W * .17, H * .25, H * .2, H * .045, -.35, 0, PI2); c.stroke();
      c.fillStyle = '#7fd0ff'; circ(c, W * .85, H * .16, H * .05);
      c.fillStyle = deg(c, 0, H * .7, 0, H, ['#8d86b8', '#4b4478']); c.beginPath(); c.moveTo(0, H * .76); c.quadraticCurveTo(W * .5, H * .66, W, H * .76); c.lineTo(W, H); c.lineTo(0, H); c.fill();
      c.fillStyle = 'rgba(40,34,80,.45)'; for (i = 0; i < 9; i++) { c.beginPath(); c.ellipse(r() * W, H * (.8 + r() * .18), H * (.03 + r() * .05), H * .014, 0, 0, PI2); c.fill(); }
    },
    pedreira: function (c, W, H) {
      c.fillStyle = deg(c, 0, 0, 0, H * HOR, ['#f08a4b', '#ffc77a', '#ffe9bd']); c.fillRect(0, 0, W, H);
      c.fillStyle = '#c56b45'; poli(c, [[0, H * .3], [W * .12, H * .22], [W * .2, H * .4], [W * .34, H * .45], [W * .44, H * .62], [0, H * .62]]); poli(c, [[W, H * .24], [W * .86, H * .2], [W * .78, H * .38], [W * .66, H * .44], [W * .56, H * .62], [W, H * .62]]);
      c.fillStyle = '#8e4632'; poli(c, [[0, H * .42], [W * .1, H * .4], [W * .22, H * .55], [W * .3, H * .62], [0, H * .62]]); poli(c, [[W, H * .4], [W * .9, H * .42], [W * .8, H * .54], [W * .7, H * .62], [W, H * .62]]);
      c.fillStyle = deg(c, 0, H * .62, 0, H, ['#c98452', '#8a4c30']); c.fillRect(0, H * .62, W, H);
      var i; c.strokeStyle = 'rgba(70,30,15,.28)'; c.lineWidth = H * .003; for (i = 1; i < 8; i++) { var y = H * (.62 + .38 * i * i / 49); c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    }
  };
  function palmeira(c, x, y, h, d) {
    c.strokeStyle = '#4a2433'; c.lineWidth = h * .035; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + d * h * .02, y - h * .5, x + d * h * .14, y - h); c.stroke();
    c.lineWidth = h * .03; for (var i = 0; i < 7; i++) { var a = Math.PI * (1.0 + i / 6), tx = x + d * h * .14, ty = y - h; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx + Math.cos(a) * h * .22, ty + Math.sin(a) * h * .2 - h * .05, tx + Math.cos(a) * h * .36, ty + Math.sin(a) * h * .1 + h * .1); c.stroke(); }
  }
  function caixa(c, x, y, h) { c.fillStyle = '#17121c'; c.fillRect(x, y - h, h * .58, h); c.fillStyle = '#39313f'; circ(c, x + h * .29, y - h * .3, h * .22); circ(c, x + h * .29, y - h * .75, h * .13); c.fillStyle = '#0b080d'; circ(c, x + h * .29, y - h * .3, h * .1); circ(c, x + h * .29, y - h * .75, h * .05); }

  var cache = {};
  function fundo(nome, W, H) {
    var ch = nome + W + 'x' + H; if (cache[ch]) return cache[ch];
    var v = document.createElement('canvas'); v.width = W; v.height = H; (PINTA[nome] || PINTA.palco)(v.getContext('2d'), W, H); cache[ch] = v; return v;
  }
  /* o que mexe em cada cenário */
  function anima(c, nome, W, H, t, pulso) {
    var i, x, a;
    if (nome === 'palco' || nome === 'rua') {
      var cs = ['255,79,147', '255,212,0', '120,200,255', '127,227,138'];
      for (i = 0; i < 4; i++) {
        x = W * (.14 + i * .24); a = Math.sin(t * (.5 + i * .13) + i * 1.7) * W * .16;
        c.fillStyle = 'rgba(' + cs[i] + ',' + (.09 + .1 * pulso) + ')'; poli(c, [[x - 6, H * .06], [x + 6, H * .06], [x + a + W * .1, H * .93], [x + a - W * .1, H * .93]]);
        c.fillStyle = 'rgba(' + cs[i] + ',.16)'; c.beginPath(); c.ellipse(x + a, H * .92, W * .1, H * .025, 0, 0, PI2); c.fill();
      }
    } else if (nome === 'praia') {
      c.strokeStyle = 'rgba(255,245,215,.55)'; c.lineWidth = H * .004; for (i = 0; i < 3; i++) { var y = H * (.69 + i * .012) + Math.sin(t + i) * H * .005; c.beginPath(); for (x = 0; x <= W; x += W / 24) c.lineTo(x, y + Math.sin(x / W * 14 + t * 1.4 + i) * H * .004); c.stroke(); }
    } else if (nome === 'espaco') {
      a = (t % 5) / 5; if (a < .25) { c.strokeStyle = 'rgba(255,255,255,' + (1 - a * 4) + ')'; c.lineWidth = 3; x = W * (.3 + a * 2); c.beginPath(); c.moveTo(x, H * (.05 + a)); c.lineTo(x - W * .06, H * (.02 + a)); c.stroke(); }
    }
  }

  /* ---------- bonecos ---------- */
  function traco(c, ps, w, cor) { c.strokeStyle = cor; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (var i = 0; i < ps.length; i++) { if (i) c.lineTo(ps[i][0], ps[i][1]); else c.moveTo(ps[i][0], ps[i][1]); } c.stroke(); }
  function escuro(h, f) { var n = parseInt(h.slice(1), 16); f = f || 1; return 'rgb(' + Math.round((n >> 16) * f) + ',' + Math.round((n >> 8 & 255) * f) + ',' + Math.round((n & 255) * f) + ')'; }
  var CALCA = ['#22305e', '#3b2352', '#1d4a45', '#5a2a1c', '#2e2e38', '#4a1f3a'], PELE = ['#8a5232', '#6d3d24', '#a4683f', '#593019', '#7b4629', '#94592f'];
  /* P: 15 pontos em píxeis; s: tamanho do tronco em píxeis; o:{estilo,cor,n,veste,feliz} */
  function boneco(c, P, s, o) {
    if (o.estilo === 'fantasia' && G.CorposFoto) { var np = G.CorposFoto.desenha(c, P, s, o); if (np) return np; }
    var cor = o.cor, i = o.n || 0, om = [(P[3][0] + P[4][0]) / 2, (P[3][1] + P[4][1]) / 2], an = [(P[9][0] + P[10][0]) / 2, (P[9][1] + P[10][1]) / 2];
    var ca = [(P[1][0] + P[2][0]) / 2, (P[1][1] + P[2][1]) / 2], r = s * .36, incl = Math.atan2(ca[0] - om[0], om[1] - ca[1]) * .8;
    // a cabeça nunca se separa do pescoço
    var d = Math.hypot(ca[0] - om[0], ca[1] - om[1]) || 1, alvo = Math.max(s * .5, Math.min(s * .72, d)); ca = [om[0] + (ca[0] - om[0]) / d * alvo, om[1] + (ca[1] - om[1]) / d * alvo];
    var pE = [P[9], P[11], P[13]], pD = [P[10], P[12], P[14]], bE = [P[3], P[5], P[7]], bD = [P[4], P[6], P[8]];
    if (o.estilo === 'risco') {
      var ls = [pE, pD, bE, bD, [P[3], P[4], P[10], P[9], P[3]], [om, ca]], j, v, ws = [[s * .22, .16], [s * .12, .35], [s * .05, 1]];
      for (v = 0; v < 3; v++) { c.globalAlpha = ws[v][1]; for (j = 0; j < 5; j++) traco(c, ls[j], ws[v][0], v === 2 ? '#fff' : cor); c.strokeStyle = v === 2 ? '#fff' : cor; c.lineWidth = ws[v][0]; c.beginPath(); c.arc(ca[0], ca[1], r * .9, 0, PI2); c.stroke(); }
      c.globalAlpha = 1; c.fillStyle = cor; [7, 8, 13, 14].forEach(function (q) { circ(c, P[q][0], P[q][1], s * .09); }); return;
    }
    if (o.estilo === 'sombra') {
      var passa = [[s * .1, cor], [0, '#0d0610']], k;
      for (k = 0; k < 2; k++) {
        var e = passa[k][0], q2 = passa[k][1]; traco(c, pE, s * .27 + e, q2); traco(c, pD, s * .27 + e, q2); traco(c, bE, s * .19 + e, q2); traco(c, bD, s * .19 + e, q2);
        traco(c, [om, ca], s * .22 + e, q2); c.fillStyle = q2; tronco(c, P, s * .3 + e, q2); circ(c, ca[0], ca[1], r * .92 + e / 2); circ(c, P[7][0], P[7][1], s * .12 + e / 2); circ(c, P[8][0], P[8][1], s * .12 + e / 2);
        pe(c, P, s, q2, e);
      } return;
    }
    // com roupa da pessoa: v = {j: cara, b: camisola, r: [camisola, manga, antebraço, coxa, canela, pele]}
    var F = o.estilo === 'fantasia' && o.fato && G.Fatos ? G.Fatos.def[o.fato] : null, foto = (F || o.estilo === 'rosto') && o.veste ? o.veste.j : null, v = o.estilo === 'rosto' ? o.veste : null, r0 = v ? v.r : [], pl = r0[5] || PELE[i % 6], cl = r0[3] || CALCA[i % 6], can = r0[4] || cl, cam = r0[0] || cor, man = r0[1] || (v ? cam : cor), ant = r0[2] || pl;
    var gp = 1, ang = Math.atan2(P[3][1] - P[4][1], P[3][0] - P[4][0]); if (Math.abs(ang) > 1.2) ang = 0;
    if (F) {
      pl = F.pele || (o.veste && o.veste.r[5]) || pl; cl = F.cl || pl; can = F.can || pl; cam = F.cam || pl; man = F.man || pl; ant = F.ant || pl; gp = F.perna || 1;
      if (F.capa) { c.fillStyle = F.capa; c.beginPath(); c.moveTo(P[3][0], P[3][1]); c.lineTo(P[4][0], P[4][1]); var ba = Math.sin((o.t || 0) * 5) * s * .12, mx = an[0]; c.lineTo(mx - s * .75 + ba, an[1] + s * 1.05); c.quadraticCurveTo(mx + ba, an[1] + s * 1.25, mx + s * .75 + ba, an[1] + s * 1.05); c.closePath(); c.fill(); }
    }
    pe(c, P, s * (F && F.peG || 1), F ? (F.pe || pl) : '#f7f1e6', s * .02);
    [[pD, .85], [pE, 1]].forEach(function (z) { traco(c, [z[0][1], z[0][2]], s * .23 * gp, escuro(can, z[1])); traco(c, [z[0][0], z[0][1]], s * .28 * gp, escuro(cl, z[1])); });
    traco(c, [om, [ca[0], ca[1] + r * .5]], s * .2, escuro(pl, .9));
    tronco(c, P, s * .3, cam);
    var lar = Math.hypot(P[3][0] - P[4][0], P[3][1] - P[4][1]);
    if (v && v.b && lar > s * .28) { // cola a camisola verdadeira no tronco do boneco
      c.save(); c.beginPath(); var g = s * .14, sx = P[3][0] > P[4][0] ? 1 : -1; c.moveTo(P[3][0] + sx * g, P[3][1] - g * .5); c.lineTo(P[4][0] - sx * g, P[4][1] - g * .5); c.lineTo(P[10][0] - sx * g, P[10][1] + g); c.lineTo(P[9][0] + sx * g, P[9][1] + g); c.closePath(); c.clip();
      c.transform((P[3][0] - P[4][0]) / 64, (P[3][1] - P[4][1]) / 64, (an[0] - om[0]) / 84, (an[1] - om[1]) / 84, om[0], om[1]); c.drawImage(v.b, -48, -12); c.restore();
    }
    traco(c, [[P[9][0], P[9][1]], [P[10][0], P[10][1]]], s * (v ? .26 : .335), cl);
    if (F) { c.save(); c.translate((om[0] + an[0]) / 2, (om[1] + an[1]) / 2); c.rotate(ang); if (F.barriga) { c.fillStyle = cam; c.beginPath(); c.ellipse(0, s * .16, s * (.42 + .26 * F.barriga), s * (.46 + .1 * F.barriga), 0, 0, PI2); c.fill(); } c.scale(s, s); if (F.tronco) F.tronco(c, pl); c.restore(); }
    if (!v && !F) { // faixa de triângulos na camisola
      c.save(); c.translate((om[0] + an[0]) / 2, (om[1] + an[1]) / 2); c.rotate(Math.atan2(P[3][1] - P[4][1], P[3][0] - P[4][0])); var lw = lar * .5 + s * .1; c.fillStyle = 'rgba(255,255,255,.88)'; for (var z = -2; z < 2; z++) poli(c, [[z * lw / 2, s * .07], [(z + .5) * lw / 2, -s * .07], [(z + 1) * lw / 2, s * .07]]); c.restore();
    }
    [bD, bE].forEach(function (b, w) { var m = [(b[0][0] + b[1][0] * 2) / 3, (b[0][1] + b[1][1] * 2) / 3]; traco(c, [m, b[1], b[2]], s * .17, ant); if (F && F.asa) { c.fillStyle = escuro(man, .93); poli(c, [b[0], b[1], b[2], [b[2][0], b[2][1] + s * .35], [b[0][0], b[0][1] + s * .5]]); } traco(c, [b[0], v || F ? b[1] : m], s * .21, escuro(man, w ? .94 : .76)); c.fillStyle = pl; if (F && F.mao && !w) { c.save(); c.translate(b[2][0], b[2][1]); F.mao(c, s); c.restore(); c.fillStyle = pl; } circ(c, b[2][0], b[2][1], s * .115); });
    // cabeça
    c.save(); c.translate(ca[0], ca[1]); c.rotate(incl);
    if (F && F.tras) { c.save(); c.scale(r * 1.12, r * 1.12); F.tras(c); c.restore(); }
    if (foto) { var R = r * 1.3; c.save(); c.fillStyle = F ? pl : cor; c.beginPath(); c.ellipse(0, 0, R * .97, R * 1.1, 0, 0, PI2); c.fill(); c.beginPath(); c.ellipse(0, 0, R * .89, R * 1.02, 0, 0, PI2); c.clip(); c.scale(-1, 1); c.drawImage(foto, -R * 1.02, -R * 1.02, R * 2.04, R * 2.04); c.restore(); }
    else {
      var vx = Math.max(-1, Math.min(1, (P[0][0] - (P[1][0] + P[2][0]) / 2) / (s * .22))) * r * .3;
      c.fillStyle = '#1c1210'; circ(c, 0, -r * .14, r * 1.1); c.fillStyle = pl; circ(c, -r * .97, r * .1, r * .2); circ(c, r * .97, r * .1, r * .2);
      c.beginPath(); c.ellipse(0, r * .08, r * .95, r * .92, 0, 0, PI2); c.fill();
      c.fillStyle = '#fff'; circ(c, -r * .36 + vx, -r * .02, r * .2); circ(c, r * .36 + vx, -r * .02, r * .2); c.fillStyle = '#150b08'; circ(c, -r * .36 + vx * 1.3, 0, r * .11); circ(c, r * .36 + vx * 1.3, 0, r * .11);
      c.fillStyle = '#fff'; c.beginPath(); c.arc(vx, r * .36, r * (.24 + .14 * (o.feliz || 0)), 0, Math.PI); c.fill();
    }
    if (F && F.frente) { c.scale(r * (foto ? 1.22 : 1.03), r * (foto ? 1.22 : 1.03)); F.frente(c); }
    c.restore();
  }
  function tronco(c, P, w, cor) { c.fillStyle = c.strokeStyle = cor; c.lineWidth = w; c.lineJoin = 'round'; c.beginPath(); c.moveTo(P[3][0], P[3][1]); c.lineTo(P[4][0], P[4][1]); c.lineTo(P[10][0], P[10][1]); c.lineTo(P[9][0], P[9][1]); c.closePath(); c.fill(); c.stroke(); }
  function pe(c, P, s, cor, e) { [13, 14].forEach(function (q, i) { c.fillStyle = cor; c.beginPath(); c.ellipse(P[q][0] + (P[13][0] > P[14][0] ? 1 : -1) * (i ? -1 : 1) * s * .07, P[q][1] + s * .07, s * .21 + e / 2, s * .11 + e / 2, 0, 0, PI2); c.fill(); }); }
  function pedra(c, x, y, r, a) { c.save(); c.translate(x, y); c.rotate(a); var ps = [], i, k = [1, .86, 1.04, .9, 1.02, .84, .98, .92]; for (i = 0; i < 8; i++) ps.push([Math.cos(i / 8 * PI2) * r * k[i], Math.sin(i / 8 * PI2) * r * k[i]]); c.fillStyle = '#4b4650'; poli(c, ps); c.fillStyle = '#77707f'; poli(c, ps.map(function (p) { return [p[0] * .74 - r * .1, p[1] * .74 - r * .12]; })); c.fillStyle = 'rgba(30,25,35,.4)'; circ(c, r * .2, r * .15, r * .13); circ(c, -r * .3, r * .3, r * .08); c.restore(); }
  function bola(c, x, y, r, cor, a) { c.fillStyle = cor; circ(c, x, y, r); c.save(); c.beginPath(); c.arc(x, y, r, 0, PI2); c.clip(); c.translate(x, y); c.rotate(a); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r * 1.1, 0, .9); c.fill(); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r * 1.1, Math.PI, Math.PI + .9); c.fill(); c.restore(); c.fillStyle = 'rgba(255,255,255,.45)'; circ(c, x - r * .32, y - r * .38, r * .2); }
  function estrela(c, x, y, r, cor, a) { var ps = [], i; for (i = 0; i < 10; i++) ps.push([x + Math.cos(a + i * Math.PI / 5) * r * (i % 2 ? .46 : 1), y + Math.sin(a + i * Math.PI / 5) * r * (i % 2 ? .46 : 1)]); c.fillStyle = cor; poli(c, ps); }
  function coroa(c, x, y, s) { c.fillStyle = '#FFD400'; poli(c, [[x - s, y], [x - s * 1.1, y - s], [x - s * .5, y - s * .5], [x, y - s * 1.25], [x + s * .5, y - s * .5], [x + s * 1.1, y - s], [x + s, y]]); c.fillStyle = '#ff4f93'; circ(c, x, y - s * .25, s * .15); }
  G.Cen = { CHAO: CHAO, HOR: HOR, nomes: ['palco', 'praia', 'rua', 'ceu', 'espaco', 'pedreira'], titulos: { palco: 'Palco', praia: 'Praia', rua: 'Rua em festa', ceu: 'Céu', espaco: 'Espaço', pedreira: 'Pedreira' }, juntar: function (k, t, f) { PINTA[k] = f; G.Cen.titulos[k] = t; G.Cen.nomes.push(k); }, fundo: fundo, anima: anima, boneco: boneco, pedra: pedra, bola: bola, estrela: estrela, coroa: coroa, circ: circ, poli: poli };
})(this);
