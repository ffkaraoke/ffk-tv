/* FF JOGOS · "para jogar é muito simples": enquanto o FF explica, na página de abertura, as personagens fazem na tela o que ele está a dizer.
   passo: 1 jogar · 2 telefone principal · 3 código QR · 4 quantos jogam e quantos jogos · 5 foto e nome · 6 telefone deitado · 7 contagem de registo · 8 prontos */
(function (G) {
  'use strict';
  var PI2 = Math.PI * 2, CORES = ['#ff4f93', '#FFD400', '#3db7ff', '#53d06a', '#ff8a3c'], NEl = ['Beto', 'Nelo', 'Zé'], NEla = ['Ana', 'Rosa', 'Teta'], ELA = { bailarina: 1, rainha: 1, zungueira: 1, galinha: 1, capota: 1 };
  /* duração mínima de cada passo, para dar tempo de ver a cena até ao fim */
  var MIN = [0, 4.2, 4.6, 6, 8, 8.6, 8, 11, 3.6];
  function lim(q) { return Math.min(1, Math.max(0, q)); }
  function sv(q) { q = lim(q); return q * q * (3 - 2 * q); }
  function salto(q) { q = lim(q); return q >= 1 ? 1 : 1 - Math.pow(1 - q, 3) * Math.cos(q * 6); }
  function cx(c, x, y, w, h, r, cor) { c.fillStyle = cor; c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); c.fill(); }
  function tx(c, s, x, y, z, cor, peso, larg) { c.font = (peso || '800') + ' ' + Math.round(z) + 'px "Segoe UI",system-ui,Roboto,Arial,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = cor; var w = c.measureText(s).width; if (larg && w > larg) { c.save(); c.translate(x, y); c.scale(larg / w, larg / w); c.fillText(s, 0, 0); c.restore(); } else c.fillText(s, x, y); }
  function etq(c, s, x, y, z, cor, fundo) { c.font = '800 ' + Math.round(z) + 'px "Segoe UI",system-ui,Roboto,Arial,sans-serif'; var w = c.measureText(s).width + z * 1.4; cx(c, x - w / 2, y - z * .85, w, z * 1.7, z * .5, fundo); tx(c, s, x, y + z * .04, z, cor); }
  function certo(c, x, y, r) { c.fillStyle = '#2fb457'; c.beginPath(); c.arc(x, y, r, 0, PI2); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = r * .28; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - r * .45, y + r * .02); c.lineTo(x - r * .1, y + r * .38); c.lineTo(x + r * .5, y - r * .34); c.stroke(); }
  /* dedo que carrega: k vai de 0 (longe) a 1 (a tocar) */
  function dedo(c, x, y, s, k) {
    if (k >= .98) { c.strokeStyle = 'rgba(255,212,0,.9)'; c.lineWidth = s * .12; c.beginPath(); c.arc(x, y, s * .62, 0, PI2); c.stroke(); }
    c.save(); c.translate(x + s * .5 * (1 - k), y + s * .9 * (1 - k)); c.rotate(-.35); c.lineCap = 'round'; c.strokeStyle = '#3a1d10'; c.lineWidth = s * .62; c.beginPath(); c.moveTo(0, s * .3); c.lineTo(0, s * 1.5); c.stroke(); c.strokeStyle = '#8a5230'; c.lineWidth = s * .5; c.stroke(); c.fillStyle = '#e6b79a'; c.beginPath(); c.ellipse(0, s * .2, s * .15, s * .19, 0, 0, PI2); c.fill(); c.restore();
  }
  /* telefone: (x,y) é o centro; dentro(c, w, h) pinta o ecrã com a origem no canto */
  function tel(c, x, y, w, h, rot, dentro) {
    c.save(); c.translate(x, y); if (rot) c.rotate(rot); var b = Math.min(w, h) * .05, r = Math.min(w, h) * .12; cx(c, -w / 2 - b, -h / 2 - b, w + 2 * b, h + 2 * b, r + b, '#c9ced3'); cx(c, -w / 2 - b * .6, -h / 2 - b * .6, w + 1.2 * b, h + 1.2 * b, r + b * .6, '#0c0c10'); cx(c, -w / 2, -h / 2, w, h, r, '#1d0a14'); c.clip(); c.translate(-w / 2, -h / 2); if (dentro) dentro(c, w, h); c.restore();
  }
  function tv(c, x, y, w, h, chao, dentro) { var b = w * .025; c.strokeStyle = '#2a2d33'; c.lineWidth = w * .03; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + w * .25, chao); c.lineTo(x + w * .5, y + h); c.lineTo(x + w * .75, chao); c.stroke(); cx(c, x - b, y - b, w + 2 * b, h + 2 * b, b * 1.3, '#0c0c10'); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); dentro(c); c.restore(); }

  function Ex() { this.L = null; this.k = 0; this.q = 0; }
  Ex.prototype.novo = function () {
    var l = G.Fatos.lista.slice(), i, j, v, a = 0, b = 0; for (i = l.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); v = l[i]; l[i] = l[j]; l[j] = v; }
    this.L = l.slice(0, 3).map(function (f) { return { f: f, x: null, cab: [0, -4], nome: ELA[f] ? NEla[a++] : NEl[b++] }; }); this.som = {}; this.k = 0;
  };
  /* um som só uma vez por passo */
  Ex.prototype.toca = function (id, q, em, f) { if (q >= em && !this.som[id]) { this.som[id] = 1; if (q < em + .4 && G.Som && G.Som[f]) G.Som[f](); } };
  /* personagem i: anda até ao sítio e aí faz o gesto */
  Ex.prototype.gente = function (c, i, alvo, y, S, pose, t, dt, A, o) {
    var e = this.L[i], v = A.w * .5, d, anda, P, R, dy = 0; o = o || {}; if (e.x == null) e.x = A.x - A.w * (.1 + i * .09); alvo = A.x + A.w * alvo; d = alvo - e.x; anda = Math.abs(d) > v * dt * 1.2; if (anda) e.x += (d > 0 ? 1 : -1) * v * dt; else e.x = alvo;
    c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(e.x, y + S * .06, S * .8, S * .14, 0, 0, PI2); c.fill(); P = G.Mimo(anda ? 'corre' : pose, o.tt == null ? t + i * .4 : o.tt, 1, { i: o.junto ? 0 : i });
    R = G.Cen.boneco(c, P.map(function (p) { return [e.x + p[0] * S, y + (p[1] - 1.4) * S + dy]; }), S, { estilo: 'fantasia', fato: e.f, cor: CORES[i], n: i, feliz: .8, t: t }); if (R && !anda && pose === 'parado') e.cab = [(R[0][0] - e.x) / S, (R[0][1] - y) / S]; e.R = R; e.anda = anda; return R;
  };
  /* só o boneco, dentro de um ecrã */
  function mini(c, e, i, x, y, S, pose, t, junto) { G.Cen.boneco(c, G.Mimo(pose, t, 1, { i: junto ? 0 : i }).map(function (p) { return [x + p[0] * S, y + (p[1] - 1.4) * S]; }), S, { estilo: 'fantasia', fato: e.f, cor: CORES[i], n: i, feliz: .8, t: t }); }

  /* q = segundos desde o início do passo. op.qr é o código verdadeiro */
  Ex.prototype.pinta = function (c, A, k, q, t, dt, op) {
    if (!this.L) this.novo(); if (k !== this.k) { this.k = k; this.som = {}; } var s = this, L = this.L, W = A.w, H = A.h, X = function (f) { return A.x + W * f; }, Y = function (f) { return A.y + H * f; }, S = Math.min(H * .078, W * .058), g = Y(.93), ent = salto(q / .55), i, x, y, w, h, z, u, e, R;
    function fundo(d) { return op.fundo(d); }
    if (k === 1) { // dançam em frente à TV e na TV aparecem os bonecos deles a fazer o mesmo
      h = Math.min(H * .34, W * .46 * .5625); w = h / .5625; x = X(.34) - w / 2; y = Y(.17) - (1 - ent) * H * .5; tv(c, x, y, w, h, g - S * 1.2, function () { c.drawImage(fundo('palco'), x, y, w, h); for (i = 0; i < 3; i++) mini(c, L[i], i, x + w * (.22 + i * .28), y + h * .94, h * .165, q > 1 ? 'danca2' : 'parado', t, true); });
      for (i = 0; i < 3; i++) this.gente(c, i, .13 + i * .21, g, S * .92, 'danca2', t, dt, A, { tt: t, junto: true });
    } else if (k === 2) { // só um telefone manda: o do ADM
      this.gente(c, 1, .11, g, S, 'palmas', t, dt, A); this.gente(c, 2, .57, g, S, 'palmas', t, dt, A); z = S * 1.35; R = this.gente(c, 0, .34, g, z, 'dir', t, dt, A); e = L[0];
      if (R && !e.anda) { u = salto((q - .9) / .5); x = R[8][0]; y = R[8][1] - z * .75; if (u > 0) { c.save(); c.translate(x, y); c.scale(u, u); c.rotate(t * .7); c.fillStyle = 'rgba(255,212,0,.35)'; for (i = 0; i < 10; i++) { c.rotate(PI2 / 10); c.beginPath(); c.moveTo(0, 0); c.lineTo(-z * .28, -z * 1.9); c.lineTo(z * .28, -z * 1.9); c.fill(); } c.restore(); tel(c, x, y, z * .95 * u, z * 1.8 * u, .08 * Math.sin(t * 3), function (c, w, h) { c.fillStyle = '#ff4f93'; c.fillRect(0, 0, w, h); tx(c, 'FF', w / 2, h * .36, w * .6, '#fff', '900'); tx(c, 'ADM', w / 2, h * .7, w * .32, '#FFD400', '900'); }); this.toca('a', q, 1, 'bom'); } }
      if (q > 1.4) etq(c, 'Só um telefone: o principal', X(.34), Y(.2), H * .034, '#000', '#FFD400');
    } else if (k === 3) { // aponta a câmara ao código e a ligação abre
      h = Math.min(H * .36, W * .32); w = h * 1.3; x = X(.05); y = Y(.2) - (1 - ent) * H * .6; var ok = q > 3.7; tv(c, x, y, w, h, g - S * .4, function () { c.fillStyle = ok ? '#123d22' : '#2a0f1c'; c.fillRect(x, y, w, h); var m = h * .8, a = x + w / 2 - m / 2, b = y + h * .1; c.fillStyle = '#fff'; c.fillRect(a, b, m, m); if (op.qr && op.qr.width) { c.imageSmoothingEnabled = false; c.drawImage(op.qr, a + m * .05, b + m * .05, m * .9, m * .9); c.imageSmoothingEnabled = true; } if (ok) { c.fillStyle = 'rgba(18,61,34,.72)'; c.fillRect(a, b, m, m); certo(c, x + w / 2, y + h / 2, h * .26 * salto((q - 3.7) / .45)); } });
      this.gente(c, 1, .47, g, S * .85, ok ? 'cima' : 'parado', t, dt, A); this.gente(c, 2, .62, g, S * .85, ok ? 'cima' : 'parado', t, dt, A); z = S * 1.05; R = this.gente(c, 0, .31, g + S * .15, z, { pose: [100, 135, 8, 8] }, t, dt, A);
      if (R && !L[0].anda) { var hx = R[7][0] - z * .1, hy = R[7][1] - z * .45, qx = x + w / 2, qy = y + h / 2, m2 = h * .46, v; if (!ok && q > 1.2) { c.fillStyle = 'rgba(120,255,170,' + (.2 + .1 * Math.sin(t * 9)) + ')'; c.beginPath(); c.moveTo(hx, hy); c.lineTo(qx + m2, qy - m2); c.lineTo(qx - m2, qy - m2); c.lineTo(qx - m2, qy + m2); c.lineTo(qx + m2, qy + m2); c.fill(); v = qy - m2 + 2 * m2 * (.5 + .5 * Math.sin(t * 4)); c.strokeStyle = '#38e07b'; c.lineWidth = H * .008; c.beginPath(); c.moveTo(qx - m2, v); c.lineTo(qx + m2, v); c.stroke(); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (p) { c.beginPath(); c.moveTo(qx + p[0] * m2, qy + p[1] * m2 * .6); c.lineTo(qx + p[0] * m2, qy + p[1] * m2); c.lineTo(qx + p[0] * m2 * .6, qy + p[1] * m2); c.stroke(); }); }
        tel(c, hx, hy, z * .62, z * 1.15, -.12, function (c, w, h) { c.fillStyle = ok ? '#2fb457' : '#3a1b2a'; c.fillRect(0, 0, w, h); if (ok) certo(c, w / 2, h / 2, w * .32); else { c.fillStyle = '#fff'; c.fillRect(w * .2, h * .3, w * .6, w * .6); c.fillStyle = '#000'; c.fillRect(w * .28, h * .34, w * .18, w * .18); c.fillRect(w * .56, h * .34, w * .16, w * .18); c.fillRect(w * .28, h * .34 + w * .28, w * .18, w * .16); } }); }
      this.toca('a', q, 1.4, 'tique'); this.toca('b', q, 2.4, 'tique'); this.toca('c', q, 3.7, 'bom'); if (ok) etq(c, 'Telefone ligado!', X(.45), Y(.24), H * .036, '#fff', '#2fb457');
    } else if (k === 4 || k === 5 || k === 7) { h = H * .62; w = Math.min(h * .52, W * .3); h = w / .52; x = X(.035) + w / 2 - (1 - ent) * W * .3; y = Y(.55); if (A.alto) y = Y(.5); this['p' + k](c, A, q, t, dt, { x: x, y: y, w: w, h: h, S: S, g: g, X: X, Y: Y, H: H }); }
    else if (k === 6) { // roda o telefone, encosta-o e todos cabem na imagem
      u = sv((q - .8) / .9); z = Math.min(H * .15, W * .12); x = X(.13); y = g - S * 1.3; c.fillStyle = '#7a4b2a'; c.fillRect(x - z * .95, y, z * 1.9, z * .12); c.fillRect(x - z * .8, y, z * .12, g - y); c.fillRect(x + z * .68, y, z * .12, g - y); [['#ff4f93', .95], ['#3db7ff', 1.1], ['#FFD400', .85]].forEach(function (b, i) { c.fillStyle = b[0]; c.fillRect(x - z * .62 - z * b[1] * .25, y - z * .16 * (i + 1), z * b[1] * .7, z * .145); });
      var px = x + z * .18, py = y - z * .5 - (1 - u) * z * 1.1, cabem = q > 4.4; if (u >= 1) { c.fillStyle = 'rgba(255,240,190,.17)'; c.beginPath(); c.moveTo(px + z * .5, py); c.lineTo(X(.67), Y(.42)); c.lineTo(X(.67), g + S * .2); c.fill(); }
      tel(c, px, py, z * .62, z * 1.25, (u - 1) * 0 + Math.PI / 2 * u, function (c, w, h) { c.fillStyle = '#5a1c36'; c.fillRect(0, 0, w, h); c.fillStyle = '#3db7ff'; c.beginPath(); c.arc(w / 2, h * .1, w * .09, 0, PI2); c.fill(); });
      for (i = 0; i < 3; i++) this.gente(c, i, i === 2 && q < 2.6 ? .7 : .37 + i * .135, g, S * .92, cabem ? 'cima' : 'parado', t, dt, A);
      var fw = Math.min(W * .36, H * .5), fh = fw * .5, fx = X(.33) - fw / 2, fy = Y(.17), a = salto((q - 1.9) / .5); if (a > 0) { c.save(); c.translate(fx + fw / 2, fy + fh / 2); c.scale(a, a); c.translate(-fx - fw / 2, -fy - fh / 2); cx(c, fx - fw * .025, fy - fw * .025, fw * 1.05, fh + fw * .05, fw * .03, cabem ? '#2fb457' : '#c9ced3'); c.save(); c.beginPath(); c.rect(fx, fy, fw, fh); c.clip(); c.drawImage(fundo('palco'), fx, fy, fw, fh); var zf = fh * .15; for (i = 0; i < 3; i++) { e = L[i]; mini(c, e, i, fx + fw * (.5 + ((e.x - A.x) / W - .505) * 2), fy + fh * .95, zf, e.anda ? 'corre' : cabem ? 'cima' : 'parado', t + i * .4); } c.restore(); if (cabem) certo(c, fx + fw, fy, fh * .13); c.restore(); }
      this.toca('a', q, 1.7, 'tique'); this.toca('b', q, 4.4, 'bom'); if (cabem) etq(c, 'Todos aparecem!', X(.33), fy + fh + H * .06, H * .032, '#fff', '#2fb457'); else if (q > .4 && q < 1.9) etq(c, 'Telefone deitado', X(.3), Y(.3), H * .034, '#000', '#FFD400');
    } else if (k === 8) { for (i = 0; i < 3; i++) this.gente(c, i, .13 + i * .21, g, S * 1.12, i === 1 ? 'salta' : 'cima', t, dt, A); this.papel(c, A, q, t); this.toca('a', q, .3, 'palmas'); }
  };
  Ex.prototype.papel = function (c, A, q, t) { for (var i = 0; i < 46; i++) { var a = (i * 73 % 100) / 100, v = .28 + (i * 37 % 50) / 160, y = q * v - (i * 29 % 60) / 100 * .5; if (y < 0 || y > .95) continue; c.save(); c.translate(A.x + A.w * (.02 + a * .68) + Math.sin(t * 3 + i) * A.w * .012, A.y + A.h * y); c.rotate(t * 4 + i); c.fillStyle = CORES[i % 5]; c.fillRect(-A.h * .008, -A.h * .005, A.h * .016, A.h * .01); c.restore(); } };

  /* no telefone escolhem 3 pessoas e depois os jogos de cada modalidade */
  Ex.prototype.p4 = function (c, A, q, t, dt, m) {
    var s = this, n = q < 1.1 ? 1 : q < 2 ? 2 : 3, J = [1, 1, 1, 1, 1], i, w = m.w, h = m.h, x0 = m.x - w / 2, y0 = m.y - h / 2, M = G.Jogos.cats.map(function (z) { return z.t; }), T = [[4, 0], [4.8, 3], [5.5, 3], [6.2, 1]], al = null; T.forEach(function (z) { if (q >= z[0]) J[z[1]]++; });
    function lin(i) { return h * (.46 + i * .082); }
    tel(c, m.x, m.y, w, h, 0, function (c) {
      tx(c, 'Quantos vão jogar', w / 2, h * .085, w * .088, '#fff', '700', w * .9); for (i = 2; i <= 6; i++) { cx(c, w * (.06 + (i - 2) * .18), h * .13, w * .155, w * .19, w * .035, i === n ? '#FFD400' : '#4a2036'); tx(c, String(i), w * (.137 + (i - 2) * .18), h * .13 + w * .1, w * .11, i === n ? '#000' : '#fff', '900'); }
      tx(c, 'Jogos de cada modalidade', w / 2, h * .385, w * .076, '#fff', '700', w * .9); M.forEach(function (z, i) { var y = lin(i); cx(c, w * .05, y - h * .034, w * .9, h * .068, w * .03, '#3a1829'); c.textAlign = 'left'; tx(c, z, w * .3, y, w * .062, '#fff', '700', w * .44); cx(c, w * .55, y - h * .026, w * .11, h * .052, w * .02, '#6a2f4c'); tx(c, '−', w * .605, y, w * .08, '#fff'); tx(c, String(J[i]), w * .74, y, w * .085, '#FFD400', '900'); cx(c, w * .82, y - h * .026, w * .11, h * .052, w * .02, '#ff4f93'); tx(c, '+', w * .875, y, w * .08, '#fff'); });
      cx(c, w * .05, h * .885, w * .9, h * .08, w * .04, '#ff4f93'); tx(c, 'Registar rosto e nome', w / 2, h * .926, w * .085, '#fff', '900', w * .82);
    });
    [[1.1, .137, .13 + .052], [2, .317, .13 + .052]].concat(T.map(function (z) { return [z[0], .875, (.46 + z[1] * .082)]; })).forEach(function (z) { if (q > z[0] - .55 && q < z[0] + .3) al = [x0 + w * z[1], y0 + h * z[2], sv((q - z[0] + .55) / .5)]; s.toca('d' + z[0], q, z[0], 'tique'); }); if (al) dedo(c, al[0], al[1], w * .11, al[2]);
    for (i = 0; i < 3; i++) this.gente(c, i, i < n || q > 2 ? .42 + i * .125 : .42 + i * .125, m.g, m.S * .92, i < n ? (q < [1.4, 2, 2.9][i] ? 'cima' : 'parado') : 'parado', t, dt, A);
    if (q < 3.3) { for (i = 0; i < n; i++) etq(c, String(i + 1), this.L[i].x, m.g + m.S * .35, m.H * .028, '#000', CORES[i]); } else { var tot = J.reduce(function (a, b) { return a + b; }, 0); etq(c, tot + ' jogos', m.X(.52), m.Y(.3), m.H * .042 * (1 + .12 * Math.max(0, Math.sin(q * 9)) * (q < 6.6 ? 1 : 0)), '#000', '#FFD400'); }
  };
  /* um de cada vez: fotografia e nome */
  Ex.prototype.p5 = function (c, A, q, t, dt, m) {
    var D = 2.75, n = Math.min(2, Math.floor(q / D)), u = Math.min(D, q - n * D), s = this, L = this.L, e = L[n], w = m.w, h = m.h, tirou = u > 1.05, nome = tirou ? e.nome.slice(0, Math.floor((u - 1.25) / .2) + 1) : '', x0 = m.x - w / 2, y0 = m.y - h / 2, i; if (u < 1.25) nome = '';
    for (i = 0; i < 3; i++) this.gente(c, i, .42 + i * .125, m.g, m.S * (i === n ? 1 : .88), i === n && !tirou ? 'parado' : i < n || i === n ? 'cima' : 'parado', t, dt, A);
    tel(c, m.x, m.y, w, h, 0, function (c) {
      tx(c, 'Foto do concorrente ' + (n + 1), w / 2, h * .075, w * .08, '#fff', '700', w * .9); c.save(); c.beginPath(); c.rect(w * .07, h * .13, w * .86, h * .47); c.clip(); c.fillStyle = '#8a4a6a'; c.fillRect(0, 0, w, h); var z = w * .4; mini(c, e, n, w / 2 - e.cab[0] * z, h * .37 - e.cab[1] * z, z, 'parado', tirou ? 0 : t); c.restore();
      if (tirou) { c.strokeStyle = '#FFD400'; c.lineWidth = w * .02; c.strokeRect(w * .07, h * .13, w * .86, h * .47); } else { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = w * .014; c.setLineDash([w * .05, w * .035]); c.beginPath(); c.ellipse(w / 2, h * .37, w * .29, h * .19, 0, 0, PI2); c.stroke(); c.setLineDash([]); }
      if (u > 1 && u < 1.3) { c.fillStyle = 'rgba(255,255,255,' + (1 - (u - 1) / .3) + ')'; c.fillRect(0, 0, w, h); }
      cx(c, w * .07, h * .64, w * .86, h * .1, w * .03, '#fff'); tx(c, nome || (tirou ? '' : 'Nome'), w / 2, h * .692, w * .11, nome ? '#1a0a10' : '#a58c98', '800'); if (tirou && Math.sin(t * 9) > 0) { c.fillStyle = '#ff4f93'; c.fillRect(w * .5 + nome.length * w * .036, h * .66, w * .012, h * .06); }
      cx(c, w * .07, h * .79, w * .86, h * .13, w * .05, tirou ? '#2fb457' : '#ff4f93'); tx(c, tirou ? 'Guardar' : 'Tirar foto', w / 2, h * .857, w * .1, '#fff', '900');
    });
    if (u > .45 && u < 1.2) dedo(c, m.x, y0 + h * .86, w * .13, sv((u - .45) / .5)); if (u > 2.05 && n < 3) dedo(c, m.x, y0 + h * .86, w * .13, sv((u - 2.05) / .45)); this.toca('f' + n, q, n * D + 1, 'tique'); this.toca('g' + n, q, n * D + 2.5, 'bom');
    for (i = 0; i < 3; i++) if (i < n || i === n && u > 2.4) etq(c, L[i].nome, L[i].x, m.g + m.S * .35, m.H * .03, '#000', CORES[i]);
  };
  /* carregam no botão, conta 3, 2, 1, 0, cada um levanta os braços e o jogo abre */
  Ex.prototype.p7 = function (c, A, q, t, dt, m) {
    var w = m.w, h = m.h, y0 = m.y - h / 2, L = this.L, i, cg = q - 1.5, n = q >= 4.3 ? Math.floor((q - 4.3) / 1.45) : -1, u, fim = q > 8.7, s = this, z;
    if (!fim) {
      for (i = 0; i < 3; i++) this.gente(c, i, .42 + i * .125, m.g + (i === n ? m.S * .2 : 0), m.S * (i === n ? 1.1 : .86), i === n ? 'cima' : 'parado', t, dt, A);
      tel(c, m.x, m.y, w, h, 0, function (c) { var b = q > 1.3; tx(c, 'Tudo pronto!', w / 2, h * .12, w * .12, '#FFD400', '900', w * .9); for (i = 0; i < 3; i++) { var y = h * (.24 + i * .11), f = i < n || i === n && q - 4.3 - n * 1.45 > .9; cx(c, w * .07, y, w * .86, h * .09, w * .03, f ? '#1d5a33' : '#3a1829'); tx(c, L[i].nome, w * .42, y + h * .047, w * .09, '#fff', '700'); if (f) certo(c, w * .82, y + h * .045, w * .055); } cx(c, w * .05, h * .64, w * .9, h * .22, w * .05, b ? '#c22f68' : '#ff4f93'); tx(c, 'Contagem', w / 2, h * .715, w * .12, '#fff', '900', w * .8); tx(c, 'de registo', w / 2, h * .79, w * .12, '#fff', '900', w * .8); });
      if (q > .5 && q < 1.7) dedo(c, m.x, y0 + h * .77, w * .15, sv((q - .5) / .7)); this.toca('a', q, 1.3, 'tique');
      if (cg > 0 && n < 0) { i = 3 - Math.floor(cg / .7); if (i >= 0) { u = cg % .7 / .7; z = m.H * .2 * (1.25 - .25 * sv(u * 3)); c.lineWidth = z * .12; c.lineJoin = 'round'; c.font = '900 ' + Math.round(z) + 'px "Segoe UI",system-ui,Roboto,Arial,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = '#12060c'; c.strokeText(String(i), m.X(.54), m.Y(.36)); tx(c, String(i), m.X(.54), m.Y(.36), z, '#FFD400', '900'); } [0, 1, 2, 3].forEach(function (j) { s.toca('n' + j, cg, j * .7 + .01, 'conta'); }); }
      if (n >= 0 && n < 3) { u = q - 4.3 - n * 1.45; etq(c, L[n].nome + (u > .9 ? ': registo feito!' : ', levanta os braços!'), m.X(.505), m.Y(.53), m.H * .029, u > .9 ? '#fff' : '#000', u > .9 ? '#2fb457' : CORES[n]); this.toca('r' + n, q, 4.3 + n * 1.45 + .9, 'bom'); }
    } else { // o jogo abriu na TV
      u = salto((q - 8.7) / .6); h = Math.min(m.H * .36, A.w * .5 * .5625); w = h / .5625; var x = m.X(.34) - w / 2, y = m.Y(.17); c.save(); c.translate(x + w / 2, y + h / 2); c.scale(u, u); c.translate(-x - w / 2, -y - h / 2); tv(c, x, y, w, h, y + h + m.S * .9, function () { c.drawImage(G.Cen.fundo('praia', Math.round(w), Math.round(h)), x, y, w, h); for (i = 0; i < 3; i++) mini(c, L[i], i, x + w * (.22 + i * .28), y + h * .95, h * .15, 'danca3', t, true); etq(c, 'O jogo abriu!', x + w / 2, y + h * .13, h * .1, '#000', '#FFD400'); }); c.restore(); for (i = 0; i < 3; i++) this.gente(c, i, .13 + i * .21, m.g, m.S * .92, 'danca3', t, dt, A, { tt: t, junto: true }); this.toca('v', q, 8.75, 'vitoria');
    }
  };
  Ex.MIN = MIN; G.Exemplo = Ex;
})(this);
