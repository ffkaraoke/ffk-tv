/* FF JOGOS · o apresentador FF, animado. O gesto é escolhido pelo que ele está a dizer. */
(function (G) {
  'use strict';
  /* O FF vem de um vídeo animado: um corpo parado, a que se trocam por cima a boca (11), os olhos (6) e o braço livre (movimentos quadro a quadro), e um passo completo (30 quadros) para cada lado.
     Cada troca apaga a zona com uma máscara esfumada e soma o recorte, por isso não há emendas. Medidas: 640 × 740, cintura em 480, pés em 718. */
  var N = 'saudacao explicando apresentando ouvindo pensativo entusiasmado surpreso convidando silencio contando duvida agradecimento falar aponta risinho ri_mao ri ri_aponta ri_barriga gargalhada ri_joelho anda0 anda1 anda2 anda3'.split(' '), IM = {}, J = null, V = '?v=65', pisca = 0, olhar = -1, tOlhar = 0, atual = 'falar', tM = -9;
  ['corpo', 'cara', 'braco', 'andaE', 'andaD'].forEach(function (n) { var i = new Image(); i.onload = function () { IM[n] = i; }; i.src = 'apresentador/' + n + '.webp' + V; });
  fetch('apresentador/ff.json' + V).then(function (r) { return r.json(); }).then(function (j) { J = j; }).catch(function () { });
  function pronto() { return J && IM.corpo && IM.cara && IM.braco && IM.andaE && IM.andaD; }
  /* braço de cada gesto: P mostra com a mão, U dedo no ar, A aponta para o lado, W acena, T fixe; sem nada, braço em baixo */
  var BRACO = { saudacao: 'W', apresentando: 'P', explicando: 'P', convidando: 'P', aponta: 'A', silencio: 'U', contando: 'U', entusiasmado: 'T', agradecimento: 'T', ri_mao: 'W', ri_aponta: 'A', ri: 'T' };
  var br = { c: '', i: 0, l: 0, t: 0 }, bo = { a: 0, d: 0, t: -9 }, TELA = [0, 1].map(function () { var x = document.createElement('canvas'); x.width = 640; x.height = 740; return x; }), cx = TELA[0].getContext('2d'), troca = -9, andava = false;
  function peca(im, r, x, y) { cx.drawImage(im, r[0], r[1], r[2], r[3], r[4] + x, r[5] + y, r[2], r[3]); }
  function poe(im, m, r, x, y) { cx.globalCompositeOperation = 'destination-out'; peca(im, m, x, y); cx.globalCompositeOperation = 'lighter'; peca(im, r, x, y); cx.globalCompositeOperation = 'source-over'; }
  /* o braço percorre os quadros do gesto; para mudar de gesto, desce primeiro */
  function braco(q, t) {
    var d = Math.max(0, Math.min(.1, t - br.t)), C; br.t = t; if (br.c !== q) { br.i = Math.min(br.i, br.c ? J.clip[br.c].length - 1 : 0) - d * 42; if (br.i <= 0 || !br.c) { br.c = q; br.i = 0; br.l = 0; } } else if (q) { C = J.clip[q].length - 1; if (br.i < C) br.i = Math.min(C, br.i + d * 27); else if (q === 'W') br.l += d * 19; }
    if (!br.c) return -1; C = J.clip[br.c]; if (br.c === q && q === 'W' && br.i >= C.length - 1) { C = J.clip.L; return C[Math.floor(br.l) % C.length]; } return br.i < .5 ? -1 : C[Math.floor(br.i)];
  }
  /* boca pelo que ele está a dizer; olhos pelo gesto, a piscar e a olhar em volta */
  function cara(n, t, o, x, y) {
    var ri = /^(ri|garg)/.test(n) && !o.fala, b = o.fala ? G.Som.boca(o.texto, t - o.em) : ri || o.ri ? 8 : n === 'surpreso' ? 4 : n === 'duvida' || n === 'pensativo' ? 1 : 0, e = -1, f;
    if (o.fala && n === 'surpreso' && b === 3) b = 9; if (ri && Math.sin(t * 10.5) > .55) b = 10; if (!(b >= 0)) b = 0;
    if (b !== bo.a) { bo.d = bo.a; bo.a = b; bo.t = t; } if (t - bo.t < .045) b = b === 4 || bo.d === 4 ? 5 : b === 3 || b === 9 || bo.d === 3 || bo.d === 9 ? 10 : b; /* meia boca na passagem para as mais abertas */ poe(IM.cara, J.mBoca, J.boca[b], x, y);
    if (t > pisca) pisca = t + 2.2 + Math.random() * 2.8; f = pisca - t; if (t > tOlhar) { tOlhar = t + 1.6 + Math.random() * 3; olhar = Math.random() < .3 ? 2 : -1; }
    if (n === 'surpreso') e = 3; else if (ri) e = Math.sin(t * 1.7) > -.2 ? 4 : -1; else if (n === 'duvida' && !o.fala) e = 5; else if (/^(aponta|ri_aponta|apresentando|ouvindo|pensativo)$/.test(n)) e = Math.sin(t * 1.3) > -.1 ? 2 : -1; else if (!o.fala && !o.anda) e = olhar;
    if (f < .17 && e !== 4) e = f > .13 || f < .04 ? 1 : 0; if (e >= 0) poe(IM.cara, J.mOlhos, J.olhos[e], x, y);
  }
  /* a andar: o quadro é escolhido pela distância percorrida, para os pés não escorregarem. Aqui há três bocas: fechada, meia e aberta */
  var pa = { f: 0, x: 0, t: -9, d: '' };
  function passeia(d, t, o) {
    var A = J[d], im = IM[d], n = A.q.length, dx = Math.abs(o.x - pa.x) / (o.h * J.passo), dt = t - pa.t, k = n - 1, b, m; if (pa.d !== d || dt > .5 || dt < 0) { pa.d = d; pa.f = J.u[n - 7]; } else pa.f += dx > 1e-4 && dx < .5 ? dx : dt > 0 ? dt * .8 : 0; pa.f %= 1; pa.x = o.x; pa.t = t;
    while (k > 0 && J.u[k] > pa.f) k--; cx.scale(1 / J.e, 1 / J.e); peca(im, A.q[k], 0, 0); b = o.fala ? G.Som.boca(o.texto, t - o.em) : 0; b = b === 3 || b === 4 || b === 8 ? 2 : b > 1 ? 1 : 0; m = A.cara[k]; poe(im, A.m, A.boca[b], m[0] * J.e, m[1] * J.e); cx.setTransform(1, 0, 0, 1, 0, 0);
  }
  /* compõe o FF deste instante em TELA[0] */
  function compoe(n, t, o) {
    var and = !!o.anda, r, c; if (and !== andava) { c = TELA[1].getContext('2d'); c.clearRect(0, 0, 640, 740); c.drawImage(TELA[0], 0, 0); troca = t; andava = and; }
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; cx.clearRect(0, 0, 640, 740);
    if (and) { br.c = ''; br.i = 0; br.t = t; passeia(o.anda < 0 ? 'andaE' : 'andaD', t, o); return; }
    cx.drawImage(IM.corpo, 0, 0); r = braco(BRACO[n] || '', t); if (r >= 0) poe(IM.braco, J.mBraco, J.braco[r], 0, 0); cara(n, t, o, 0, 0);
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
  function muda(n, t) { if (n === atual) return; atual = n; tM = t; }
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
  /* o FF a dançar: a imagem é cortada em tiras; os pés ficam no chão, os joelhos dobram, a anca vai para um lado e os ombros e a cabeça respondem para o outro.
     (x, y) são os pés, h a altura toda. Muda de braços a cada dois tempos e de passo a cada oito */
  var DZ = TELA[0], BR = ['entusiasmado', 'apresentando', 'saudacao', 'ri_mao', 'aponta', 'ri_barriga', 'entusiasmado', 'explicando', 'ri_aponta', 'convidando', 'saudacao', 'ri'];
  function danca(c, x, y, h, t, o) {
    var bpm = o.bpm || 116, bt = t * bpm / 60, fi = bt * Math.PI, s = Math.sin(fi), passoD = Math.floor(bt / 8) % 4, n = BR[Math.floor(bt / 2) % BR.length], k = h / 710, a = Math.abs(s); if (!pronto()) return false;
    if (n !== atual) { atual = n; tM = t; } compoe(n, t, { fala: o.fala, texto: o.texto || '', em: o.em || 0, ri: !o.fala });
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
  /* desenha com a cintura em y; h é a altura do boné à cintura; as pernas ficam por baixo (até y + PE*h). o.busto: sem pernas; o.anda: a caminhar (1 direita, -1 esquerda) */
  function desenha(c, x, y, h, t, o) {
    if (!pronto()) return false; escolhe(o, t); var w = h * 4 / 3, b = o.fala ? Math.abs(Math.sin(t * 7.5)) * .007 : Math.sin(t * 1.6) * .004, and = o.anda || 0, ri = /^(ri|garg)/.test(atual) && !o.fala, q, alt = o.busto ? 480 : 740; o.x = x; o.h = h; compoe(atual, t, o); q = (t - troca) / .14;
    if (!o.busto && !o.ar) { c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(x, y + h * PE, h * .32, h * .04, 0, 0, 6.2832); c.fill(); }
    function p(i, a) { c.save(); c.globalAlpha = a; c.translate(x, y + h * PE - (ri ? Math.abs(Math.sin(t * 10.5)) * h * .022 : 0)); c.rotate((ri ? Math.sin(t * 5.2) * .022 : 0) + (o.fala && !and ? Math.sin(t * 3.1) * .01 : 0)); c.translate(0, -h * PE); c.scale(1, 1 + b); c.drawImage(i, 0, 0, 640, alt, -w / 2, -h, w, h * alt / 480); c.restore(); }
    if (q >= 0 && q < 1) { p(TELA[1], Math.min(1, 2 - q * 2)); p(TELA[0], Math.min(1, q * 2)); } else p(TELA[0], 1); return true;
  }
  var PE = 238 / 480;
  G.Apresentador = { PE: PE, danca: danca, desenha: desenha, gesto: gesto, get atual() { return atual; }, nomes: N };
})(this);
