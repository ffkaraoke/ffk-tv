/* FF JOGOS · a entrada do Pálankis quando o FF o chama: o imbondeiro abre-se, a câmara mostra as pernas, os braços, a capa, o peito e o rosto,
   e ele aparece de corpo inteiro. Imagens em entrada/ (b0..b3 busto: olhos fechados, meio abertos, abertos, a rir; w0..w3 a andar) e som em musica/entrada.mp3, que marca o tempo. */
(function (G) {
  'use strict';
  var PI2 = Math.PI * 2, FIM = 14.6, IM = {}, N = ['b0', 'b1', 'b2', 'b3', 'w0', 'w2', 'w3'], A = G.Palankis.arte, cac = {}, FT = 'px "Segoe UI",system-ui,Roboto,Arial,sans-serif';
  N.forEach(function (n) { var i = new Image(); i.onload = function () { IM[n] = i; }; i.src = 'entrada/' + n + '.webp?v=1'; });
  function mais(l) { l.forEach(function (n) { if (IM[n]) return; var i = new Image(); i.onload = function () { IM[n] = i; }; i.src = 'entrada/' + n + '.webp?v=1'; }); }
  function lim(v, a, b) { return v < a ? a : v > b ? b : v; } function sv(u) { u = lim(u, 0, 1); return u * u * (3 - 2 * u); } function mix(a, b, u) { return a + (b - a) * u; } function ac(n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
  function tela(k, w, h, f) { k += w + 'x' + h; if (!cac[k]) { var v = document.createElement('canvas'); v.width = Math.max(1, Math.round(w)); v.height = Math.max(1, Math.round(h)); f(v.getContext('2d'), v.width, v.height); cac[k] = v; } return cac[k]; }
  function brilho(c, x, y, r, cor, a) { if (a <= 0 || r <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, a); var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + cor + ',1)'); g.addColorStop(.35, 'rgba(' + cor + ',.42)'); g.addColorStop(1, 'rgba(' + cor + ',0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
  /* põe o ponto (u, v) da imagem no ponto (x, y) do ecrã; k = tamanho de cada ponto da imagem */
  function plano(c, n, u, v, x, y, k, r) { var i = IM[n]; if (!i) return; c.save(); c.translate(x, y); if (r) c.rotate(r); c.scale(k, k); c.drawImage(i, -u, -v); c.restore(); }

  /* ---------- o imbondeiro ---------- */
  function tronco(x, X, Y, h) { x.beginPath(); x.moveTo(X - h * .47, Y + h * .02); x.quadraticCurveTo(X - h * .33, Y - h * .03, X - h * .31, Y - h * .16); x.bezierCurveTo(X - h * .35, Y - h * .38, X - h * .3, Y - h * .56, X - h * .15, Y - h * .7); x.quadraticCurveTo(X, Y - h * .74, X + h * .15, Y - h * .7); x.bezierCurveTo(X + h * .3, Y - h * .56, X + h * .35, Y - h * .38, X + h * .31, Y - h * .16); x.quadraticCurveTo(X + h * .33, Y - h * .03, X + h * .48, Y + h * .02); x.quadraticCurveTo(X, Y + h * .06, X - h * .47, Y + h * .02); x.closePath(); }
  function oco(c, x, y, h, lado) { c.beginPath(); var w = h * .15, a = h * .56; if (!lado || lado < 0) { c.moveTo(x, y); c.lineTo(x - w * 1.12, y); c.bezierCurveTo(x - w * .95, y - a * .35, x - w * 1.15, y - a * .8, x, y - a); } else c.moveTo(x, y - a); if (!lado || lado > 0) { c.bezierCurveTo(x + w * 1.15, y - a * .8, x + w * .95, y - a * .35, x + w * 1.12, y); c.lineTo(x, y); } c.closePath(); }
  function folha(H) {
    return tela('arv', H * 1.7, H * 1.32, function (x, w, hh) {
      var h = H, X = w / 2, Y = hh - H * .1, i, k, R = [[-.12, -.64, -.42, -.84, -.74, -.93, .14], [-.07, -.66, -.24, -.95, -.36, -1.12, .13], [0, -.68, .03, -.95, -.02, -1.16, .14], [.07, -.66, .24, -.92, .36, -1.1, .13], [.12, -.64, .44, -.82, .75, -.9, .14], [-.3, -.8, -.48, -.98, -.58, -1.08, .05], [.3, -.8, .5, -.99, .58, -1.06, .05]]; x.lineCap = x.lineJoin = 'round';
      R.forEach(function (r) { for (k = 0; k < 14; k++) { var a = k / 14, b = (k + 1) / 14, f = function (q, o) { return (1 - q) * (1 - q) * r[o] + 2 * q * (1 - q) * r[o + 2] + q * q * r[o + 4]; }; x.strokeStyle = '#7a5a42'; x.lineWidth = h * r[6] * (1 - a * .78); x.beginPath(); x.moveTo(X + f(a, 0) * h, Y + f(a, 1) * h); x.lineTo(X + f(b, 0) * h, Y + f(b, 1) * h); x.stroke(); } });
      for (i = 0; i < 62; i++) { var r = R[i % 7], q = .72 + ac(i) * .42, fx = X + (r[0] * (1 - q) * (1 - q) + 2 * q * (1 - q) * r[2] + q * q * r[4]) * h + (ac(i + 70) - .5) * h * .22, fy = Y + (r[1] * (1 - q) * (1 - q) + 2 * q * (1 - q) * r[3] + q * q * r[5]) * h + (ac(i + 140) - .5) * h * .1; x.fillStyle = ['#3f6f31', '#5a8c3d', '#7cab4c'][Math.floor(i / 21) % 3]; x.beginPath(); x.ellipse(fx, fy, h * (.075 - .012 * Math.floor(i / 21)), h * .034, 0, 0, PI2); x.fill(); }
      tronco(x, X, Y, h); var g = x.createLinearGradient(X - h * .36, 0, X + h * .36, 0); g.addColorStop(0, '#6b4d38'); g.addColorStop(.25, '#b28a68'); g.addColorStop(.55, '#94704f'); g.addColorStop(1, '#4d3527'); x.fillStyle = g; x.fill(); x.save(); x.clip();
      for (i = 0; i < 46; i++) { var u = (i / 45 - .5) * 2, y0 = Y - h * (.72 - ac(i) * .5), y1 = Math.min(Y + h * .05, y0 + h * (.15 + ac(i + 9) * .5)); x.strokeStyle = i % 3 ? 'rgba(52,32,20,' + (.18 + ac(i + 3) * .25) + ')' : 'rgba(255,225,180,.16)'; x.lineWidth = h * (.004 + ac(i + 5) * .009); x.beginPath(); for (k = 0; k <= 10; k++) { var yy = mix(y0, y1, k / 10), e = (Y - yy) / h; x.lineTo(X + u * h * (.33 - .1 * Math.max(0, e - .45) / .25 * 1.1 + .13 * Math.max(0, .12 - e)) + Math.sin(k * 1.3 + i) * h * .006, yy); } x.stroke(); }
      [[-.2, -.5, .035], [.22, -.42, .03], [.2, -.2, .022], [-.23, -.24, .024]].forEach(function (n) { x.fillStyle = 'rgba(45,27,17,.5)'; x.beginPath(); x.ellipse(X + n[0] * h, Y + n[1] * h, h * n[2] * .75, h * n[2], 0, 0, PI2); x.fill(); x.strokeStyle = 'rgba(230,195,150,.35)'; x.lineWidth = h * .006; x.stroke(); }); x.restore();
    });
  }
  /* o oco por dentro: luz dourada */
  function dentro(c, x, y, h, t) { var g = c.createRadialGradient(x, y - h * .27, h * .02, x, y - h * .27, h * .34); g.addColorStop(0, '#fff6c8'); g.addColorStop(.35, '#ffc53a'); g.addColorStop(.75, '#9a4a12'); g.addColorStop(1, '#2d130a'); c.fillStyle = g; c.fillRect(x - h * .22, y - h * .6, h * .44, h * .62); }
  /* (x, y) = meio do tronco ao nível do chão; h = tamanho; ab = porta de 0 (fechada) a 1 (aberta); racha = luz a sair pelas fendas; figura = desenha o que está lá dentro */
  function arvore(c, x, y, h, H, ab, racha, t, figura) {
    var f = folha(H), k = h / H, ox = f.width / 2, oy = f.height - H * .1, d; c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(x, y + h * .015, h * .56, h * .045, 0, 0, PI2); c.fill(); c.drawImage(f, x - ox * k, y - oy * k, f.width * k, f.height * k);
    if (ab > 0) {
      c.save(); oco(c, x, y, h); c.clip(); dentro(c, x, y, h, t); if (figura) figura(); c.restore();
      for (d = -1; d < 2; d += 2) { var e = x + d * h * .165, s = 1 - ab * .86; c.save(); c.translate(e, 0); c.scale(s, 1); c.translate(-e, 0); oco(c, x, y, h, d); c.clip(); c.drawImage(f, x - ox * k, y - oy * k, f.width * k, f.height * k); c.fillStyle = 'rgba(30,14,6,' + .55 * ab + ')'; c.fillRect(x - h * .2, y - h * .6, h * .4, h * .62); c.restore(); }
    }
    if (racha > 0) { c.save(); c.lineJoin = 'round'; c.globalCompositeOperation = 'lighter'; [[.05, .22], [.022, .5], [.007, 1]].forEach(function (l) { c.strokeStyle = 'rgba(255,196,60,' + l[1] * racha + ')'; c.lineWidth = h * l[0]; oco(c, x, y, h); c.stroke(); if (ab < .05) { c.beginPath(); for (var i = 0; i <= 9; i++) c.lineTo(x + (ac(i) - .5) * h * .025, y - h * .56 * i / 9 * Math.min(1, racha * 1.4)); c.stroke(); } }); c.restore(); }
  }
  function raios(c, x, y, r, t, a, n) { if (a <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, y); c.fillStyle = 'rgba(255,214,110,' + a + ')'; for (var i = 0; i < (n || 14); i++) { var b = i / (n || 14) * PI2 + t * .12, w = .05 + .05 * ac(i); c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(b - w) * r, Math.sin(b - w) * r); c.lineTo(Math.cos(b + w) * r, Math.sin(b + w) * r); c.fill(); } c.restore(); }

  /* ---------- fundos dos planos de perto ---------- */
  function fundoDentro(c, W, H, t, lx, ly) {
    c.drawImage(tela('den', W, H, function (x, w, h) { x.fillStyle = '#2a140b'; x.fillRect(0, 0, w, h); for (var i = 0; i < 40; i++) { x.strokeStyle = i % 2 ? 'rgba(120,68,34,.5)' : 'rgba(20,8,4,.5)'; x.lineWidth = h * (.012 + ac(i) * .02); x.beginPath(); for (var k = 0; k <= 12; k++) x.lineTo(w * (i / 39) + Math.sin(k * .9 + i * .5) * h * .03 + (i / 39 - .5) * w * .25 * Math.abs(k / 12 - .5), h * k / 12); x.stroke(); } }), 0, 0);
    brilho(c, W * lx, H * ly, H * 1.05, '255,176,60', .95); raios(c, W * lx, H * ly, W, t, .1, 16); brilho(c, W * lx, H * ly, H * .4, '255,240,180', .8);
  }
  function fundoFora(c, W, H, t, z) { // a floresta desfocada: desenhada muito pequena e esticada
    var m = tela('for', 64, 36, function (x) { var g = document.createElement('canvas'); g.width = 640; g.height = 360; var q = g.getContext('2d'); A.mata(q, 640, 360, 'maiombe', 0); arvore(q, 320, 330, 430, 430, 1, 0, 0); x.imageSmoothingEnabled = true; var h = document.createElement('canvas'); h.width = 160; h.height = 90; h.getContext('2d').drawImage(g, 0, 0, 160, 90); x.drawImage(h, 0, 0, 64, 36); }); c.imageSmoothingEnabled = true; c.drawImage(m, -W * (z - 1) / 2, -H * (z - 1) / 2, W * z, H * z); c.fillStyle = 'rgba(30,10,4,.35)'; c.fillRect(0, 0, W, H); raios(c, W * .5, H * .55, W, t, .07, 14);
  }
  function faiscas(c, W, H, t, n) { c.save(); c.globalCompositeOperation = 'lighter'; for (var i = 0; i < n; i++) { var q = (t * (.1 + ac(i) * .16) + ac(i + 50)) % 1; c.fillStyle = 'rgba(255,' + Math.round(170 + 70 * ac(i + 7)) + ',90,' + .75 * Math.sin(q * Math.PI) + ')'; c.beginPath(); c.arc(W * (ac(i + 20) + .03 * Math.sin(t * 1.3 + i)), H * (1.05 - q * 1.1), H * (.003 + .006 * ac(i + 30)), 0, PI2); c.fill(); } c.restore(); }
  /* uma risca de luz que passa pelo plano */
  function luz(c, W, H, q) { if (q <= 0 || q >= 1) return; c.save(); c.globalCompositeOperation = 'lighter'; c.translate(mix(-W * .3, W * 1.3, q), H / 2); c.rotate(.35); var g = c.createLinearGradient(-H * .22, 0, H * .22, 0); g.addColorStop(0, 'rgba(255,220,140,0)'); g.addColorStop(.5, 'rgba(255,232,170,.42)'); g.addColorStop(1, 'rgba(255,220,140,0)'); c.fillStyle = g; c.fillRect(-H * .22, -H, H * .44, H * 2); c.restore(); }
  function sombras(c, W, H) { c.drawImage(tela('som', 160, 90, function (x) { var g = x.createRadialGradient(80, 45, 30, 80, 45, 95); g.addColorStop(0, 'rgba(10,2,4,0)'); g.addColorStop(1, 'rgba(10,2,4,.8)'); x.fillStyle = g; x.fillRect(0, 0, 160, 90); }), 0, 0, W, H); }
  /* a capa a ondular: a imagem vai às fatias; do lado do corpo não mexe */
  function capa(c, n, u, v, x, y, k, t, x0, x1) { var i = IM[n], a, p, s = 9; if (!i) return; c.save(); c.translate(x, y); c.scale(k, k); for (a = 0; a < i.height; a += s) { p = Math.max(0, (a - 430) / 800); c.drawImage(i, 0, a, x1, s + 1, -u + Math.sin(a * .011 - t * 6) * 26 * p - 30 * p, a - v, x1, s + 1); } c.restore(); }
  function pano(c, W, H, q, t) { // a capa vermelha varre o ecrã inteiro
    if (q <= 0 || q >= 1) return; var x0 = mix(-W * 1.5, W * 1.15, q), i, k, n = 13, w = W * 1.35 / n; c.save(); for (i = 0; i < n; i++) { c.fillStyle = ['#7d0f12', '#a8161a', '#cf2427', '#e33a35', '#b81b1f'][i % 5]; c.beginPath(); for (k = 0; k <= 10; k++) c.lineTo(x0 + i * w + Math.sin(k * .55 + t * 7 + i * .35) * H * .05 - k * H * .025, H * k / 10); for (k = 10; k >= 0; k--) c.lineTo(x0 + (i + 1) * w + 2 + Math.sin(k * .55 + t * 7 + (i + 1) * .35) * H * .05 - k * H * .025, H * k / 10); c.fill(); } c.strokeStyle = '#e8b23a'; c.lineWidth = H * .016; c.beginPath(); for (k = 0; k <= 10; k++) c.lineTo(x0 + n * w + Math.sin(k * .55 + t * 7 + n * .35) * H * .05 - k * H * .025, H * k / 10); c.stroke(); c.restore();
  }
  function vulto(n) { return tela('vul' + n, IM[n].width, IM[n].height, function (x, w, h) { x.drawImage(IM[n], 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#1c0b08'; x.fillRect(0, 0, w, h); }); }
  function floresta(c, W, H, t) { A.mata(c, W, H, 'maiombe', 0); A.papagaio(c, W * (1.1 - (t * .1) % 1.4), H * (.2 + .03 * Math.sin(t * 2)), H * .045, t); }

  /* ---------- os planos ---------- */
  function entra(c, W, H, u, t) {
    var q, k, x, y, i, s, tr = 0; c.save(); c.fillStyle = '#12060c'; c.fillRect(0, 0, W, H);
    if (u < 3) { // o imbondeiro treme, racha com luz e abre-se
      var ab = sv((u - 1.75) / .95), ra = lim((u - .75) / .8, 0, 1) * (1 - .5 * ab), ht = H * (.7 + .22 * sv((u - .2) / 1.6)), z = 1 + .1 * sv(u / 1.7) + .75 * Math.pow(lim((u - 1.7) / 1.3, 0, 1), 2); tr = u > .7 && u < 2.7 ? Math.sin(u * 71) * H * .005 : 0; y = H * .87;
      c.save(); c.translate(W / 2 + tr, H * .6); c.scale(z, z); c.translate(-W / 2, -H * .6); floresta(c, W, H, t); c.fillStyle = 'rgba(24,8,30,' + .42 * lim(u / .9, 0, 1) + ')'; c.fillRect(-W * .1, -H * .1, W * 1.2, H * 1.2);
      if (ab > 0) raios(c, W / 2, y - H * .25, W * .9, t, .16 * ab, 16);
      arvore(c, W / 2, y, ht, H, ab, ra, t, function () { if (!IM.w2) return; var a = lim((u - 2) / .6, 0, 1), v = vulto('w2'), e = ht * .51 / 1190; c.globalAlpha = a; c.drawImage(v, W / 2 - 350 * e, y - H * .005 - 1300 * e, v.width * e, v.height * e); c.globalAlpha = 1; if (a > .5) brilho(c, W / 2 - 40 * e, y - 1060 * e, H * .05, '255,90,30', (a - .5) * 2); });
      brilho(c, W / 2, y - H * .26, H * (.2 + .5 * ab), '255,190,70', .22 * ra + .3 * ab);
      for (i = 0; i < 16; i++) { q = (u - .8 - ac(i) * 1.2) / 1.6; if (q < 0 || q > 1) continue; c.save(); c.translate(W * (.5 + (ac(i + 9) - .5) * .62) + Math.sin(q * 9 + i) * H * .03, H * (.05 + q * .8)); c.rotate(q * 8 + i); c.fillStyle = i % 2 ? '#7cab4c' : '#b98a35'; c.beginPath(); c.ellipse(0, 0, H * .014, H * .006, 0, 0, PI2); c.fill(); c.restore(); }
      if (u > .7) A.po(c, W / 2, y + H * .02, H * .34, ((u - .7) % .7) / .7, '#d9c096'); c.restore();
      if (u > 2.72) { c.fillStyle = 'rgba(255,240,195,' + sv((u - 2.72) / .28) + ')'; c.fillRect(0, 0, W, H); }
    } else if (u < 5) { // as pernas: dois passos para fora do oco e a câmara sobe das botas ao cinto
      var P = [3.42, 4.12], n = u < 3.78 ? 'w2' : 'w3', p = u < 3.78 ? P[0] : P[1], sob = sv((u - 4.15) / .85); k = H * mix(.00165, .00185, (u - 3) / 2); q = u - p; if (q > 0 && q < .3) tr = Math.sin(q * 85) * H * .012 * (1 - q / .3);
      fundoDentro(c, W, H, t, .5, .42); s = H * .87 + sob * H * .62; c.fillStyle = '#3a2012'; c.beginPath(); c.moveTo(0, s + tr); c.quadraticCurveTo(W * .5, s - H * .05 + tr, W, s + tr); c.lineTo(W, H * 1.8); c.lineTo(0, H * 1.8); c.fill(); c.fillStyle = 'rgba(255,190,90,.3)'; c.beginPath(); c.ellipse(W * .5, s + H * .03 + tr, W * .36, H * .05, 0, 0, PI2); c.fill();
      var ar = q < 0 ? Math.sin(lim(-q / .36, 0, 1) * Math.PI / 2) : 0; x = W * (.52 - .1 * ar) + W * .02 * (u - 3); plano(c, n, n === 'w2' ? 365 : 330, 1290, x, s + H * .02 - ar * H * .13 + tr, k, -ar * .05);
      P.forEach(function (z) { var e = u - z; if (e > 0 && e < .8) { A.po(c, W * .56, s + H * .03, H * .34, e / .8, '#e2bd86'); A.onda(c, W * .56, s + H * .03, H * .5, e / .5, '#ffc53a'); } }); luz(c, W, H, (u - 4.2) / .8);
      // as bordas do oco, a ficar para trás
      q = (u - 3) / 2; c.fillStyle = '#160906'; for (i = -1; i < 2; i += 2) { x = W * (.5 + i * mix(.4, .56, q)); c.beginPath(); c.moveTo(x, -5); for (k = 0; k <= 8; k++) c.lineTo(x + i * Math.sin(k * 1.1) * H * .035, H * k / 8 + 5); c.lineTo(W * (.5 + i * .8), H + 5); c.lineTo(W * (.5 + i * .8), -5); c.fill(); }
    } else if (u < 6.5) { // o braço: do ombro à mão fechada
      q = (u - 5) / 1.5; fundoDentro(c, W, H, t, .72, .4); s = sv(q * 1.25); x = mix(225, 372, s); y = mix(520, 655, s); k = H * mix(.0028, .0036, q); s = u - 6; tr = s > 0 && s < .25 ? Math.sin(s * 90) * H * .01 * (1 - s / .25) : 0; plano(c, 'w2', x, y, W * .5 + tr, H * .5, k, mix(-.1, .02, sv(q))); luz(c, W, H, (u - 5.25) / .75); if (s > 0) { brilho(c, W * .5 + (423 - x) * k, H * .5 + (600 - y) * k, H * .5, '255,200,90', .6 * (1 - s / .45)); }
    } else if (u < 8) { // a capa ao vento
      q = (u - 6.5) / 1.5; fundoFora(c, W, H, t, 1.3 + q * .15); k = H * mix(.00175, .0015, q); capa(c, 'w2', mix(150, 235, q), mix(930, 760, q), W * .42, H * .5, k, t, 0, IM.w2 ? IM.w2.width : 1); for (i = 0; i < 9; i++) { s = (u * 1.7 + ac(i)) % 1; c.strokeStyle = 'rgba(255,255,255,' + .35 * Math.sin(s * Math.PI) + ')'; c.lineWidth = H * .004; c.beginPath(); c.moveTo(W * (1.2 - s * 1.5), H * (.1 + ac(i + 4) * .8)); c.lineTo(W * (1.35 - s * 1.5), H * (.09 + ac(i + 4) * .8)); c.stroke(); }
    } else if (u < 12.2) { // o peito, a câmara sobe para o rosto, os olhos abrem-se e vem o zoom
      var e1 = sv((u - 9.3) / .85), e2 = sv((u - 10.55) / .35), e3 = lim((u - 10.9) / 1.3, 0, 1), f = u < 10.3 ? 'b0' : u < 10.4 ? 'b1' : u < 11.45 ? 'b2' : 'b3'; fundoFora(c, W, H, t, 1.35 + e1 * .25 + e2 * .35);
      k = H * (mix(mix(.0022, .0025, lim((u - 8) / 1.3, 0, 1)), .00165, e1) + .00095 * e2 + .00018 * e3); x = mix(362, 358, e1); y = mix(800, 455, e1) + 5 * e2; s = u - 10.55; tr = s > 0 && s < .35 ? Math.sin(s * 80) * H * .01 * (1 - s / .35) : 0; var rs = 1 + .004 * Math.sin(t * 2.4); plano(c, f, x, y, W * .5 + tr, H * .5, k * rs);
      if (u < 9.5) { brilho(c, W * .5, H * .5, H * .55, '255,205,90', .5 * Math.sin(lim((u - 8.05) / .9, 0, 1) * Math.PI)); luz(c, W, H, (u - 8.35) / .8); }
      if (u >= 10.35) { s = u - 10.35; q = s < .5 ? 1 : Math.max(.22, 1 - (s - .5) * 1.1); i = W * .5 + tr + (289 - x) * k; y = H * .5 + (422 - y) * k; brilho(c, i, y, H * (.16 + .3 * q), '255,90,30', .75 * q); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.max(0, q - .25); var g = c.createLinearGradient(i - W * .6, 0, i + W * .6, 0); g.addColorStop(0, 'rgba(255,110,40,0)'); g.addColorStop(.5, 'rgba(255,225,170,1)'); g.addColorStop(1, 'rgba(255,110,40,0)'); c.fillStyle = g; c.fillRect(i - W * .6, y - H * .006, W * 1.2, H * .012); c.restore(); }
    } else { // de corpo inteiro, à frente do imbondeiro aberto
      q = u - 12.2; k = 1.12 - .12 * sv(q / 1.2); c.save(); c.translate(W / 2, H * .7); c.scale(k, k); c.translate(-W / 2, -H * .7); floresta(c, W, H, t); raios(c, W / 2, H * .55, W, t, .16, 16); arvore(c, W / 2, H * .75, H * .78, H, 1, .25, t); brilho(c, W / 2, H * .5, H * .42, '255,190,70', .35);
      A.onda(c, W / 2, H * .8, H * .5, q / .7); A.po(c, W / 2, H * .8, H * .26, q / .9); G.Palankis.pose(c, q < 1.15 ? 'maos' : 'punho', W / 2, H * .8, H * .68, { e: 1 + .006 * Math.sin(t * 4) }); c.restore();
      s = sv((q - .3) / .35); if (s > 0) { c.save(); c.globalAlpha = s; c.fillStyle = 'rgba(18,6,12,.82)'; c.fillRect(0, H * .815, W, H * .185); c.fillStyle = '#ff4f93'; c.fillRect(0, H * .815, W * s, H * .008); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#FFD400'; c.font = '900 ' + Math.round(H * .1 * (1.35 - .35 * s)) + FT; c.fillText('PÁLANKIS', W / 2, H * .885); c.fillStyle = '#fff'; c.font = '700 ' + Math.round(H * .036) + FT; c.fillText('O Guardião da Natureza Angolana', W / 2, H * .957); c.restore(); }
    }
    if (u >= 3 && u < 12.2) { faiscas(c, W, H, t, 26); sombras(c, W, H); } pano(c, W, H, (u - 7.55) / .95, t);
    [3, 5, 6.5, 12.2].forEach(function (z, i) { s = u - z; if (s >= 0 && s < .2) { c.fillStyle = 'rgba(255,240,205,' + (i ? .55 : 1) * (1 - s / .2) + ')'; c.fillRect(0, 0, W, H); } });
    s = H * .085 * (u < 12.2 ? sv(u / .6) : 1 - sv((u - 12.2) / .4)); c.fillStyle = '#000'; c.fillRect(0, 0, W, s); c.fillRect(0, H - s, W, s);
    G.Palankis.passa(c, W, H, u / .9 + .5); G.Palankis.passa(c, W, H, (u - FIM) / .9 + .5); c.restore();
  }
  G.Entrada = { entra: entra, arvore: arvore, arte: { plano: plano, brilho: brilho, raios: raios, faiscas: faiscas, sombras: sombras, vulto: vulto, tela: tela, luz: luz, mais: mais, tem: function (n) { return !!IM[n]; } }, fim: FIM, pronta: function () { return N.every(function (n) { return IM[n]; }); }, musica: { k: 'entrada', t: 'A entrada do Pálankis', u: 'musica/entrada.mp3?v=1', local: true }, limpa: function () { cac = {}; } };
})(this);
