/* FF JOGOS · cena da página de abertura. O FF traz o tripé, sai e volta pelo outro lado com o microfone; as personagens montam um
   quebra-cabeças (uma tropeça, outra salta e cai, a outra leva com uma peça) e a imagem pronta passa a ser o cenário seguinte. */
(function (G) {
  'use strict';
  var COL = 4, LIN = 2, ORD = [5, 6, 4, 1, 7, 2, 0, 3], GAG = { 1: 'tropeca', 3: 'salta', 5: 'leva', 6: 'salta' }, PI2 = Math.PI * 2, GR = Math.PI / 180;
  function sv(q) { q = Math.min(1, Math.max(0, q)); return q * q * (3 - 2 * q); }
  function mistura(l) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = l[i]; l[i] = l[j]; l[j] = x; } return l; }

  /* contorno da peça: em cada lado 0 é direito, 1 tem dente para fora, -1 para dentro */
  function contorno(x, w, h, d) {
    var M = Math.min(w, h) * .23, V = [[0, 0, 1, 0, 0, -1, w], [w, 0, 0, 1, 1, 0, h], [w, h, -1, 0, 0, 1, w], [0, h, 0, -1, -1, 0, h]]; x.beginPath(); x.moveTo(0, 0);
    V.forEach(function (v, i) { function p(a, b) { return [v[0] + v[2] * a * v[6] + v[4] * b, v[1] + v[3] * a * v[6] + v[5] * b]; } var s = d[i] * M, q = [p(.4, 0), p(.44, 0), p(.34, s), p(.5, s), p(.66, s), p(.56, 0), p(.6, 0), p(1, 0)]; if (s) { x.lineTo(q[0][0], q[0][1]); x.bezierCurveTo(q[1][0], q[1][1], q[2][0], q[2][1], q[3][0], q[3][1]); x.bezierCurveTo(q[4][0], q[4][1], q[5][0], q[5][1], q[6][0], q[6][1]); } x.lineTo(q[7][0], q[7][1]); }); x.closePath();
  }
  /* corta a imagem do cenário em peças */
  function corta(cena, bw, bh) {
    var img = G.Cen.fundo(cena, Math.round(bw * 2), Math.round(bh * 2)), w = bw / COL, h = bh / LIN, m = Math.min(w, h) * .3, P = [], i, k = 2;
    function dente(a, b) { return ((a * 7 + b * 13) % 3) % 2 ? 1 : -1; }
    for (i = 0; i < COL * LIN; i++) { var cx = i % COL, cy = Math.floor(i / COL), cv = document.createElement('canvas'), x, d = [cy ? -dente(cx, 20 + cy - 1) : 0, cx < COL - 1 ? dente(cx, cy) : 0, cy < LIN - 1 ? dente(cx, 20 + cy) : 0, cx ? -dente(cx - 1, cy) : 0]; cv.width = Math.ceil((w + 2 * m) * k); cv.height = Math.ceil((h + 2 * m) * k); x = cv.getContext('2d'); x.scale(k, k); x.translate(m, m); contorno(x, w, h, d); x.save(); x.clip(); x.drawImage(img, -cx * w, -cy * h, bw, bh); x.restore(); x.lineWidth = Math.max(1.2, w * .018); x.strokeStyle = 'rgba(255,255,255,.75)'; x.stroke(); x.lineWidth = Math.max(.6, w * .007); x.strokeStyle = 'rgba(20,8,14,.6)'; x.stroke(); P.push(cv); }
    return { img: img, P: P, w: w, h: h, m: m };
  }

  function Cena(ff1) { this.n = 0; this.ff1 = ff1; this.fila = []; this.fundo = 'palco'; }
  /* prepara um quebra-cabeças: quem leva cada peça, por onde entra e a que horas */
  Cena.prototype.novo = function (A, t) {
    var s = this, W = A.w, H = A.h, alto = A.alto; if (this.n) this.fundo = this.cena; if (!this.fila.length) this.fila = mistura(G.Lugares.lista.concat(['praia', 'rua', 'espaco'])).filter(function (k) { return k !== s.fundo; }); this.cena = this.fila.pop(); this.n++;
    var bw = Math.min(W * .6, H * .46 * 16 / 9), bh = bw * 9 / 16, bx = A.x + W * .4 - bw / 2, by = A.y + H * (alto ? .06 : .19), gy = A.y + H * .93, S = Math.min(H * .098, W * .088), ini = this.n === 1 && this.ff1 ? 6 : 1.3, elenco = mistura(G.Fatos.lista), v = W * .4;
    this.t0 = t; this.g = { bw: bw, bh: bh, bx: bx, by: by, gy: gy, S: S, A: A }; this.q = corta(this.cena, bw, bh); this.quad = this.n === 1 && this.ff1 ? 4.6 : .2;
    this.L = ORD.map(function (p, k) { var d = k % 2 ? -1 : 1, xs = bx + (p % COL + .5) * bw / COL, x0 = d > 0 ? A.x - W * .14 : A.x + W * 1.14, gag = GAG[k] || '', o = { p: p, d: d, gag: gag, fato: elenco[k % elenco.length], t0: ini + k * 1.9, xs: xs, x0: x0, tin: Math.abs(xs - x0) / v }; if (gag === 'tropeca') { o.tm = o.tin * .52; o.xq = x0 + d * v * o.tm; o.xp = o.xq + d * W * .17; o.volta = o.tm + 2 + (W * .17) / v; o.tin = o.volta + .35 + Math.abs(xs - o.xp) / v; } o.tp = o.t0 + o.tin + (gag === 'salta' ? 1.65 : .55); o.fim = o.tp + (gag === 'salta' ? 2.1 : gag === 'leva' ? 3.6 : .35); return o; });
    this.pronto = Math.max.apply(null, this.L.map(function (o) { return o.fim; })) + .3; this.dur = this.pronto + 4.2; this.solta = this.L[0].p; this.tSolta = this.L[5].tp + .3; this.festa = elenco.slice(8, 12);
  };
  Cena.prototype.slot = function (p) { var g = this.g; return [g.bx + (p % COL + .5) * g.bw / COL, g.by + (Math.floor(p / COL) + .5) * g.bh / LIN]; };
  Cena.prototype.peca = function (c, p, x, y, r, z) { var q = this.q; c.save(); c.translate(x, y); c.rotate(r || 0); c.scale(z || 1, z || 1); c.drawImage(q.P[p], -q.w / 2 - q.m, -q.h / 2 - q.m, q.w + 2 * q.m, q.h + 2 * q.m); c.restore(); };

  function estrelas(c, x, y, r, t) { for (var i = 0; i < 4; i++) { var a = t * 5 + i * 1.57; G.Cen.estrela(c, x + Math.cos(a) * r, y + Math.sin(a) * r * .35, r * .3); } }
  var GR2 = []; function grito(c, tx, x, y, z) { GR2.push([tx, x, y, z]); }
  function solta(c, tx, x, y, z) { c.font = '900 ' + Math.round(z) + 'px "Segoe UI",system-ui,Roboto,Arial,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = z * .22; c.lineJoin = 'round'; c.strokeStyle = '#12060c'; c.strokeText(tx, x, y); c.fillStyle = '#FFD400'; c.fillText(tx, x, y); }
  /* uma personagem: pose, inclinação e salto */
  function pessoa(c, o, x, y, S, t, pose, rot, salto, i, bracos) {
    var P = G.Mimo(pose, t, 1, { i: i, salto: salto }), Q; if (bracos) { Q = G.Mimo('cima', t, 1, {}); [5, 6, 7, 8].forEach(function (k) { P[k] = Q[k]; }); if (salto != null) { Q = Math.sin(salto * Math.PI) * .75; [5, 6, 7, 8].forEach(function (k) { P[k] = [P[k][0], P[k][1] - Q]; }); } }
    c.save(); c.translate(x, y); c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(0, S * .06, S * (rot ? 1.5 : .75), S * .14, 0, 0, PI2); c.fill(); if (rot) { c.translate(0, -Math.abs(Math.sin(rot)) * S * .32); c.rotate(rot); } G.Cen.boneco(c, P.map(function (p) { return [p[0] * S, (p[1] - 1.4) * S]; }), S, { estilo: 'fantasia', fato: o.fato || o, cor: '#ff4f93', n: i, feliz: rot ? .1 : .8, t: t }); c.restore();
  }
  Cena.prototype.leva = function (c, o, k, q) {
    var g = this.g, S = g.S, W = g.A.w, v = W * .4, u = q - o.t0, d = o.d, x, rot = 0, pose = 'corre', salto = null, mao = true, px, py, pr = 0, z = .72, b = true, sl = this.slot(o.p), me = this, y = g.gy + (k % 3) * S * .12, caiu = false, alt = S * 3.95 + this.q.h * z * .42, f; if (u < 0) return 0;
    function anda(a, de, ini) { return de + a * v * (u - ini); }
    x = anda(d, o.x0, 0);
    if (o.gag === 'tropeca' && u > o.tm) {
      var w = u - o.tm; if (w < 2) { x = o.xq + d * W * .06 * Math.min(1, w / .4); rot = d * 88 * GR * (w < .4 ? sv(w / .4) : w < 1.6 ? 1 : 1 - sv((w - 1.6) / .4)); pose = 'cima'; b = false; caiu = true; } else x = Math.abs(o.volta - u) < 1e-6 || u < o.volta ? o.xq + d * W * .06 + (o.xp - o.xq - d * W * .06) * sv((w - 2) / (o.volta - o.tm - 2)) : u < o.volta + .35 ? o.xp : o.xp + d * Math.min(1, (u - o.volta - .35) / Math.max(.01, o.tin - o.volta - .35)) * Math.abs(o.xs - o.xp) * (d * (o.xs - o.xp) >= 0 ? 1 : -1);
      if (u < o.volta + .15) { mao = false; f = Math.min(1, w / .55); px = o.xq + (o.xp - o.xq) * f; py = (y - alt) + (alt - this.q.h * z * .3) * f * f - Math.sin(f * Math.PI) * S; pr = d * f * 2.9; if (f >= 1) py -= Math.abs(Math.sin(Math.min(1, (w - .55) / .4) * Math.PI)) * S * .5; } if (u >= o.volta && u < o.volta + .35) pose = 'agacha';
      if (w > .3 && w < 1.3) grito(c, 'Ops!', x + d * S * 1.5, y - S * 2.4, S * .8);
    }
    if (u >= o.tin) {
      var a = u - o.tin; x = o.xs; pose = 'cima';
      if (o.gag === 'salta') {
        if (a < 1.5) { salto = (a % .5) / .5; } if (a >= 1.4) { f = sv((a - 1.4) / .25); mao = false; px = x + (sl[0] - x) * f; py = (y - alt - S * .75) + (sl[1] - y + alt + S * .75) * f; z = .72 + .28 * f; }
        if (a >= 1.65 && a < 3.45) { f = a - 1.65; rot = (o.xs < g.A.x + W * .4 ? 1 : -1) * 90 * GR * (f < .35 ? sv(f / .35) : f < 1.4 ? 1 : 1 - sv((f - 1.4) / .4)); b = false; caiu = true; if (f > .25 && f < 1.2) grito(c, 'Catrapum!', x, y - S * 2.1, S * .85); }
      } else if (a < .55) { f = sv((a - .1) / .45); mao = false; px = x + (sl[0] - x) * f; py = (y - alt) + (sl[1] - y + alt) * f - Math.sin(f * Math.PI) * S * .6; z = .72 + .28 * f; }
      var livre = o.fim - o.t0; if (o.gag === 'leva' && a > .85 && u < livre) {
        var r = a - .85, ss = this.slot(this.solta), pp = this.solta, chao = x - d * S * 2.3; b = false; mao = false; pose = r < 2.2 ? 'parado' : 'cima';
        if (r < .4) this.peca(c, pp, ss[0] + (x - ss[0]) * sv(r / .4), ss[1] + (y - S * 3.6 - ss[1]) * (r / .4) * (r / .4), r * 2, 1 - r * .7);
        else { rot = d * 88 * GR * (r < .75 ? sv((r - .4) / .35) : r < 1.8 ? 1 : 1 - sv((r - 1.8) / .4)); if (r < 2.2) caiu = true; if (r < 1.5) grito(c, 'Ai!', x + d * S * .8, y - S * 2.6, S); f = Math.min(1, (r - .4) / .45); if (r < 2.4) this.peca(c, pp, x + (chao - x) * f, (y - S * 3.6) + (S * 3.6 - this.q.h * z * .3) * f * f - Math.sin(f * Math.PI) * S * .8, -d * f * 3, z); else { f = sv((r - 2.4) / .5); if (f < 1) this.peca(c, pp, x + (ss[0] - x) * f, (y - alt) + (ss[1] - y + alt) * f - Math.sin(f * Math.PI) * S, (1 - f) * .5, .72 + .28 * f); } }
      }
      if (u >= livre) { x = o.xs + d * v * 1.15 * (u - livre); pose = 'corre'; b = false; rot = 0; mao = false; if (x < g.A.x - W * .2 || x > g.A.x + W * 1.2) return 0; } if (q >= o.tp) mao = false;
    }
    pessoa(c, o, x, y, S, q + k, pose, rot || (pose === 'corre' ? d * .1 : 0), salto, k, b && mao);
    if (mao) { px = x + (pose === 'corre' ? d * S * .3 : 0); py = y - alt - (salto != null ? Math.sin(salto * Math.PI) * S * .75 : 0) + Math.abs(Math.sin(q * 11)) * S * .08 * (pose === 'corre' ? 1 : 0); if (pose === 'agacha') py = y - S * 1.6; pr = Math.sin(q * 9 + k) * .06; }
    if (px != null && q < o.tp) this.peca(c, o.p, px, py, pr, z); if (caiu && Math.abs(rot) > 1.2) estrelas(c, x + (rot > 0 ? 1 : -1) * S * 3, y - S * 1.1, S * .7, q); return caiu && Math.abs(rot) > .6 ? 1 : 0;
  };
  /* tripé do microfone; com ou sem o microfone no topo */
  function tripe(c, x, y, h, mic, rot) { c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.lineCap = 'round'; c.strokeStyle = '#c9ced3'; c.lineWidth = h * .022; c.beginPath(); c.moveTo(0, -h * .1); c.lineTo(0, -h * .92); c.stroke(); c.strokeStyle = '#3a3f46'; c.lineWidth = h * .03; [[-.17, 0], [.17, 0], [.03, .03]].forEach(function (p) { c.beginPath(); c.moveTo(0, -h * .16); c.lineTo(p[0] * h, p[1] * h); c.stroke(); }); c.lineWidth = h * .034; c.beginPath(); c.moveTo(0, -h * .5); c.lineTo(0, -h * .58); c.moveTo(0, -h * .92); c.lineTo(-h * .07, -h * .95); c.stroke(); if (mic) { c.translate(-h * .09, -h * .955); c.rotate(-.5); c.fillStyle = '#17171d'; c.fillRect(-h * .02, -h * .01, h * .04, h * .13); c.fillStyle = '#8f959c'; c.beginPath(); c.arc(0, -h * .03, h * .042, 0, PI2); c.fill(); c.strokeStyle = 'rgba(20,20,26,.55)'; c.lineWidth = h * .004; for (var i = -2; i < 3; i++) { c.beginPath(); c.moveTo(i * h * .015, -h * .07); c.lineTo(i * h * .015, h * .01); c.moveTo(-h * .04, -h * .03 + i * h * .015); c.lineTo(h * .04, -h * .03 + i * h * .015); c.stroke(); } } c.restore(); }

  /* pinta um instante. op.ff(x, y dos pés, altura, {anda, gesto, fala}) desenha o apresentador; devolve true quando o cenário novo já encheu o ecrã */
  Cena.prototype.pinta = function (c, A, t, W, H, op) {
    var g, q, i, s = this, caidos = 0, chave = A.x + '|' + A.y + '|' + Math.round(A.w) + '|' + Math.round(A.h); if (!this.g || this.chave !== chave) { this.chave = chave; this.n = Math.max(0, this.n - 1); this.novo(A, t); } g = this.g; q = t - this.t0;
    c.drawImage(G.Cen.fundo(this.fundo, W, H), 0, 0, W, H); c.fillStyle = 'rgba(18,6,12,.28)'; c.fillRect(0, 0, W, H);
    // moldura
    var e = Math.min(1, Math.max(0, (q - this.quad) / .6)), cai = -(1 - e * e) * H * .8 + (e >= 1 ? Math.abs(Math.sin(Math.min(1, (q - this.quad - .6) / .35) * Math.PI)) * -H * .015 : 0), b = g.bw * .018;
    if (e > 0) { c.save(); c.translate(0, cai); c.strokeStyle = '#7a5230'; c.lineWidth = b * 1.5; c.lineCap = 'round'; [[.16, .06], [.84, .94]].forEach(function (p) { c.beginPath(); c.moveTo(g.bx + g.bw * p[0], g.by + g.bh); c.lineTo(g.bx + g.bw * p[1], g.gy - g.S * .7); c.stroke(); }); c.fillStyle = '#a9743c'; c.fillRect(g.bx - b * 1.6, g.by - b * 1.6, g.bw + b * 3.2, g.bh + b * 3.2); c.fillStyle = '#f4ead6'; c.fillRect(g.bx, g.by, g.bw, g.bh); c.globalAlpha = .13; c.drawImage(this.q.img, g.bx, g.by, g.bw, g.bh); c.globalAlpha = 1; c.restore(); }
    this.L.forEach(function (o) { if (q < o.tp) return; if (o.p === s.solta && q > s.tSolta && q < s.tSolta + 2.9) return; var l = s.slot(o.p), f = Math.min(1, (q - o.tp) / .25); s.peca(c, o.p, l[0], l[1], 0, 1 + Math.sin(f * Math.PI) * .07); });
    if (q > this.pronto - .3) { c.globalAlpha = Math.min(1, (q - this.pronto + .3) / .4); c.drawImage(this.q.img, g.bx, g.by, g.bw, g.bh); c.globalAlpha = 1; }
    // tripé, FF e personagens
    var ft = A.h * (A.alto ? .52 : .5), xT = A.x + A.w * .95, xF = A.x + A.w * .82, hT = ft * .8, prim = this.n === 1 && this.ff1, fx = xF, an = 0, vel = A.w * .3, ta = (xT - A.x + A.w * .16) / vel, te = .7;
    this.L.forEach(function (o, k) { if (q > o.t0 && q < o.fim + 5) caidos += s.leva(c, o, k, q); });
    if (q > this.pronto) this.festa.forEach(function (f, i) { var r = q - s.pronto, d = i % 2 ? -1 : 1, al = g.bx + g.bw * (.08 + i * .28), x0 = d > 0 ? A.x - A.w * .15 : A.x + A.w * 1.15, x = x0 + (al - x0) * sv(r / 1); pessoa(c, f, x, g.gy + (i % 2) * g.S * .15, g.S, q + i, r < 1 ? 'corre' : ['cima', 'danca2', 'salta', 'danca3'][i], 0, null, i); });
    if (prim && q < ta + te * 2 + 5) { // traz o tripé, sai pela direita, volta pela esquerda com o microfone
      if (q < ta) { fx = A.x - A.w * .16 + vel * q; an = 1; tripe(c, fx + ft * .3, g.gy, hT, false, .12 + Math.sin(q * 9) * .03); } else { var r = q - ta; tripe(c, xT, g.gy, hT, r > te + 1 + (xF - A.x + A.w * .16) / vel); if (r < .5) fx = xT - ft * .3; else if (r < .5 + te) { fx = xT - ft * .3 + vel * 1.3 * (r - .5); an = 1; } else { fx = Math.min(xF, A.x - A.w * .16 + vel * (r - .9 - te)); an = fx < xF ? 1 : 0; } }
    } else tripe(c, xT, g.gy, hT, true);
    this.cheio = !prim || (!an && q > ta + 3); var fala = !an && this.cheio ? (prim && q < ta + te + 9.5 ? 'Olá! Eu sou o FF, o vosso apresentador.' : q > this.pronto + .2 && q < this.pronto + 3.1 ? 'Leiam o código com o telemóvel.' : '') : '';
    op.ff(fx, g.gy + g.S * .3, ft, { anda: an, fala: fala, gesto: caidos ? ['gargalhada', 'ri_barriga', 'ri_joelho'][Math.floor(q / 2) % 3] : q > this.pronto ? 'entusiasmado' : null });
    GR2.forEach(function (z) { var m = z[3] * z[0].length * .33; solta(c, z[0], Math.min(A.x + A.w - m, Math.max(A.x + m, z[1])), z[2], z[3]); }); GR2 = [];
    // a imagem pronta cresce e passa a ser o cenário
    if (q > this.pronto + 3.2) { var f = sv((q - this.pronto - 3.2) / .9); c.drawImage(this.q.img, g.bx * (1 - f), g.by * (1 - f), g.bw + (W - g.bw) * f, g.bh + (H - g.bh) * f); if (f >= 1) return true; } return false;
  };
  G.Quebra = Cena;
})(this);
