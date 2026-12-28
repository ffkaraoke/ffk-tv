/* FF JOGOS · o apresentador FF: 12 gestos. O gesto é escolhido pelo que ele está a dizer. */
(function (G) {
  'use strict';
  var N = 'saudacao explicando apresentando ouvindo pensativo entusiasmado surpreso convidando silencio contando duvida agradecimento falar aponta risinho ri_mao ri ri_aponta ri_barriga gargalhada ri_joelho anda0 anda1 anda2 anda3'.split(' '), IM = {}, CARAS = {}, AT = {}, pisca = 0, olhar = -1, tOlhar = 0, atual = 'falar', antes = '', tM = -9;
  N.forEach(function (n) { var i = new Image(); i.onload = function () { IM[n] = i; }; i.src = 'apresentador/' + n + '.webp?v=41'; });
  /* cara falante: 9 bocas e 6 pares de olhos, já encaixados em cada gesto (c_geral.webp serve os gestos que têm a cabeça no mesmo sítio) */
  fetch('apresentador/caras.json?v=41').then(function (r) { return r.json(); }).then(function (j) { CARAS = j; ['geral', 'ouvindo', 'surpreso', 'contando', 'anda0', 'anda1', 'anda2', 'anda3'].forEach(function (n) { var i = new Image(); i.onload = function () { AT[n] = i; }; i.src = 'apresentador/c_' + n + '.webp?v=41'; }); }).catch(function () { });
  function cara(c, n, w, h, t, o) {
    var d = CARAS[n], im = d && AT[d.a], k = h / 480, b = o.fala ? G.Som.boca(o.texto, t - o.em) : o.ri ? 8 : -1, e = -1, B, O; if (!d || !im) return; B = d.b; O = d.o;
    if (t > pisca) pisca = t + 2.2 + Math.random() * 2.8; var f = pisca - t; if (f < .19) e = f > .14 || f < .05 ? 0 : 1; // piscar
    else if (/^anda/.test(n)) e = -1; else if (n === 'surpreso') e = 4; else if (o.ri || (n === 'entusiasmado' && o.fala)) e = 5;
    else if (n === 'falar') { if (t > tOlhar) { tOlhar = t + 1.6 + Math.random() * 3; olhar = Math.random() < .3 ? 2 + Math.floor(Math.random() * 2) : -1; } if (!o.fala) e = olhar; }
    function p(q, i, y0) { c.drawImage(im, i * q[2], y0, q[2], q[3], -w / 2 + q[0] * k, -h + q[1] * k, q[2] * k * d.s, q[3] * k * d.s); }
    if (b >= 0) p(B, b, 0); if (e >= 0) p(O, e, B[3]);
  }
  /* da regra mais específica para a mais geral; o texto chega sem acentos nem pontuação */
  var R = [
    [/contagem de registo|codigo qr/, 'aponta'], [/vosso novo amigo/, 'saudacao'],
    [/obrigado|palmas para/, 'agradecimento'], [/bem vindos|^ola|ja esta no jogo/, 'saudacao'],
    [/rebentou|\bbum\b|baixa$|^baixa|tronco|rebentar|bombas|cuidado/, 'surpreso'],
    [/ninguem acertou|ninguem pontuou|empate|mexam se$|errar|mentira levantem|perde|enganar/, 'duvida'],
    [/estatua|vermelho|quietos|nao se mexam|nao saltem|nao disser|parem|repetir|nao toquem|a ver$|^anao/, 'silencio'],
    [/grande campeao|ganhou|melhor danca e|parabens|registo feito|muito bem|posicao certa|passou para a frente|meta|^ja$|boa\b|gigante|verde$|lugar certo|todos os concorrentes/, 'entusiasmado'],
    [/^\d+$|segundos|^primeiro|segundo|terceiro|tres respostas|pontos|cinco jogos|cada segundo/, 'contando'],
    [/quanto e|qual|verdade ou mentira|descubram|pensem|resolvida|numeros/, 'pensativo'],
    [/quando eu disser|eu digo|se eu disser|o ff manda/, 'ouvindo'],
    [/proximo jogo|campeonato|vai ser|direita|no meio do ecra|aparece|circulo amarelo|resposta certa/, 'apresentando'],
    [/venha|vez de|lugares|levantem|levante|aproxime|afaste|esquerda|agora danca|dentro|fora/, 'convidando']
  ];
  function gesto(t) { var s = G.Som.norma(t), i; for (i = 0; i < R.length; i++) if (R[i][0].test(s)) return R[i][1]; return 'explicando'; }
  var vezA = 0, riso = 0, riAte = -9, riQ = 'ri';
  function muda(n, t) { if (n === atual) return; antes = atual; atual = n; tM = t; }
  /* em frases compridas vai variando o gesto, para não ficar parado */
  function escolhe(o, t) {
    var g; if (o.anda) { if (!/^anda/.test(atual) || (o.anda > 0) !== /[23]$/.test(atual)) { vezA++; muda('anda' + (o.anda > 0 ? 2 + vezA % 2 : vezA % 2), t); } return; }
    // depois de uma boa notícia ou de uma asneira engraçada, ri-se um bocado
    if (o.fala) { g = gesto(o.texto); riso = g === 'entusiasmado' ? 1 : /rebentou|baixa|enganar|errar|mexam/.test(G.Som.norma(o.texto)) ? 2 : 0; } else if (riso && !o.gesto) { var L = riso === 1 ? ['ri', 'gargalhada', 'ri_barriga'] : ['risinho', 'ri_joelho', 'ri_barriga']; riQ = L[Math.floor(Math.random() * 3)]; riAte = t + 2.8; riso = 0; if (G.Som.risada) G.Som.risada('ff'); }
    if (!o.fala && !o.gesto && t < riAte) { muda(riQ, t); return; }
    if (!o.fala && o.calado === 'agradecimento') { muda(['agradecimento', 'ri', 'ri_barriga', 'falar', 'gargalhada', 'ri_joelho'][Math.floor(t / 2.8) % 6], t); return; } if (o.gesto) g = o.gesto; else if (!o.fala) g = o.calado || 'falar';
    else { var ps = o.texto.split(/[.!?:]\s+/).filter(Boolean), k = 0, n = 0, tot = o.texto.length, em = (t - o.em) * 14; for (; k < ps.length - 1; k++) { n += ps[k].length + 2; if (em < n) break; } g = gesto(ps[Math.min(k, ps.length - 1)] || o.texto); if (t - o.em > 1.3 && (g === 'silencio' || g === 'pensativo')) g = 'falar'; else { k = Math.floor((t - o.em) / 2.2) % 3; if (g === 'entusiasmado' && k) g = k === 1 ? 'ri_mao' : 'ri_aponta'; if (g === 'explicando' && k) g = k === 1 ? 'aponta' : 'convidando'; } }
    muda(g, t); return g;
  }
  /* pernas a caminhar: d = 1 para a direita, -1 para a esquerda; f = fase do passo.
     A perna dobra na anca, no joelho e no tornozelo; caminha() devolve quanto o corpo desce para o pé de apoio tocar no chão */
  var PER = new Image(); PER.src = 'apresentador/pernas.webp?v=41';
  function passo(f) { var a = Math.sin(f) * .42, co = Math.cos(f), si = Math.sin(f), s = a - Math.max(0, co) * .85 - .05, z = co < 0 ? .2 * Math.pow(Math.max(0, si), 3) - .27 * Math.pow(Math.max(0, -si), 3) : s * .6, y = 427 + 124 * Math.cos(a) + 107 * Math.cos(s); return { a: a, s: s, z: z, y: y + Math.max(-86 * -Math.sin(z) * -1 + 50 * Math.cos(z), 12 * Math.sin(z) + 55 * Math.cos(z)) }; }
  function perna(c, q, longe) {
    var y0 = longe ? 290 : 0; c.save(); c.translate(320 + (longe ? -10 : 8), 427); c.rotate(q.a); c.save(); c.translate(0, 124); c.rotate(q.s - q.a);
    c.save(); c.translate(0, 107); c.rotate(q.z - q.s); c.drawImage(PER, 130, y0, 140, 90, -100, -20, 140, 90); c.restore();
    c.fillStyle = longe ? '#171818' : '#232425'; c.beginPath(); c.arc(-3, 0, 30, 0, 6.2832); c.fill(); c.drawImage(PER, 0, y0 + 147, 130, 143, -65, -2, 130, 143); c.restore();
    c.drawImage(PER, 0, y0 + 8, 130, 144, -65, -17, 130, 144); c.restore();
  }
  function caminha(c, d, f) { var p = passo(f), l = passo(f + Math.PI), de = 716 - Math.max(p.y, l.y); c.translate(0, de); c.save(); if (d > 0) { c.translate(640, 0); c.scale(-1, 1); } c.fillStyle = '#1d1e1f'; c.beginPath(); c.moveTo(272, 416); c.lineTo(368, 416); c.lineTo(360, 462); c.lineTo(280, 462); c.fill(); perna(c, l, true); perna(c, p, false); c.restore(); }
  /* o FF a dançar: a imagem é cortada em tiras; os pés ficam no chão, os joelhos dobram, a anca vai para um lado e os ombros e a cabeça respondem para o outro.
     (x, y) são os pés, h a altura toda. Muda de braços a cada dois tempos e de passo a cada oito */
  var DZ = document.createElement('canvas'), dz = null, BR = ['entusiasmado', 'apresentando', 'saudacao', 'ri_mao', 'aponta', 'ri_barriga', 'entusiasmado', 'explicando', 'ri_aponta', 'convidando', 'saudacao', 'ri'];
  function danca(c, x, y, h, t, o) {
    var bpm = o.bpm || 116, bt = t * bpm / 60, fi = bt * Math.PI, s = Math.sin(fi), passoD = Math.floor(bt / 8) % 4, n = BR[Math.floor(bt / 2) % BR.length], im = IM[n] || IM.falar, k = h / 710, i, a = Math.abs(s); if (!im) return false; if (!dz) { DZ.width = 640; DZ.height = 740; dz = DZ.getContext('2d'); }
    if (n !== atual) { antes = atual; atual = n; tM = t; } dz.setTransform(1, 0, 0, 1, 0, 0); dz.clearRect(0, 0, 640, 740); dz.drawImage(im, 0, 0); dz.translate(320, 480); cara(dz, n, 640, 480, t, { fala: o.fala, texto: o.texto || '', em: o.em || 0, ri: !o.fala }); dz.setTransform(1, 0, 0, 1, 0, 0);
    var anca = [30, 20, 44, 16][passoD], dob = [.1, .17, .07, .2][passoD], ombro = [-20, 14, -30, -8][passoD], cab = [16, 24, 22, 6][passoD], gira = [.03, .06, .02, .09][passoD], lado = passoD === 1 ? Math.sin(fi / 2) * 46 : passoD === 3 ? Math.sin(fi / 4) * 30 : 0;
    /* desvio para o lado conforme a altura na imagem: cabeça, ombros, anca, joelho, pé */
    var P = [[0, cab + 6], [120, cab], [250, ombro], [490, anca], [600, anca * .62], [700, 0], [740, 0]];
    function dx(v) { for (var j = 1; j < P.length; j++) if (v <= P[j][0]) { var q = (v - P[j - 1][0]) / (P[j][0] - P[j - 1][0]); q = q * q * (3 - 2 * q); return (P[j - 1][1] + (P[j][1] - P[j - 1][1]) * q) * s; } return 0; }
    c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(lado, 0, 150 - a * 12, 18, 0, 0, 6.2832); c.fill(); c.translate(lado, 0); c.rotate(s * gira * .5);
    var L0 = 500, PE0 = 717, pl = PE0 - L0, e1 = 1 - dob * a - .1 * Math.max(0, s), e2 = 1 - dob * a - .1 * Math.max(0, -s), cintura = -pl * Math.max(e1, e2), v;
    /* pernas: cada metade dobra por sua conta; o pé do lado livre levanta */
    /* cada tira é inclinada para encaixar na seguinte, por isso as bordas ficam lisas */
    function tira(x0, lg, v, a1, yy, z) { var m = (dx(v + a1) - dx(v)) / (a1 * z); c.save(); c.transform(1, 0, m, 1, dx(v) - m * yy, 0); c.drawImage(DZ, x0, v, lg, Math.min(a1 + 1, 740 - v), x0 - 320, yy, lg, (a1 + 1) * z + .3); c.restore(); }
    [[0, 319, e1], [319, 321, e2]].forEach(function (z) { for (v = L0; v < 736; v += 12) tira(z[0], z[1], v, 12, cintura + (v - L0) * z[2], z[2]); });
    var za = (L0 + a * -4) / L0; for (v = 0; v < L0; v += 10) tira(0, 640, v, 10, cintura - (L0 - v) * za, za);
    c.restore(); return true;
  }
  /* desenha com a cintura em y; h é a altura do boné à cintura; as pernas ficam por baixo (até y + PE*h). o.busto: sem pernas; o.anda: a caminhar (1 direita, -1 esquerda), o.passo: fase do passo */
  function desenha(c, x, y, h, t, o) {
    escolhe(o, t); var q = Math.min(1, (t - tM) / .22), w = h * 4 / 3, b = o.fala ? Math.abs(Math.sin(t * 7.5)) * .012 : Math.sin(t * 1.6) * .004, im = IM[atual], ia = IM[antes], and = o.anda && PER.width ? o.anda : 0, ri = /^(ri|garg)/.test(atual) && !o.fala; if (!im) return false;
    if (!o.busto && !o.ar) { c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(x, y + h * PE, h * .32, h * .04, 0, 0, 6.2832); c.fill(); }
    function p(i, a, k) { c.save(); c.globalAlpha = a; c.translate(x, y + h * PE - (ri ? Math.abs(Math.sin(t * 10.5)) * h * .022 : 0)); c.rotate(and * .025 + (ri ? Math.sin(t * 5.2) * .022 : 0) + (o.fala ? Math.sin(t * 3.1) * .01 : 0)); c.translate(0, -h * PE); c.scale(k, k * (1 + b)); if (and && i === im) { c.translate(-w / 2, -h); c.scale(h / 480, h / 480); caminha(c, and, o.passo); c.scale(480 / h, 480 / h); c.translate(w / 2, h); } var alt = o.busto ? 480 : i.height; c.drawImage(i, 0, 0, 640, alt, -w / 2, -h, w, h * alt / 480); if (i === im && a > .5) cara(c, atual, w, h, t, o); c.restore(); }
    if (ia && q < 1) { p(ia, 1 - q, 1); p(im, q, 1 + Math.sin(q * Math.PI) * .035); } else p(im, 1, 1); return true;
  }
  var PE = 238 / 480;
  G.Apresentador = { PE: PE, danca: danca, desenha: desenha, gesto: gesto, get atual() { return atual; }, nomes: N };
})(this);
