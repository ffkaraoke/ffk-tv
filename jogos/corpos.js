/* FF JOGOS · corpos feitos com imagens. Cada corpo está cortado em partes (corpos/<nome>.webp) e corpos.json diz onde
   ficam as articulações. Aqui cada parte segue o osso correspondente da pessoa; a cara é a selfie. */
(function (G) {
  'use strict';
  var U = 64, D = null, IM = {}, SELF = new WeakMap();
  /* até onde desce o chapéu, capacete ou bico, que fica por cima da selfie */
  var ABA = { barrigudo: 1.98, viking: 2.18, zulu: 1.98, cozinheiro: 2.0, policia: 1.98, pirata: 2.08, galinha: 2.2, palhaco: 1.76, rei: 1.95, bailarina: 1.5 };
  fetch('corpos/corpos.json?v=4').then(function (r) { return r.json(); }).then(function (j) { D = j; Object.keys(j).forEach(function (k) { var i = new Image(); i.onload = function () { IM[k] = i; }; i.src = 'corpos/' + k + '.webp?v=4'; }); }).catch(function () { });
  function lim(v, a, b) { return v < a ? a : v > b ? b : v; }
  function med(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
  function parte(c, im, q) { if (q) c.drawImage(im, q[0], q[1], q[2], q[3], q[4] / U, q[5] / U, q[2] / U, q[3] / U); }
  /* desenha a parte que vai de A a B (na imagem) entre a e b (no ecrã) */
  function osso(c, im, q, A, B, a, b, u, minimo) {
    if (!q) return; var L = Math.hypot(B[0] - A[0], B[1] - A[1]), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    c.save(); c.translate(a[0], a[1]); c.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); c.scale(Math.max(l / L, u * minimo), u); c.rotate(-Math.atan2(B[1] - A[1], B[0] - A[0])); c.translate(-A[0], -A[1]); parte(c, im, q); c.restore();
  }
  /* selfie com o contorno esbatido, para se juntar ao corpo */
  function esbate(foto) {
    var v = SELF.get(foto); if (v) return v; v = document.createElement('canvas'); v.width = v.height = 200; var x = v.getContext('2d'), g;
    x.drawImage(foto, 0, 0, 200, 200); x.globalCompositeOperation = 'destination-in'; x.translate(100, 100); x.scale(.84, .96); g = x.createRadialGradient(0, 0, 84, 0, 0, 100); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 100, 0, 7); x.fill(); SELF.set(foto, v); return v;
  }
  function desenha(c, P, s, o) {
    var d = D && D[o.fato], im = IM[o.fato]; if (!d || !im) return null;
    var q = d.partes, mo = med(d.o[0], d.o[1]), ma = med(d.a[0], d.a[1]), alto = (d.t[0][1] + d.t[1][1]) / 2 - mo[1], u = 2.75 * s / alto, i, e;
    var om = med(P[3], P[4]), an = med(P[9], P[10]), vira = P[3][0] > P[4][0] + s * .12 ? 1 : 0, dx = om[0] - an[0], dy = om[1] - an[1], tl = Math.hypot(dx, dy) || 1, tr = lim(tl / s, .55, 1.08), th = lim(Math.atan2(dx, -dy), -1.3, 1.3), cs = Math.cos(th), sn = Math.sin(th);
    /* ponto preso ao tronco: da imagem para o ecrã (com a anca em 0,0) */
    function tr2(p) { var x = (p[0] - ma[0]) * u, y = (p[1] - ma[1]) * u * tr; return [x * cs - y * sn, x * sn + y * cs]; }
    /* mantém as proporções do corpo desenhado e copia só a direcção e a flexão da pessoa; fora: afasta do tronco o braço caído */
    function segue(de, p1, p2, nominal, L, fora) { var x = p2[0] - p1[0], y = p2[1] - p1[1], l = Math.hypot(x, y) || 1; if (fora) { var g = -fora * Math.max(0, y / l), x0 = x; x = x * Math.cos(g) - y * Math.sin(g); y = x0 * Math.sin(g) + y * Math.cos(g); } var r = lim(l / (nominal * s), .3, 1.12) * L * u; return [de[0] + x / l * r, de[1] + y / l * r]; }
    function comp(a, b) { return Math.hypot(b[0] - a[0], b[1] - a[1]); }
    var S = [], C = [], W = [], H = [], J = [], T = [];
    for (i = 0; i < 2; i++) {
      e = vira ? 1 - i : i; S[i] = tr2(d.o[i]); H[i] = tr2(d.a[i]);
      C[i] = segue(S[i], P[3 + e], P[5 + e], .5, comp(d.o[i], d.c[i]), i ? .42 : -.42); W[i] = segue(C[i], P[5 + e], P[7 + e], .5, comp(d.c[i], d.p[i]), i ? .3 : -.3);
      J[i] = segue(H[i], P[9 + e], P[11 + e], .85, comp(d.a[i], d.j[i])); T[i] = segue(J[i], P[11 + e], P[13 + e], .85, comp(d.j[i], d.t[i]));
    }
    var X = an[0], Y = Math.max(P[13][1], P[14][1]) - Math.max(T[0][1], T[1][1]); [S, C, W, H, J, T].forEach(function (l) { l.forEach(function (p) { p[0] += X; p[1] += Y; }); });
    var t = o.t || 0; c.imageSmoothingQuality = 'high';
    if (q.capa) { c.save(); c.translate(X, Y); c.rotate(th); c.transform(1, 0, Math.sin(t * 3.4) * .05 - th * .4, 1, 0, 0); c.scale(u, u * tr); c.translate(-ma[0], -ma[1]); parte(c, im, q.capa); c.restore(); }
    for (i = 0; i < 2; i++) osso(c, im, q[(i ? 'bD' : 'bE') + 1], d.o[i], d.c[i], S[i], C[i], u, .45);
    for (i = 0; i < 2; i++) { osso(c, im, q[(i ? 'pD' : 'pE') + 1], d.a[i], d.j[i], H[i], J[i], u, .4); osso(c, im, q[(i ? 'pD' : 'pE') + 2], d.j[i], d.t[i], J[i], T[i], u, .6); }
    c.save(); c.translate(X, Y); c.rotate(th); c.scale(u, u * tr); c.translate(-ma[0], -ma[1]); parte(c, im, q.torso); c.restore();
    // cabeça
    var pc = [d.cara[0], d.pesc], n = tr2(pc), ca = med(P[1], P[2]), hi = th + lim(Math.atan2(ca[0] - om[0], om[1] - ca[1]) - th, -.8, .8) * .55, foto = o.veste && o.veste.j;
    function cabeca(p) { var x = (p[0] - pc[0]) * u, y = (p[1] - pc[1]) * u; return [X + n[0] + x * Math.cos(hi) - y * Math.sin(hi), Y + n[1] + x * Math.sin(hi) + y * Math.cos(hi)]; }
    c.save(); c.translate(X + n[0], Y + n[1]); c.rotate(hi); c.scale(u, u); c.translate(-pc[0], -pc[1]); parte(c, im, q.cab);
    if (foto && foto.width) {
      var f = d.cara; c.save(); c.translate(f[0], f[1]); c.scale(-1, 1); c.drawImage(esbate(foto), -f[2] / .82, -f[3] / .94, f[2] * 2 / .82, f[3] * 2 / .94); c.restore();
      if (ABA[o.fato]) { c.beginPath(); c.moveTo(f[0] - 2.2, -1); c.lineTo(f[0] + 2.2, -1); c.lineTo(f[0] + 2.2, ABA[o.fato]); c.lineTo(f[0] + 1, ABA[o.fato]); c.quadraticCurveTo(f[0], ABA[o.fato] - .12, f[0] - 1, ABA[o.fato]); c.lineTo(f[0] - 2.2, ABA[o.fato]); c.clip(); parte(c, im, q.cab); }
    }
    c.restore();
    for (i = 0; i < 2; i++) osso(c, im, q[(i ? 'bD' : 'bE') + 2], d.c[i], d.p[i], C[i], W[i], u, .6);
    // devolve onde ficaram as mãos, os pés e a cabeça, para os jogos baterem certo com o que se vê
    var topo = cabeca([d.cara[0], d.topo]), R = [cabeca(d.cara), [topo[0], topo[1] + s * .7], [topo[0], topo[1] + s * .7]];
    for (i = 0; i < 2; i++) { e = vira ? 1 - i : i; R[3 + e] = S[i]; R[5 + e] = C[i]; R[7 + e] = W[i]; R[9 + e] = H[i]; R[11 + e] = J[i]; R[13 + e] = T[i]; }
    return R;
  }
  G.CorposFoto = { desenha: desenha, get prontos() { return Object.keys(IM).length; } };
})(this);
