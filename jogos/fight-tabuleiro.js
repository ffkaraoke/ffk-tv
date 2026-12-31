/* FF FIGHT · o tabuleiro: estágio, dado e casas com desafios (boxe, esquiva bombas, perguntas, castigo, sorte, prisão) */
(function (G) {
  'use strict';
  var F = G.Fight, C = G.Cen, S = G.Som, D = G.FightDados, W = F.W, H = F.H, lim = F.lim, agora = F.agora;
  var EST = { baia: ['Baía de Luanda', 'P'], kalandula: ['Quedas de Kalandula', 'E'], namibe: ['Deserto do Namibe', 'B'], pungo: ['Pedras Negras', 'C'], leba: ['Serra da Leba', 'P'], espaco: ['Espaço', 'E'] };
  var TIPO = { P: ['Pergunta', '#3db7ff'], B: ['Boxe', '#ff4040'], E: ['Esquiva bombas', '#ff8a3c'], C: ['Castigo', '#b98cff'], S: ['Sorte', '#53d06a'], X: ['Prisão', '#8b97a6'], A: ['Atalho', '#00b8a9'], I: ['Partida', '#fff'], M: ['META', '#FFD400'] };
  var NL = 6, NC = 8, FIM = NL * NC - 1, POS = [];
  /* ziguezague: cada linha sobe inclinada e a seguinte volta para o outro lado */
  (function () { var i, r, k, e, q; for (i = 0; i <= FIM; i++) { r = Math.floor(i / NC); k = i % NC; q = (r + k / NC * .5) / NL; e = 1 - q * .26; POS.push({ x: 640 + (r % 2 ? 3.5 - k : k - 3.5) * 154 * e, y: 630 - r * 73 - k * 4.4, e: e }); } })();
  function casas(fav) {
    var b = F.baralha('PPPPPPPPPPPPBBBBBBBEEEEEEECCCCCCCCSSSSSSXX'.split('').concat([fav, fav])), i, j; for (j = 0; j < 60; j++) for (i = 1; i < b.length; i++) if (b[i] === b[i - 1]) { var q = Math.floor(Math.random() * b.length), t = b[i]; b[i] = b[q]; b[q] = t; }
    /* dois atalhos: escadas para a linha de cima, nunca na última linha nem junto da curva */
    [NC * F.sorteia([0, 1]) + F.sorteia([2, 3, 4]), NC * F.sorteia([2, 3]) + F.sorteia([2, 3, 4])].forEach(function (p) { b.splice(p - 1, 0, 'A'); }); return ['I'].concat(b, ['M']);
  }
  function topo(i) { return (Math.floor(i / NC) + 1) * NC + NC - 1 - i % NC; }
  function icone(c, k, x, y, r, t) {
    if (k === 'P') F.txt(c, '?', x, y + r * .62, r * 1.9, '#fff', { borda: r * .3 }); else if (k === 'C') F.txt(c, '!', x, y + r * .62, r * 1.9, '#fff', { borda: r * .3 }); else if (k === 'E') F.bomba(c, x, y + r * .25, r * .72, t); else if (k === 'S') C.estrela(c, x, y, r * .95, '#FFD400', -Math.PI / 2);
    else if (k === 'A') { F.traco(c, [[x, y + r * .75], [x, y - r * .5]], r * .5, '#fff'); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - r * .85, y - r * .1); c.lineTo(x, y - r * 1.05); c.lineTo(x + r * .85, y - r * .1); c.fill(); }
    else if (k === 'B') luva(c, x, y, r * .85, '#d3202f', 1); else if (k === 'X') { F.placa(c, x - r * .9, y - r * .75, r * 1.8, r * 1.5, r * .15, '#2c3440', '#dfe4ea', r * .16); for (var i = -1; i < 2; i++) F.traco(c, [[x + i * r * .45, y - r * .7], [x + i * r * .45, y + r * .7]], r * .15, '#dfe4ea'); }
  }
  function luva(c, x, y, r, cor, d) { c.save(); c.translate(x, y); c.scale(d, 1); F.oval(c, 0, 0, r * 1.12, r * 1.02, '#12060c'); F.placa(c, -r * 1.45, -r * .55, r * .8, r * 1.1, r * .2, '#fff', '#12060c', r * .12); F.oval(c, 0, 0, r, r * .9, cor); F.oval(c, -r * .05, r * .52, r * .5, r * .32, cor); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = r * .12; c.beginPath(); c.arc(-r * .05, r * .42, r * .5, 3.5, 6); c.stroke(); F.oval(c, r * .3, -r * .38, r * .34, r * .17, 'rgba(255,255,255,.5)', .4); c.restore(); }
  F.luva = luva;

  async function joga(l) {
    await F.regras(l, 'Tabuleiro', ['Cada um lança o dado no telemóvel e o boneco anda.', 'Cada casa tem um desafio: boxe, bombas ou perguntas.', 'Resposta certa avança 2. Resposta errada dá castigo!', 'A prisão faz perder a vez, a não ser que saia um 6.', 'A escada é um atalho. Ganha quem chegar primeiro à META.'], 'palco');
    var est = await escolheEst(l), T = casas(EST[est][1]), js = l.map(function (p, i) { return { p: p, i: i, c: 0, v: 0, preso: 0, escudo: 0 }; }), q = { dado: null, carta: null, vez: null }, vence = null, n = 0;
    function cena() { F.legY = 0; F.cena = { d: function (c, t) { pintaTab(c, t, est, T, js, q); } }; }
    async function anda(j, n) { var d = n < 0 ? -1 : 1; for (n = Math.abs(n); n > 0 && !vence; n--) { if (d < 0 && !j.c) break; j.c += d; j.pulo = agora(); S.tique(); await F.dorme(.34); if (j.c >= FIM) { j.c = FIM; vence = j; } } }
    async function carta(tx, cor, tit, seg) { q.carta = { t: tx, cor: cor, tit: tit, em: agora() }; await F.dorme(seg || 3); q.carta = null; }
    cena(); F.esperam('Vai começar!', 'Espera pela tua vez.'); F.fala('Estão prontos? Então vamos aos jogos!'); await F.dorme(2.6);
    while (!vence) {
      var j = js[n % js.length]; n++; q.vez = j; if (!j.p.on && !j.p.bot && n % 2) { }
      l.forEach(function (p) { if (p !== j.p) F.espera(p, 'É a vez de ' + j.p.nome, 'Espera pela tua vez.'); }); F.vibra(j.p, 200); F.diz('Vez de ' + j.p.nome + (j.preso ? ': só sai da prisão com um 6!' : '!'), 4);
      var outra = true;
      while (outra && !vence) {
        outra = false; await F.pede(j.p, { k: 'dado', tit: 'É a tua vez, ' + j.p.nome + '!', tx: j.preso ? 'Estás na prisão. Só sais com um 6.' : 'Toca no dado para lançar.' }, 14, 1); var d = await lanca(q);
        if (j.preso) { j.preso = 0; if (d !== 6) { F.diz(j.p.nome + ' fica preso e perde esta vez.', 3); await F.dorme(2.2); break; } F.diz('Saiu 6! ' + j.p.nome + ' está livre!', 3); S.bom(); }
        await anda(j, d); q.dado = null; if (vence) break; await F.dorme(.5); outra = await casa(j, T[j.c]);
      }
      cena();
    }
    S.vitoria(); F.explode(POS[FIM].x, POS[FIM].y, 60, F.CORES); F.diz(vence.p.nome + ' chegou à META!', 4); await F.dorme(3.5);
    js.forEach(function (o) { o.pts = o.c; }); await F.podio(js, function (n) { return n === FIM ? '· META' : n === 1 ? 'casa' : 'casas'; });

    async function casa(j, k) {
      var o = TIPO[k]; if (k === 'P') return pergunta(j); if (k === 'C') return castigo(j); if (k === 'S') return sorte(j); if (k === 'X') { S.mau(); j.preso = 1; await carta(j.p.nome + ' foi parar à prisão!', o[1], 'PRISÃO', 2.6); return false; }
      if (k === 'A') { S.bom(); F.diz('Atalho! ' + j.p.nome + ' sobe a escada!', 3); j.c = topo(j.c); j.pulo = agora(); S.passa(); await F.dorme(1.5); return false; }
      if (k === 'E') { await carta('Todos em campo! O último de pé avança 3 casas. O primeiro a cair recua 2.', o[1], 'ESQUIVA BOMBAS', 3.2); var r = await bombas(l); cena(); await F.dorme(.4); if (r.ult) { F.diz(r.ult.nome + ' avança 3 casas!', 3); await anda(de(r.ult), 3); } if (r.prim && !vence && l.length > 1) { F.diz(r.prim.nome + ' recua 2 casas.', 3); await anda(de(r.prim), -2); } return false; }
      if (k === 'B') {
        var outros = js.filter(function (z) { return z !== j; }), a = F.pede(j.p, F.ordem('Boxe! Escolhe o adversário', '', outros.map(function (z) { return { v: z.p.id, tx: z.p.nome, cor: z.p.cor }; })), 12, function () { return F.sorteia(outros).p.id; }); q.carta = { t: j.p.nome + ' escolhe o adversário no telemóvel.', cor: o[1], tit: 'BOXE', em: agora() }; var id = await a, b = outros.filter(function (z) { return z.p.id === id; })[0]; q.carta = null;
        var g = await boxe(j.p, b.p, l); cena(); await F.dorme(.4); if (!g) { F.diz('Empate! Ninguém anda.', 3); await F.dorme(2); return false; } var pe = g === j.p ? b.p : j.p; F.diz(g.nome + ' avança 2 casas!', 3); await anda(de(g), 2); if (!vence) { F.diz(pe.nome + ' recua 2 casas.', 3); await anda(de(pe), -2); }
      } return false;
    }
    function de(p) { return js.filter(function (z) { return z.p === p; })[0]; }
    async function pergunta(j) {
      var x = novaPergunta(), ops = F.baralha([1, 2, 3, 4]), certa = ops.indexOf(1), resp = {}, t0 = agora(), mostra = false; F.relogio(18, 60);
      F.cena = { d: function (c, t) {
        F.fundo(c, est, t, .6); var ls = F.linhas(c, x[0], 42, 1040), i; F.placa(c, 90, 118, 1100, 60 + ls.length * 52, 28, '#fff', '#3db7ff', 8); ls.forEach(function (z, i) { F.txt(c, z, 640, 178 + i * 52, 42, '#12060c'); });
        for (i = 0; i < 4; i++) { var X = i % 2 ? 660 : 90, Y = i > 1 ? 406 : 298, ok = mostra && i === certa; F.placa(c, X, Y, 530, 96, 24, mostra ? ok ? '#1f8a4c' : 'rgba(40,20,32,.75)' : COR4[i], ok ? '#fff' : 'rgba(255,255,255,.5)', 5); F.txt(c, 'ABCD'[i], X + 48, Y + 65, 46, '#fff', { borda: 6 }); F.txt(c, x[ops[i]], X + 96, Y + 61, 34, '#fff', { al: 'left', max: 410, borda: 5 }); }
        l.forEach(function (p, i) { var X = 640 + (i - (l.length - 1) / 2) * 150, r = resp[p.id]; F.cara(c, p, X, 560, p === j.p ? 40 : 32); if (p === j.p) C.coroa(c, X, 514, 12); if (r) F.txt(c, mostra ? r.v === certa ? 'CERTO' : 'ERROU' : 'JÁ!', X, 628, 23, mostra ? r.v === certa ? '#7dff9a' : '#ff9a9a' : '#FFD400', { borda: 6 }); });
      } };
      F.diz('Pergunta para ' + j.p.nome + '! Os outros também podem responder.', 4); S.rufo();
      await Promise.race([F.dorme(18), Promise.all(l.map(function (p) { return F.pede(p, { k: 'ops', tit: x[0], tx: p === j.p ? 'A tua resposta conta: +2 ou castigo!' : 'Se acertares primeiro, avanças 1 casa.', letras: true, ops: ops.map(function (o, i) { return { v: i, tx: x[o], cor: COR4[i] }; }), robo: function () { return Math.random() < .6 ? certa : Math.floor(Math.random() * 4); } }, 17.5, null).then(function (v) { if (v != null && !mostra) { resp[p.id] = { v: Number(v), t: agora(), p: p }; S.tique(); } }); }))]);
      F.rel = null; mostra = true; var r = resp[j.p.id], ok = !!r && r.v === certa, ex = Object.keys(resp).map(function (k) { return resp[k]; }).filter(function (z) { return z.v === certa && z.p !== j.p; }).sort(function (a, b) { return a.t - b.t; })[0]; if (ok) S.bom(); else S.mau(); F.diz(ok ? j.p.nome + ' acertou!' : (r ? j.p.nome + ' errou.' : 'O tempo acabou.') + ' Era: ' + x[1], 3.6); await F.dorme(3.4); cena(); await F.dorme(.3);
      if (ex) { F.diz(ex.p.nome + ' também acertou e avança 1 casa.', 2.5); await anda(de(ex.p), 1); } if (vence) return false; if (ok) { F.diz(j.p.nome + ' avança 2 casas!', 2.5); await anda(j, 2); return false; } return castigo(j);
    }
    async function castigo(j) {
      if (j.escudo) { j.escudo = 0; S.bom(); await carta(j.p.nome + ' usou o escudo e não tem castigo!', '#53d06a', 'ESCUDO', 2.8); return false; }
      var k = F.sorteia(D.K), a; if (j.p.bot && k.e === 'mico') k = D.K[1]; S.mau(); await carta(k.t, '#b98cff', 'CASTIGO', 3.4);
      if (k.e === 'prisao') { j.preso = 1; } else if (k.e === 'anda') await anda(j, k.n); else if (k.e === 'ultimo') { a = js.slice().sort(function (x, y) { return x.c - y.c; })[0]; if (a !== j && a.c < j.c) { var z = a.c; a.c = j.c; j.c = z; a.pulo = j.pulo = agora(); S.passa(); await F.dorme(1); } else F.diz(j.p.nome + ' já é o último. Safou-se!', 2.5); }
      else if (k.e === 'outros') { for (a = 0; a < js.length && !vence; a++) if (js[a] !== j) await anda(js[a], 1); }
      else if (k.e === 'mico') {
        q.carta = { t: k.t, cor: '#b98cff', tit: j.p.nome.toUpperCase() + ', AGORA!', em: agora() }; F.vibra(j.p, 300); F.espera(j.p, 'Agora é contigo!', k.t); l.forEach(function (p) { if (p !== j.p) F.espera(p, 'Olha para ' + j.p.nome + '!', 'A seguir votas.'); }); F.relogio(12, 590); await F.dorme(12); F.rel = null; q.carta = null;
        var vs = await Promise.all(l.filter(function (p) { return p !== j.p && !p.bot; }).map(function (p) { return F.pede(p, F.ordem(j.p.nome + ' cumpriu o castigo?', k.t, [{ v: 1, tx: 'Cumpriu!', cor: '#53d06a' }, { v: 0, tx: 'Não cumpriu', cor: '#ff5a5a' }]), 10, 1); })), sim = vs.filter(Boolean).length;
        if (sim * 2 >= vs.length) { S.palmas(); S.risada('todos', true); F.diz('Palmas para ' + j.p.nome + '! Fica onde está.', 3); await F.dorme(2.4); } else { S.mau(); F.diz('Não cumpriu! ' + j.p.nome + ' recua 3 casas.', 3); await anda(j, -3); }
      } await F.dorme(.4); return false;
    }
    async function sorte(j) {
      var k = F.sorteia(D.B); S.bom(); await carta(k.t, '#53d06a', 'SORTE', 3); if (k.e === 'anda') await anda(j, k.n); else if (k.e === 'outra') return true; else if (k.e === 'escudo') j.escudo = 1;
      else { var o = js.filter(function (z) { return z !== j; }), id = await F.pede(j.p, F.ordem('Quem recua 3 casas?', '', o.map(function (z) { return { v: z.p.id, tx: z.p.nome, cor: z.p.cor }; })), 12, function () { return F.sorteia(o).p.id; }), b = o.filter(function (z) { return z.p.id === id; })[0]; F.diz(b.p.nome + ' recua 3 casas!', 3); F.vibra(b.p, 300); await anda(b, -3); } return false;
    }
  }
  var COR4 = ['#c81e5a', '#1c6fd1', '#c77700', '#178a4a'], saco = [];
  function novaPergunta() { if (!saco.length) saco = F.baralha(D.P); return saco.pop(); }
  async function escolheEst(l) {
    var ks = Object.keys(EST), v = {}, esc = null; F.relogio(16, 660);
    F.cena = { d: function (c, t) { F.fundo(c, 'palco', t, .5); F.txt(c, 'ESCOLHAM O ESTÁGIO', 640, 74, 52, '#FFD400', { borda: 9 }); ks.forEach(function (k, i) { var x = 60 + (i % 3) * 395, y = 108 + Math.floor(i / 3) * 256, on = esc === k; if (esc && !on) c.globalAlpha = .3; F.placa(c, x - 6, y - 6, 382, 240, 20, on ? '#FFD400' : '#ff4f93'); c.drawImage(C.fundo(k, W, H), x, y, 370, 208); F.placa(c, x, y + 176, 370, 52, 0, 'rgba(18,6,12,.92)'); F.txt(c, EST[k][0], x + 185, y + 212, 27, '#fff', { max: 350 }); F.txt(c, 'mais ' + { P: 'perguntas', E: 'bombas', B: 'boxe', C: 'castigos' }[EST[k][1]], x + 185, y + 30, 21, '#FFD400', { borda: 5 }); l.filter(function (p) { return v[p.id] === k; }).forEach(function (p, i) { F.cara(c, p, x + 40 + i * 58, y + 136, 25); }); c.globalAlpha = 1; }); } };
    await Promise.all(l.map(function (p) { return F.pede(p, F.ordem('Escolhe o estágio', 'Ganha o mais votado.', ks.map(function (k) { return { v: k, tx: EST[k][0] }; })), 16, null).then(function (k) { if (k) { v[p.id] = k; S.tique(); } }); })); F.rel = null;
    var n = {}, mx = 0; Object.keys(v).forEach(function (i) { n[v[i]] = (n[v[i]] || 0) + 1; mx = Math.max(mx, n[v[i]]); }); esc = F.sorteia(ks.filter(function (k) { return (n[k] || 0) === mx; })); S.vitoria(); await F.dorme(2.2); return esc;
  }
  async function lanca(q) { var v = 1 + Math.floor(Math.random() * 6), i; q.dado = { v: 1, em: agora(), a: 0 }; for (i = 0; i < 13; i++) { q.dado.v = 1 + Math.floor(Math.random() * 6); S.tique(); await F.dorme(.05 + i * .009); } q.dado.v = v; q.dado.ok = agora(); S.bom(); await F.dorme(.9); return v; }
  function dado(c, x, y, s, v, a, e) { c.save(); c.translate(x, y); c.rotate(a); c.scale(e, e); F.placa(c, -s + 7, -s + 12, s * 2, s * 2, s * .4, 'rgba(0,0,0,.4)'); var g = c.createLinearGradient(-s, -s, s, s); g.addColorStop(0, '#fff'); g.addColorStop(1, '#ffc9de'); F.placa(c, -s, -s, s * 2, s * 2, s * .4, g, '#ff4f93', s * .1); var p = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[v]; p.forEach(function (z) { F.bola(c, z[0] * s * .52, z[1] * s * .52, s * .18, '#12060c'); }); c.restore(); }
  function pintaTab(c, t, est, T, js, q) {
    var i, p, r; F.fundo(c, est, t, .28);
    F.traco(c, POS.map(function (z) { return [z.x, z.y + 9]; }), 48, 'rgba(18,6,12,.55)'); F.traco(c, POS.map(function (z) { return [z.x, z.y + 3]; }), 38, '#f3d9a4');
    T.forEach(function (k, i) { if (k !== 'A') return; var a = POS[i], b = POS[topo(i)], n; [-13, 13].forEach(function (d) { F.traco(c, [[a.x + d, a.y - 16], [b.x + d, b.y + 16]], 6, '#fff'); }); for (n = 1; n < 4; n++) F.traco(c, [[a.x + (b.x - a.x) * n / 4 - 13, a.y - 16 + (b.y - a.y + 32) * n / 4], [a.x + (b.x - a.x) * n / 4 + 13, a.y - 16 + (b.y - a.y + 32) * n / 4]], 5, '#fff'); });
    for (i = FIM; i >= 0; i--) { p = POS[i]; r = p.e; var o = TIPO[T[i]], w = 116 * r, h = 45 * r; F.placa(c, p.x - w / 2, p.y - h / 2 + 8 * r, w, h, 16 * r, '#12060c'); F.placa(c, p.x - w / 2, p.y - h / 2, w, h, 16 * r, o[1], '#fff', 3.5 * r); if (T[i] === 'I') F.txt(c, 'PARTIDA', p.x, p.y + 8 * r, 24 * r, '#12060c'); else if (T[i] === 'M') { F.txt(c, 'META', p.x, p.y + 10 * r, 29 * r, '#12060c'); } else icone(c, T[i], p.x, p.y, 17 * r, t); }
    p = POS[FIM]; F.traco(c, [[p.x - 34, p.y - 14], [p.x - 34, p.y - 96]], 6, '#fff'); for (i = 0; i < 12; i++) { c.fillStyle = (i + Math.floor(i / 4)) % 2 ? '#fff' : '#12060c'; c.fillRect(p.x - 31 + (i % 4) * 14, p.y - 96 + Math.floor(i / 4) * 12 + Math.sin(t * 4 + i % 4) * 2, 14, 12); }
    js.slice().sort(function (a, b) { return a.y - b.y; }).forEach(function (j) {
      var o = POS[j.c], jun = js.filter(function (z) { return z.c === j.c; }), k = jun.indexOf(j), n = jun.length, ax = o.x + (k - (n - 1) / 2) * Math.min(32, 96 / n) * o.e, ay = o.y - 2 + (k % 2) * 9; if (j.x == null) { j.x = ax; j.y = ay; } j.x += (ax - j.x) * .2; j.y += (ay - j.y) * .2; var g = j.pulo ? lim((t - j.pulo) / .32, 0, 1) : 1, s = (q.vez === j ? 28 : 20) * o.e;
      F.gente(c, j.p, j.x, j.y - Math.sin(g * Math.PI) * 38, s, g < 1 ? 'salta' : q.vez === j ? 'cima' : 'parado', { t: t, i: j.i }); if (j.preso) for (i = -1; i < 2; i++) F.traco(c, [[j.x + i * 13, j.y - 76 * o.e], [j.x + i * 13, j.y]], 5, '#dfe4ea'); if (j.escudo) { c.strokeStyle = '#7dff9a'; c.lineWidth = 4; c.beginPath(); c.ellipse(j.x, j.y - s * 1.8, s * 1.2, s * 2.2, 0, 0, 7); c.stroke(); }
      if (q.vez === j) { var yb = j.y - s * 3.9 - 22 + Math.sin(t * 6) * 5; c.fillStyle = '#FFD400'; c.beginPath(); c.moveTo(j.x - 15, yb); c.lineTo(j.x + 15, yb); c.lineTo(j.x, yb + 18); c.fill(); }
    });
    js.forEach(function (j, i) { var w = Math.min(196, 1230 / js.length), x = 14 + i * w, v = q.vez === j; F.placa(c, x, 12, w - 8, 60, 16, v ? '#FFD400' : 'rgba(18,6,12,.88)', j.p.cor); F.cara(c, j.p, x + 32, 42, 21); F.txt(c, j.p.nome, x + 60, 38, 20, v ? '#12060c' : '#fff', { al: 'left', max: w - 76 }); F.txt(c, 'casa ' + j.c + ' de ' + FIM, x + 60, 60, 16, v ? '#12060c' : '#e4cfd8', { al: 'left', max: w - 76 }); });
    if (q.dado) { var qd = Math.min(1, (t - q.dado.em) / .9); dado(c, 640, 200 + Math.abs(Math.cos(qd * 9)) * -90 * (1 - qd) + 160, 74, q.dado.v, q.dado.ok ? 0 : t * 14, q.dado.ok ? 1 + .25 * Math.max(0, 1 - (t - q.dado.ok) * 4) : .9); }
    if (q.carta) { var k2 = q.carta, z = lim((t - k2.em) * 4, 0, 1), ls = F.linhas(c, k2.t, 36, 560); c.save(); c.translate(640, 370); c.scale(z, 1); c.rotate(-.03); F.placa(c, -340, -170, 680, 330, 30, 'rgba(0,0,0,.45)'); F.placa(c, -346, -180, 680, 330, 30, '#fff7e8', k2.cor, 14); F.placa(c, -346, -180, 680, 84, 30, k2.cor); F.txt(c, k2.tit, 0, -122, 46, '#12060c', { max: 620 }); ls.forEach(function (x, i) { F.txt(c, x, 0, 10 + (i - (ls.length - 1) / 2) * 46, 36, '#12060c'); }); c.restore(); }
  }

  /* ---------- boxe: dois lutadores no ringue ---------- */
  function poseB(d, o, t) { // d: para que lado olha
    var P = G.Mimo('parado', t).map(function (z) { return z.slice(); }), b = Math.sin(t * 7 + (d > 0 ? 0 : 2)) * .05, i, inc = 0, q = o.g ? lim((t - o.g.em) / o.g.dur, 0, 1) : 1, f = o.g ? Math.sin(Math.min(1, q * 1.15) * Math.PI) : 0;
    P[5] = [P[3][0] - .1 + d * .12, -.86]; P[7] = [d * .52 - .16, -1.42]; P[6] = [P[4][0] + .1 + d * .12, -.86]; P[8] = [d * .52 + .16, -1.3]; P[13][0] = -.42; P[14][0] = .42; P[11][0] = -.36; P[12][0] = .36;
    if (o.def) { P[7] = [d * .34 - .12, -1.72]; P[8] = [d * .34 + .2, -1.62]; inc = -d * .1; }
    if (o.foge > t) inc = -d * .75; if (o.dor > t) inc = -d * .45;
    if (o.g && q < 1) { i = o.g.k === 'jab' ? (d > 0 ? 7 : 8) : (d > 0 ? 8 : 7); P[i] = [d * (.5 + 1.35 * f), o.g.k === 'jab' ? -1.62 : -1.5 - .1 * f]; P[i - 2] = [d * (.4 + .5 * f), -1.3]; inc += d * (o.g.k === 'jab' ? .16 : .36) * f; }
    P.forEach(function (z, k) { if (k < 9) { z[0] += inc; z[1] += b + Math.abs(inc) * .16; } else if (k < 11) z[0] += inc * .35; });
    if (o.ko) { q = lim((t - o.ko) * 1.8, 0, 1); var a = -d * q * 1.5; P = P.map(function (z) { var x = z[0], y = z[1] - 1.4; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a) + 1.4 - .3 * q]; }); } if (o.fest) P = G.Mimo('cima', t); return P;
  }
  async function boxe(a, b, l) {
    var J = [{ p: a, x: 500, d: 1 }, { p: b, x: 780, d: -1 }], fim = false, ini = 0, gan = null, YC = 590; J.forEach(function (o) { o.hp = 100; o.en = 100; o.foge = o.dor = o.livre = 0; o.pensa = 0; });
    F.cena = { d: function (c, t, dt) { passo(t, dt); pinta(c, t); } }; F.legY = 0;
    l.forEach(function (p) { if (p !== a && p !== b) F.espera(p, a.nome + ' contra ' + b.nome, 'Faz barulho pelo teu preferido!'); });
    J.forEach(function (o) { F.comando(o.p, { k: 'boxe', tit: 'Boxe contra ' + (o === J[0] ? b : a).nome, hp: 100, en: 100 }, function (k, d) { if (d) carrega(o, k); }); });
    function carrega(o, k) { var t = agora(); if (!ini || fim || o.ko || t < o.livre || o.dor > t) return; if (k === 'jab' && o.en >= 9) { o.en -= 9; o.g = { k: k, em: t, dur: .3 }; o.livre = t + .34; } else if (k === 'forte' && o.en >= 24) { o.en -= 24; o.g = { k: k, em: t, dur: .6 }; o.livre = t + .7; } else if (k === 'foge' && o.en >= 12) { o.en -= 12; o.foge = t + .5; o.livre = t + .75; } }
    function passo(t, dt) {
      if (!ini || fim) return; J.forEach(function (o, i) {
        var u = J[1 - i], g = o.g; if (o.p.bot && t > o.pensa) { o.pensa = t + .25 + Math.random() * .45; o.p.b.def = u.g && t - u.g.em < u.g.dur && Math.random() < .5 ? 1 : 0; if (!o.p.b.def) carrega(o, F.sorteia(['jab', 'jab', 'forte', 'foge', '', ''])); }
        o.def = !!o.p.b.def && !(g && t - g.em < g.dur) && o.foge < t; o.en = lim(o.en + dt * (o.def ? 7 : 19), 0, 100);
        if (g && !g.ok && t - g.em > g.dur * .45) { g.ok = true; if (u.foge > t) { F.voa('Falhou!', u.x, 260, '#9ad8ff', 32); S.passa(); return; } var dn = g.k === 'jab' ? 6 : 13; if (u.def) { dn = Math.round(dn * .2); u.en = Math.max(0, u.en - 10); } u.hp = Math.max(0, u.hp - dn); if (!u.def) u.dor = t + (g.k === 'jab' ? .16 : .34); F.voa(u.def ? 'Defesa!' : (g.k === 'jab' ? 'PAU! ' : 'PUM! ') + '-' + dn, u.x + (Math.random() - .5) * 60, 270, u.def ? '#fff' : '#FFD400', g.k === 'jab' ? 40 : 58); F.explode(u.x - u.d * 40, 340, u.def ? 5 : 14, ['#FFD400', '#fff', '#ff4f93'], .7); if (u.def) S.conta(); else S.bum(); if (g.k === 'forte' && !u.def) F.treme = .18; F.vibra(u.p, u.def ? 40 : 150); F.muda(u.p, { hp: u.hp }); if (!u.hp) { u.ko = t; o.fest = true; gan = o.p; fim = true; } }
      });
    }
    function pinta(c, t) {
      var i, x, g = c.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, '#12060c'); g.addColorStop(1, '#5a1038'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (i = 0; i < 66; i++) { x = (i % 22) * 60 + (Math.floor(i / 22) % 2) * 30; var y = 250 + Math.floor(i / 22) * 46 + Math.sin(t * 5 + i * 1.7) * 6; F.bola(c, x, y, 21, ['#2b1220', '#37182a', '#451f34'][Math.floor(i / 22)]); F.oval(c, x, y + 44, 31, 28, ['#2b1220', '#37182a', '#451f34'][Math.floor(i / 22)]); }
      [[300, '#ff4f93'], [980, '#3db7ff'], [640, '#FFD400']].forEach(function (z, i) { c.globalAlpha = .13; c.fillStyle = z[1]; c.beginPath(); c.moveTo(z[0] - 14, 0); c.lineTo(z[0] + 14, 0); c.lineTo(640 + (z[0] - 640) * .3 + 260 + Math.sin(t + i) * 50, 640); c.lineTo(640 + (z[0] - 640) * .3 - 260 + Math.sin(t + i) * 50, 640); c.fill(); c.globalAlpha = 1; });
      c.fillStyle = '#e9eef5'; c.beginPath(); c.moveTo(190, 470); c.lineTo(1090, 470); c.lineTo(1250, 650); c.lineTo(30, 650); c.fill(); c.fillStyle = '#ff2f7f'; c.fillRect(30, 650, 1220, 70); c.save(); c.translate(640, 575); c.scale(1, .38); c.globalAlpha = .22; F.logo(c, 0, 40, 130); c.restore(); c.globalAlpha = 1; F.txt(c, 'FF FIGHT', 640, 700, 42, '#fff');
      for (i = 0; i < 3; i++) F.traco(c, [[190, 350 + i * 42], [1090, 350 + i * 42]], 7, ['#ff4040', '#fff', '#3db7ff'][i]); [[190, 470, 150], [1090, 470, 150]].forEach(function (z) { F.placa(c, z[0] - 13, z[1] - z[2], 26, z[2] + 6, 6, '#FFD400', '#12060c'); });
      J.forEach(function (o, i) { var P = poseB(o.d, o, t).map(function (z) { return [o.x + z[0] * 92, YC + (z[1] - 1.4) * 92]; }); F.oval(c, o.x, YC + 12, 105, 20, 'rgba(0,0,0,.28)'); C.boneco(c, P, 92, { estilo: 'fantasia', cor: o.p.cor, n: F.CORES.indexOf(o.p.cor), veste: o.p.veste, fato: o.p.fato, t: t, feliz: .4 }); o.P = P; }); J.forEach(function (o, i) { var P = o.P; [7, 8].forEach(function (k) { luva(c, P[k][0], P[k][1], 34, i ? '#1c6fd1' : '#d3202f', o.d); }); if (o.ko) for (var s = 0; s < 4; s++) C.estrela(c, P[0][0] + Math.cos(t * 4 + s * 1.57) * 60, P[0][1] - 40 + Math.sin(t * 4 + s * 1.57) * 16, 13, '#FFD400', t); });
      for (i = 0; i < 3; i++) F.traco(c, [[30, 480 + i * 56], [190, 350 + i * 42]], 8, ['#ff4040', '#fff', '#3db7ff'][i]), F.traco(c, [[1250, 480 + i * 56], [1090, 350 + i * 42]], 8, ['#ff4040', '#fff', '#3db7ff'][i]);
      J.forEach(function (o, i) { var x0 = i ? 690 : 24, q = o.hp / 100; F.placa(c, x0, 18, 566, 84, 20, 'rgba(18,6,12,.92)', o.p.cor, 5); F.cara(c, o.p, i ? x0 + 522 : x0 + 44, 60, 31); var bx = i ? x0 + 18 : x0 + 90; F.txt(c, o.p.nome, i ? bx + 456 : bx, 48, 27, '#fff', { al: i ? 'right' : 'left', max: 380 }); F.placa(c, bx, 56, 456, 20, 10, '#3a1226'); c.fillStyle = q > .5 ? '#53d06a' : q > .25 ? '#FFD400' : '#ff4040'; var w = 456 * q; if (w > 4) F.placa(c, i ? bx + 456 - w : bx, 56, w, 20, 10, c.fillStyle); w = 456 * o.en / 100; c.fillStyle = '#3db7ff'; c.fillRect(i ? bx + 456 - w : bx, 82, w, 8); });
    }
    F.diz(a.nome + ' contra ' + b.nome + '!', 3); S.rufo(); await F.dorme(2.4); await F.contagem(3); ini = agora(); F.relogio(45, 150); F.musica(136); while (!fim && agora() - ini < 45) { await F.dorme(.2); J.forEach(function (o) { var e = Math.round(o.en); if (Math.abs(e - (o.env || 0)) > 7) { o.env = e; F.muda(o.p, { en: e }); } }); }
    fim = true; F.rel = null; S.parar(); if (!gan && J[0].hp !== J[1].hp) { var g = J[0].hp > J[1].hp ? J[0] : J[1]; gan = g.p; g.fest = true; } S.vitoria(); S.palmas(); F.voa(J.some(function (o) { return o.ko; }) ? 'KO!' : 'FIM!', 640, 300, '#FFD400', 150); F.esperam(gan ? 'Ganhou ' + gan.nome + '!' : 'Empate!', ''); J.forEach(function (o) { o.p.cmd = null; }); await F.dorme(1); await F.fala(gan ? 'Ganhou ' + gan.nome + '!' : 'Empate!', 1); await F.dorme(.6); return gan;
  }

  /* ---------- esquiva bombas: todos ao mesmo tempo ---------- */
  async function bombas(l) {
    var js = l.map(function (p, i) { return { p: p, x: W * (i + .5) / l.length, v: 2, dor: 0, dir: 0 }; }), bs = [], ini = 0, fim = false, prox = 0, cai = [], YC = 616, ch = [];
    js.forEach(function (o) { F.comando(o.p, { k: 'lados', tit: 'Foge das bombas!', vidas: 2 }); });
    F.cena = { d: function (c, t, dt) {
      F.fundo(c, 'pedreira', t, .12); if (ini && !fim) passo(t, dt);
      bs.forEach(function (b) { var q = lim((b.y + 60) / (YC + 60), 0, 1); F.oval(c, b.x, YC + 12, 18 + 34 * q, 6 + 8 * q, 'rgba(180,20,20,' + (.15 + .45 * q) + ')'); });
      js.forEach(function (o, i) { if (!o.v) { F.gente(c, o.p, o.x, YC + 26, 38, { pose: [170, 170, 170, 170] }, { t: t, i: i }); F.txt(c, 'FORA', o.x, YC - 40, 30, '#ff9a9a', { borda: 7 }); return; } if (o.dor > t && Math.floor(t * 12) % 2) return; F.gente(c, o.p, o.x, YC, 46, o.dir ? 'corre' : 'parado', { t: t, i: i }); F.nome(c, o.p, o.x, YC + 46, 20); for (var k = 0; k < o.v; k++) coracao(c, o.x - 14 + k * 28, YC - 214, 10); });
      bs.forEach(function (b) { F.bomba(c, b.x, b.y, b.r, t, Math.sin(t * 5 + b.x) * .3); });
    } };
    function passo(t, dt) {
      var q = t - ini; if (t > prox) { prox = t + Math.max(.2, .85 - q * .02) * (4 / (3 + js.length * .4)); var vv = js.filter(function (o) { return o.v; }), al = Math.random() < .55 && vv.length ? F.sorteia(vv).x + (Math.random() - .5) * 90 : 50 + Math.random() * (W - 100); bs.push({ x: lim(al, 40, W - 40), y: -40, r: 26 + Math.random() * 8, v: 240 + q * 11 + Math.random() * 90 }); }
      js.forEach(function (o) { if (!o.v) return; if (o.p.bot || !o.p.on) robo(o); o.dir = (o.p.b.dir ? 1 : 0) - (o.p.b.esq ? 1 : 0); o.x = lim(o.x + o.dir * 430 * dt, 40, W - 40); });
      for (var i = bs.length - 1; i >= 0; i--) { var b = bs[i]; b.y += b.v * dt; if (b.y > YC - 26) { bs.splice(i, 1); F.explode(b.x, YC, 16); S.bum(); js.forEach(function (o) { if (o.v && o.dor < t && Math.abs(o.x - b.x) < 62) { o.v--; o.dor = t + 1.6; F.vibra(o.p, 300); F.muda(o.p, { vidas: o.v }); F.voa(o.v ? '-1 vida' : 'FORA!', o.x, 420, '#ff9a9a', 44); if (!o.v) { cai.push(o.p); S.risada('todos'); } } }); } }
    }
    function robo(o) { var p = null, i; bs.forEach(function (b) { if (b.y > 170 && Math.abs(b.x - o.x) < 80 && (!p || b.y > p.y)) p = b; }); o.p.b.esq = o.p.b.dir = 0; if (p) { var d = o.x >= p.x ? 1 : -1; if (o.x > W - 90) d = -1; if (o.x < 90) d = 1; if (Math.random() < .8) o.p.b[d > 0 ? 'dir' : 'esq'] = 1; } }
    await F.contagem(3); ini = agora(); prox = ini; F.relogio(40); F.musica(140); while (agora() - ini < 40) { await F.dorme(.15); var v = js.filter(function (o) { return o.v; }); if (v.length <= (js.length > 1 ? 1 : 0)) break; }
    fim = true; F.rel = null; S.parar(); var v2 = js.filter(function (o) { return o.v; }).sort(function (a, b) { return b.v - a.v; }), ult = v2.length ? v2[0].p : cai[cai.length - 1]; if (v2.length > 1 && v2[0].v === v2[1].v) ult = F.sorteia(v2.filter(function (o) { return o.v === v2[0].v; })).p; S.vitoria(); F.voa(ult.nome + ' aguentou!', 640, 300, '#FFD400', 70); F.esperam(ult.nome + ' ganhou!', ''); await F.dorme(2.4); return { ult: ult, prim: cai[0] && cai[0] !== ult ? cai[0] : null };
  }
  function coracao(c, x, y, r) { c.fillStyle = '#ff2f5f'; c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.8, y - r * .4, x - r * .8, y - r * 1.4, x, y - r * .4); c.bezierCurveTo(x + r * .8, y - r * 1.4, x + r * 1.8, y - r * .4, x, y + r); c.fill(); }
  F.boxe = boxe; F.bombas = bombas;
  F.jogos.push({ k: 'tabuleiro', t: 'Tabuleiro FF FIGHT', sub: 'Dado, boxe, bombas, perguntas e castigos', min: 2, mesa: 3, joga: joga });
})(this);
