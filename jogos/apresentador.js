/* FF JOGOS · o apresentador FF: 12 gestos. O gesto é escolhido pelo que ele está a dizer. */
(function (G) {
  'use strict';
  var N = 'saudacao explicando apresentando ouvindo pensativo entusiasmado surpreso convidando silencio contando duvida agradecimento'.split(' '), IM = {}, atual = 'convidando', antes = '', tM = -9;
  N.forEach(function (n) { var i = new Image(); i.onload = function () { IM[n] = i; }; i.src = 'apresentador/' + n + '.webp?v=5'; });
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
    var g; if (!o.fala) g = o.calado || 'convidando';
    else { var ps = o.texto.split(/[.!?:]\s+/).filter(Boolean), k = 0, n = 0, tot = o.texto.length, em = (t - o.em) * 14; for (; k < ps.length - 1; k++) { n += ps[k].length + 2; if (em < n) break; } g = gesto(ps[Math.min(k, ps.length - 1)] || o.texto); if (g === 'explicando' && Math.floor((t - o.em) / 2.4) % 2) g = 'convidando'; }
    muda(g, t); return g;
  }
  /* desenha com a cintura em y; h é a altura */
  function desenha(c, x, y, h, t, o) {
    escolhe(o, t); var q = Math.min(1, (t - tM) / .22), w = h * 4 / 3, b = o.fala ? Math.abs(Math.sin(t * 7.5)) * .012 : Math.sin(t * 1.6) * .004, im = IM[atual], ia = IM[antes]; if (!im) return false;
    function p(i, a, k) { c.save(); c.globalAlpha = a; c.translate(x, y + 2); c.rotate(o.fala ? Math.sin(t * 3.1) * .012 : 0); c.scale(k, k * (1 + b)); c.drawImage(i, -w / 2, -h, w, h); c.restore(); }
    if (ia && q < 1) { p(ia, 1 - q, 1); p(im, q, 1 + Math.sin(q * Math.PI) * .035); } else p(im, 1, 1); return true;
  }
  G.Apresentador = { desenha: desenha, gesto: gesto, get atual() { return atual; }, nomes: N };
})(this);
