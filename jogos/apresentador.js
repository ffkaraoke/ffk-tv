/* FF JOGOS · o apresentador FF: 12 gestos. O gesto é escolhido pelo que ele está a dizer. */
(function (G) {
  'use strict';
  var N = 'saudacao explicando apresentando ouvindo pensativo entusiasmado surpreso convidando silencio contando duvida agradecimento falar aponta'.split(' '), IM = {}, CARAS = {}, AT = {}, pisca = 0, olhar = -1, tOlhar = 0, atual = 'falar', antes = '', tM = -9;
  N.forEach(function (n) { var i = new Image(); i.onload = function () { IM[n] = i; }; i.src = 'apresentador/' + n + '.webp?v=8'; });
  /* cara falante: 9 bocas e 6 pares de olhos, já encaixados em cada gesto (c_geral.webp serve os gestos que têm a cabeça no mesmo sítio) */
  fetch('apresentador/caras.json?v=8').then(function (r) { return r.json(); }).then(function (j) { CARAS = j; ['geral', 'ouvindo', 'surpreso', 'contando'].forEach(function (n) { var i = new Image(); i.onload = function () { AT[n] = i; }; i.src = 'apresentador/c_' + n + '.webp?v=8'; }); }).catch(function () { });
  function cara(c, n, w, h, t, o) {
    var d = CARAS[n], im = d && AT[d.a], k = h / 480, b = o.fala ? G.Som.boca(o.texto, t - o.em) : o.ri ? 8 : -1, e = -1, B, O; if (!d || !im) return; B = d.b; O = d.o;
    if (t > pisca) pisca = t + 2.2 + Math.random() * 2.8; var f = pisca - t; if (f < .19) e = f > .14 || f < .05 ? 0 : 1; // piscar
    else if (n === 'surpreso') e = 4; else if (o.ri || (n === 'entusiasmado' && o.fala)) e = 5;
    else if (n === 'falar') { if (t > tOlhar) { tOlhar = t + 1.6 + Math.random() * 3; olhar = Math.random() < .3 ? 2 + Math.floor(Math.random() * 2) : -1; } if (!o.fala) e = olhar; }
    function p(q, i, y0) { c.drawImage(im, i * q[2], y0, q[2], q[3], -w / 2 + q[0] * k, -h + q[1] * k, q[2] * k * d.s, q[3] * k * d.s); }
    if (b >= 0) p(B, b, 0); if (e >= 0) p(O, e, B[3]);
  }
  /* da regra mais específica para a mais geral; o texto chega sem acentos nem pontuação */
  var R = [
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
  function muda(n, t) { if (n === atual) return; antes = atual; atual = n; tM = t; }
  /* em frases compridas vai variando o gesto, para não ficar parado */
  function escolhe(o, t) {
    var g; if (o.gesto) g = o.gesto; else if (!o.fala) g = o.calado || 'falar';
    else { var ps = o.texto.split(/[.!?:]\s+/).filter(Boolean), k = 0, n = 0, tot = o.texto.length, em = (t - o.em) * 14; for (; k < ps.length - 1; k++) { n += ps[k].length + 2; if (em < n) break; } g = gesto(ps[Math.min(k, ps.length - 1)] || o.texto); if (t - o.em > 1.3 && (g === 'silencio' || g === 'pensativo')) g = 'falar'; else { k = Math.floor((t - o.em) / 2.2) % 3; if (g === 'explicando' && k) g = k === 1 ? 'aponta' : 'convidando'; } }
    muda(g, t); return g;
  }
  /* desenha com a cintura em y; h é a altura do boné à cintura; as pernas ficam por baixo (até y + PE*h). o.busto: sem pernas; o.anda: a caminhar */
  function desenha(c, x, y, h, t, o) {
    escolhe(o, t); var q = Math.min(1, (t - tM) / .22), w = h * 4 / 3, b = o.fala ? Math.abs(Math.sin(t * 7.5)) * .012 : Math.sin(t * 1.6) * .004, im = IM[atual], ia = IM[antes], and = o.anda ? Math.sin(t * 9) : 0, alt = o.busto ? 480 : 740; if (!im) return false;
    if (!o.busto) { c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(x, y + h * PE, h * .32, h * .04, 0, 0, 6.2832); c.fill(); }
    function p(i, a, k) { c.save(); c.globalAlpha = a; c.translate(x, y + h * PE - Math.abs(and) * h * .035); c.rotate(and * .045 + (o.fala ? Math.sin(t * 3.1) * .01 : 0)); c.translate(0, -h * PE); c.scale(k, k * (1 + b)); c.drawImage(i, 0, 0, 640, alt, -w / 2, -h, w, h * alt / 480); if (i === im && a > .5) cara(c, atual, w, h, t, o); c.restore(); }
    if (ia && q < 1) { p(ia, 1 - q, 1); p(im, q, 1 + Math.sin(q * Math.PI) * .035); } else p(im, 1, 1); return true;
  }
  var PE = 238 / 480;
  G.Apresentador = { PE: PE, desenha: desenha, gesto: gesto, get atual() { return atual; }, nomes: N };
})(this);
