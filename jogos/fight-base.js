/* FF FIGHT · base da TV: cada jogador tem o seu telemóvel. A TV manda em tudo e diz a cada telefone que ecrã mostrar;
   o telefone só devolve o que a pessoa carregou. Os jogos estão em fight-tabuleiro, fight-bidom, fight-stop e fight-garrafinha. */
(function (G) {
  'use strict';
  var W = 1280, H = 720, C = G.Cen, S = G.Som, MAX = 6, LETRA = '"Segoe UI",system-ui,Roboto,Arial,sans-serif', PI2 = Math.PI * 2;
  var CORES = ['#ff4f93', '#FFD400', '#3db7ff', '#53d06a', '#ff8a3c', '#b98cff'];
  function $(i) { return document.getElementById(i); }
  function agora() { return performance.now() / 1000; }
  function lim(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sorteia(l) { return l[Math.floor(Math.random() * l.length)]; }
  function baralha(l) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }
  function param(k) { var m = new RegExp('[?&]' + k + '=([^&]*)').exec(location.search); return m ? decodeURIComponent(m[1]) : ''; }
  var F = { W: W, H: H, js: [], jogos: [], cena: null, vez: 0, jogando: null, rel: null, CORES: CORES, agora: agora, lim: lim, sorteia: sorteia, baralha: baralha };
  G.Fight = F;

  /* ---------- tempo e falas. Quando se volta ao menu, F.vez muda e tudo o que estava à espera deixa de continuar ---------- */
  function vivo(p) { var v = F.vez; return new Promise(function (ok) { p.then(function (x) { if (F.vez === v) ok(x); }); }); }
  F.vivo = vivo;
  F.dorme = function (s) { return vivo(new Promise(function (ok) { setTimeout(ok, s * 1000); })); };
  var leg = null;
  /* mostra a legenda; o FF diz a frase se ela estiver gravada */
  F.fala = function (t, fica) { var eu = leg = { t: t, em: agora(), ate: 1e9 }; return vivo(Promise.race([S.falar(t), new Promise(function (ok) { setTimeout(ok, 15000); })]).then(function () { eu.ate = agora() + (fica || .5); })); };
  F.diz = function (t, seg) { leg = { t: t, em: agora(), ate: agora() + (seg || 3) }; }; // só legenda
  F.contagem = async function (de) { for (var i = de; i >= 0; i--) { F.grande = { t: i || 'JÁ!', em: agora() }; if (i <= 3) S.falar(String(i)); if (i) S.conta(); else S.vai(); await F.dorme(i ? 1 : .5); } };

  /* ---------- telefones ---------- */
  function manda(p, m) { try { if (p.lig && p.lig.open) p.lig.send(m); } catch (e) { } }
  F.manda = manda;
  F.vibra = function (p, ms) { manda(p, { t: 'vib', ms: ms }); };
  var nEcra = 0;
  F.ecra = function (p, e, cb) { if (p.bot) return; e.t = 'ecra'; e.n = ++nEcra; e.adm = !!p.adm; e.jogo = !!F.jogando; p.ecra = e; p.cb = cb || null; p.b = {}; manda(p, e); };
  F.muda = function (p, h) { if (p.bot) return; if (p.ecra) for (var k in h) p.ecra[k] = h[k]; manda(p, { t: 'u', h: h }); };
  F.espera = function (p, tit, tx) { F.ecra(p, { k: 'espera', tit: tit || 'Olha para a TV', tx: tx || '' }); };
  F.esperam = function (tit, tx) { F.js.forEach(function (p) { F.espera(p, tit, tx); }); };
  /* pergunta uma coisa a uma pessoa; se ela não responder a tempo, vale "omissao" (valor ou função) */
  F.pede = function (p, e, seg, omissao) {
    if (p.bot) return F.dorme(Math.min(seg * .6, 1 + Math.random() * 2)).then(function () { return e.robo ? e.robo() : e.ops && e.ops.length ? sorteia(e.ops).v : typeof omissao === 'function' ? omissao() : omissao; });
    return vivo(new Promise(function (ok) {
      var feito = false; function fim(v, r) { if (feito) return; feito = true; clearInterval(iv); if (r || p.ecra === e) F.espera(p, r ? 'Está feito!' : 'O tempo acabou', 'Olha para a TV'); ok(v); }
      var t0 = agora(), v0 = F.vez, iv = setInterval(function () { if (F.vez !== v0) { clearInterval(iv); return; } if (agora() - t0 > (p.on ? seg : Math.min(seg, 4))) fim(typeof omissao === 'function' ? omissao() : omissao, false); }, 200);
      e.seg = seg; F.ecra(p, e, function (v) { if (e.aceita && !e.aceita(v)) return; fim(v, true); });
    }));
  };
  F.ordem = function (tit, tx, ops) { return { k: 'ops', tit: tit, tx: tx || '', ops: ops, aceita: function (v) { return ops.some(function (o) { return o.v === v; }); } }; };
  /* comando de jogo: p.b tem os botões que estão em baixo; cb(botão, em baixo?, valor) a cada toque */
  F.comando = function (p, e, cb) { p.b = {}; F.ecra(p, e); p.cmd = cb || null; };
  function pele(im) { try { var v = document.createElement('canvas'), x, d, l = [[], [], []], i; v.width = v.height = 40; x = v.getContext('2d'); x.drawImage(im, 0, 0, 40, 40); d = x.getImageData(12, 18, 16, 8).data; for (i = 0; i < d.length; i += 4) for (var k = 0; k < 3; k++) l[k].push(d[i + k]); l = l.map(function (z) { return z.sort(function (a, b) { return a - b; })[z.length >> 1]; }); return l[0] > l[2] + 6 && l[0] > 40 ? '#' + l.map(function (n) { return ('0' + n.toString(16)).slice(-2); }).join('') : ''; } catch (e) { return ''; } }
  function livre(f, eu) { return G.Fatos.lista.indexOf(f) >= 0 && !F.js.some(function (q) { return q !== eu && q.fato === f; }); }
  function sala() { return { t: 'sala', cheia: F.js.length >= MAX, usados: F.js.map(function (p) { return [p.id, p.fato, p.nome]; }) }; }
  var ligs = [];
  function ligacao(x) {
    var p = null;
    x.on('open', function () { ligs.push(x); try { x.send(sala()); } catch (e) { } });
    x.on('data', function (m) {
      if (!m || typeof m !== 'object') return;
      if (m.t === 'entra') { p = entra(x, m) || p; return; } if (!p || p.lig !== x) return;
      if (m.t === 'r') { if (p.cb && p.ecra && m.n === p.ecra.n) p.cb(m.v); }
      else if (m.t === 'c') { var b = String(m.b).slice(0, 12); if (p.ecra && m.n !== p.ecra.n) return; p.b[b] = m.d; if (p.cmd) p.cmd(b, m.d); }
      else if (m.t === 'menu') { if (p.adm) F.menu(); } else if (m.t === 'sai') { p.on = false; p.saiu = true; quemManda(); if (!F.jogando) arruma(); }
    });
    function foi() { ligs = ligs.filter(function (y) { return y !== x; }); if (p && p.lig === x) { p.on = false; p.desde = agora(); p.b = {}; setTimeout(function () { quemManda(); }, 12000); } }
    x.on('close', foi); x.on('error', foi);
  }
  function entra(x, m) {
    var id = String(m.id || '').slice(0, 40), nm = String(m.nome || '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, 12), p = F.js.filter(function (q) { return q.id === id; })[0], novo = !p, cor;
    if (!/^[a-z0-9]{8,40}$/.test(id) || !nm) return null;
    if (!p) { if (F.js.length >= MAX) arruma(true); if (F.js.length >= MAX) { try { x.send({ t: 'cheia' }); } catch (e) { } return null; } cor = CORES.filter(function (z) { return !F.js.some(function (q) { return q.cor === z; }); })[0]; p = { id: id, cor: cor, b: {}, pts: 0 }; F.js.push(p); }
    if (F.js.some(function (q) { return q !== p && S.norma(q.nome) === S.norma(nm); })) nm = nm.slice(0, 10) + ' ' + (F.js.indexOf(p) + 1);
    p.nome = nm; p.on = true; p.saiu = false; p.lig = x; if (!p.fato || (m.fato !== p.fato && !F.jogando)) p.fato = livre(m.fato, p) ? m.fato : sorteia(G.Fatos.lista.filter(function (f) { return livre(f, p); }));
    if (typeof m.foto === 'string' && m.foto !== p.fonte && m.foto.length < 40000 && /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(m.foto)) { var im = new Image(); p.fonte = m.foto; im.onload = function () { p.foto = im; p.veste = { j: im, b: null, r: ['', '', '', '', '', pele(im)] }; }; im.src = m.foto; }
    p.chegou = agora(); quemManda(); manda(p, { t: 'dentro', cor: p.cor, nome: p.nome, fato: p.fato });
    if (!novo && F.jogando && p.ecra) { p.ecra.adm = !!p.adm; manda(p, p.ecra); } else if (F.jogando) F.espera(p, 'O jogo já começou', 'Entras no próximo. Entretanto, vê na TV.'); else ecraMenu();
    if (novo) { S.palmas(); F.diz(nm + ' entrou no jogo!', 3); }
    ligs.forEach(function (y) { if (y !== x) try { y.send(sala()); } catch (e) { } }); return p;
  }
  function quemManda() { var a = F.js.filter(function (p) { return p.adm; })[0], n; if (a && a.on) return; n = F.js.filter(function (p) { return p.on; })[0]; if (!n) return; if (a) { a.adm = false; } n.adm = true; if (F.jogando) { if (n.ecra) { n.ecra.adm = true; manda(n, { t: 'u', h: { adm: true } }); } } else ecraMenu(); }
  function arruma(ja) { var a = F.js.length; if (F.jogando) return; F.js = F.js.filter(function (p) { return p.on || !(p.saiu || ja || agora() - p.desde > 25); }); if (F.js.length !== a) { quemManda(); ecraMenu(); } }
  setInterval(arruma, 4000);
  S.pessoas = function () { return F.js.concat(F.bots).map(function (p) { return p.nome; }); };

  /* robôs comandados pela TV: completam a mesa quando há poucas pessoas (dá para jogar sozinho) */
  F.bots = [];
  function robos(l, n) {
    F.bots = []; ['Robô Kito', 'Robô Zola', 'Robô Bia', 'Robô Nelo', 'Robô Tina'].slice(0, Math.max(0, n - l.length)).forEach(function (nm) { var us = F.js.concat(F.bots); F.bots.push({ id: nm, nome: nm, bot: true, on: true, b: {}, cor: CORES.filter(function (z) { return !us.some(function (q) { return q.cor === z; }); })[0] || '#ddd', fato: sorteia(G.Fatos.lista.filter(function (f) { return !us.some(function (q) { return q.fato === f; }); })) }); });
    return l.concat(F.bots);
  }

  /* ---------- menu, comandado pelo telefone do ADM ---------- */
  function ecraMenu() {
    if (F.jogando) return; var n = F.js.filter(function (p) { return p.on; }).length;
    F.js.forEach(function (p) {
      if (!p.adm) { F.espera(p, 'Já estás dentro, ' + p.nome + '!', 'O ADM vai escolher o jogo. Fica atento à TV.'); return; }
      F.ecra(p, { k: 'menu', tit: 'És o ADM. Escolhe o jogo', gente: n, ops: F.jogos.map(function (j) { return { v: j.k, tx: j.t, sub: j.sub, min: 1, bots: Math.max(0, (n < j.min ? j.mesa : n) - n) }; }) }, function (v) { var j = F.jogos.filter(function (z) { return z.k === v; })[0]; if (j) comeca(j); });
    });
  }
  function comeca(j) {
    var l = F.js.filter(function (p) { return p.on; }); if (F.jogando || !l.length) return; l = robos(l, l.length < j.min ? j.mesa : l.length); F.vez++; F.legY = 0; F.jogando = j; document.body.className = 'joga'; S.calar(); F.esperam(j.t, 'O jogo vai começar. Olha para a TV.'); part = []; F.rel = null;
    j.joga(l).catch(function (e) { setTimeout(function () { throw e; }); F.menu(); });
  }
  F.comeca = function (k) { comeca(F.jogos.filter(function (z) { return z.k === k; })[0]); };
  F.menu = function () { F.legY = 0; F.bots = []; F.vez++; F.jogando = null; F.rel = null; F.grande = null; leg = null; document.body.className = ''; S.calar(); S.parar(); F.js.forEach(function (p) { p.cmd = null; }); F.cena = salaCena; arruma(); quemManda(); ecraMenu(); };

  /* regras no ecrã; segue quando todos carregarem em "Percebi" ou ao fim do tempo */
  F.regras = async function (js, tit, ls, fundo) {
    var t0 = agora(), ok = 0, seg = 9 + ls.length * 4;
    F.cena = { d: function (c, t) {
      F.fundo(c, fundo, t, .62); F.logo(c, 640, 70, 44); F.txt(c, tit, 790, 150, 52, '#FFD400', { borda: 9, max: 900 }); ff(c, 190, 690, 560, t, 'explicando');
      ls.forEach(function (l, i) { var q = lim((t - t0 - .3 - i * .5) * 3, 0, 1); if (!q) return; c.globalAlpha = q; F.placa(c, 370 + (1 - q) * 60, 196 + i * 78, 850, 66, 16, 'rgba(18,6,12,.88)', '#ff4f93'); F.bola(c, 408 + (1 - q) * 60, 229 + i * 78, 21, '#FFD400'); F.txt(c, i + 1, 408 + (1 - q) * 60, 238 + i * 78, 26, '#000'); F.txt(c, l, 446 + (1 - q) * 60, 238 + i * 78, 26, '#fff', { al: 'left', max: 756 }); c.globalAlpha = 1; });
      F.txt(c, 'Carreguem em «Percebi» no telemóvel · ' + ok + ' de ' + js.length, 790, 672, 25, '#fff', { max: 840, borda: 5 });
    } };
    await Promise.all(js.map(function (p) { return F.pede(p, F.ordem(tit, 'Lê as regras na TV.', [{ v: 1, tx: 'Percebi', cor: '#53d06a' }]), seg, 1).then(function () { ok++; }); }));
    F.esperam('Prepara-te!', '');
  };

  /* pódio e fim: lista de {p, pts} */
  function juntos(v) { var n = v.map(function (o) { return o.p.nome; }), u = n.pop(); return n.length ? n.join(', ') + ' e ' + u : u; }
  F.podio = async function (lst, uni, titulo) {
    lst = lst.slice().sort(function (a, b) { return b.pts - a.pts; }); var t0 = agora(), v = lst.filter(function (o) { return o.pts === lst[0].pts; }), POS = [[640, 470, 1], [380, 530, .9], [900, 560, .84]], nada = lst[0].pts <= 0 && !titulo; F.rel = null; F.grande = null; F.legY = 100; S.parar();
    F.cena = { d: function (c, t) {
      F.fundo(c, 'palco', t, .2); if (!nada && t - t0 < 9 && Math.random() < .5) F.confete(1); F.txt(c, titulo || (nada ? 'Ninguém pontuou desta vez!' : v.length > 1 ? 'EMPATE!' : 'VENCEDOR'), 640, 78, 60, '#FFD400', { borda: 11, max: 1100 });
      lst.slice(0, 3).map(function (o, i) { return [o, i]; }).reverse().forEach(function (z) { var o = z[0], i = z[1], P = POS[i], q = lim((t - t0 - (2 - i) * .8) * 2, 0, 1), y = P[1] + (1 - q) * 400, g = c.createLinearGradient(0, y, 0, 720), lug = lst.filter(function (w) { return w.pts > o.pts; }).length + 1; if (!q) return; g.addColorStop(0, ['#FFD400', '#dfe4ea', '#d98a4a'][lug - 1] || '#d98a4a'); g.addColorStop(1, '#3a1226'); c.fillStyle = g; c.fillRect(P[0] - 120, y, 240, 300); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(P[0] - 120, y, 240, 8); F.txt(c, lug + '.º', P[0], y + 66, 54, '#12060c'); F.gente(c, o.p, P[0], y - 4, 66 * P[2], !nada && lug === 1 ? 'danca' : 'parado', { t: t, i: i }); F.nome(c, o.p, P[0], y + 100, 30); F.txt(c, o.pts + ' ' + uni(o.pts), P[0], y + 146, 25, '#fff', { borda: 5, max: 220 }); });
      lst.slice(3).forEach(function (o, i) { F.placa(c, 1040, 500 + i * 62, 226, 54, 14, 'rgba(18,6,12,.88)', o.p.cor); F.cara(c, o.p, 1070, 527 + i * 62, 22); F.txt(c, o.p.nome + ' · ' + o.pts, 1100, 535 + i * 62, 21, '#fff', { al: 'left', max: 156 }); });
    } };
    F.esperam(nada ? 'Fim do jogo' : 'Ganhou ' + juntos(v) + '!', 'Vê o resultado na TV.');
    await F.dorme(2); if (!nada) { S.vitoria(); S.palmas(); }
    await F.fala(titulo ? titulo.charAt(0) + titulo.slice(1).toLowerCase() : nada ? 'Ninguém pontuou desta vez!' : v.length > 1 ? 'Empate entre ' + juntos(v) + '!' : 'Ganhou ' + v[0].p.nome + '! Muitos parabéns!', 3);
    await F.dorme(1); var a = F.js.filter(function (p) { return p.adm; })[0], k = F.jogando.k, r = a ? await F.pede(a, F.ordem('O jogo acabou', '', [{ v: 'menu', tx: 'Escolher outro jogo', cor: '#FFD400' }, { v: 'outra', tx: 'Jogar este outra vez' }]), 90, 'menu') : 'menu'; F.menu(); if (r === 'outra') F.comeca(k);
  };

  /* ---------- desenho ---------- */
  F.txt = function (c, t, x, y, tam, cor, o) { o = o || {}; t = String(t); c.font = '900 ' + tam + 'px ' + LETRA; c.textAlign = o.al || 'center'; if (o.max) { var w = c.measureText(t).width; if (w > o.max) c.font = '900 ' + tam * o.max / w + 'px ' + LETRA; } if (o.borda) { c.lineJoin = 'round'; c.strokeStyle = o.bc || '#12060c'; c.lineWidth = o.borda; c.strokeText(t, x, y); } c.fillStyle = cor; c.fillText(t, x, y); };
  F.linhas = function (c, t, tam, max) { c.font = '900 ' + tam + 'px ' + LETRA; var l = [], a = ''; String(t).split(' ').forEach(function (p) { var b = a ? a + ' ' + p : p; if (a && c.measureText(b).width > max) { l.push(a); a = p; } else a = b; }); l.push(a); return l; };
  function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  F.rr = rr; F.placa = function (c, x, y, w, h, r, cor, bo, lw) { rr(c, x, y, w, h, r); c.fillStyle = cor; c.fill(); if (bo) { c.strokeStyle = bo; c.lineWidth = lw || 4; c.stroke(); } };
  F.bola = function (c, x, y, r, cor) { c.fillStyle = cor; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, PI2); c.fill(); };
  F.oval = function (c, x, y, a, b, cor, g) { c.fillStyle = cor; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), g || 0, 0, PI2); c.fill(); };
  F.traco = function (c, ps, w, cor) { c.strokeStyle = cor; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); ps.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.stroke(); };
  F.fundo = function (c, n, t, esc) { c.drawImage(C.fundo(n, W, H), 0, 0); C.anima(c, n, W, H, t, 0); if (esc) { c.fillStyle = 'rgba(18,6,12,' + esc + ')'; c.fillRect(0, 0, W, H); } };
  /* boneco com os pés em (x, y); s = tamanho do tronco (o boneco inteiro mede cerca de 3,7 s) */
  F.pose = function (tok, x, y, s, t, i) { var P = Array.isArray(tok) ? tok : G.Mimo(tok, t + (i || 0) * .3, 1, { i: i || 0, seguro: tok === 'agacha' }); return P.map(function (p) { return [x + p[0] * s, y + (p[1] - 1.4) * s]; }); };
  F.gente = function (c, p, x, y, s, tok, o) { o = o || {}; var t = o.t == null ? agora() : o.t, P = F.pose(tok || 'parado', x, y, s, t, o.i || 0); if (!o.ar) F.oval(c, x, y + s * .1, s * .75, s * .16, 'rgba(0,0,0,.32)'); C.boneco(c, P, s, { estilo: 'fantasia', cor: p.cor, n: Math.max(0, CORES.indexOf(p.cor)), veste: p.veste, fato: p.fato, t: t, feliz: .7 }); return P; };
  F.cara = function (c, p, x, y, r) { F.bola(c, x, y, r + 3, p.cor); if (p.foto) { c.save(); c.beginPath(); c.arc(x, y, r, 0, PI2); c.clip(); c.translate(x, y); c.scale(-1, 1); c.drawImage(p.foto, -r * 1.08, -r * 1.08, r * 2.16, r * 2.16); c.restore(); } else { F.bola(c, x, y, r, '#331224'); F.txt(c, p.nome.charAt(0).toUpperCase(), x, y + r * .4, r * 1.2, '#fff'); } };
  F.nome = function (c, p, x, y, tam, tx) { tx = tx || p.nome; c.font = '900 ' + tam + 'px ' + LETRA; var w = c.measureText(tx).width + tam; F.placa(c, x - w / 2, y - tam * .7, w, tam * 1.4, tam, p.cor); F.txt(c, tx, x, y + tam * .35, tam, '#12060c'); };
  function ff(c, x, y, h, t, g) { var k = h / (1 + G.Apresentador.PE); G.Apresentador.desenha(c, x, y - k * G.Apresentador.PE, k, t, { fala: !!(leg && S.aFalar), texto: leg ? leg.t : '', em: leg ? leg.em : 0, gesto: g }); }
  F.ff = ff;
  F.logo = function (c, x, y, tam) { c.save(); c.translate(x, y); c.transform(1, -.07, -.16, 1, 0, 0); c.font = 'italic 900 ' + tam + 'px ' + LETRA; var a = c.measureText('FF ').width, b = c.measureText('FIGHT').width, x0 = -(a + b) / 2; c.textAlign = 'left'; c.lineJoin = 'round'; c.strokeStyle = '#12060c'; c.lineWidth = tam * .3; c.strokeText('FF FIGHT', x0, 0); c.strokeStyle = '#fff'; c.lineWidth = tam * .11; c.strokeText('FF FIGHT', x0, 0); c.fillStyle = '#ff2f7f'; c.fillText('FF ', x0, 0); c.fillStyle = '#ffb700'; c.fillText('FIGHT', x0 + a, 0); c.restore(); };
  /* bomba e frutas, usadas em dois jogos */
  F.bomba = function (c, x, y, r, t, a) { c.save(); c.translate(x, y); c.rotate(a || 0); F.traco(c, [[0, -r], [r * .25, -r * 1.35], [r * .1, -r * 1.65]], r * .16, '#c9a25a'); F.bola(c, r * .1, -r * 1.7, r * (.24 + .1 * Math.sin(t * 40)), '#FFD400'); F.bola(c, r * .1, -r * 1.7, r * .13, '#ff5a1f'); c.fillStyle = '#4a4a55'; c.fillRect(-r * .28, -r * 1.12, r * .56, r * .3); var g = c.createRadialGradient(-r * .35, -r * .35, r * .1, 0, 0, r); g.addColorStop(0, '#7a7a8a'); g.addColorStop(.4, '#2c2c36'); g.addColorStop(1, '#0a0a10'); F.bola(c, 0, 0, r, g); F.bola(c, -r * .32, -r * .05, r * .17, '#fff'); F.bola(c, r * .32, -r * .05, r * .17, '#fff'); F.bola(c, -r * .29, 0, r * .08, '#d3202f'); F.bola(c, r * .29, 0, r * .08, '#d3202f'); F.traco(c, [[-r * .5, -r * .3], [-r * .15, -r * .16]], r * .1, '#fff'); F.traco(c, [[r * .5, -r * .3], [r * .15, -r * .16]], r * .1, '#fff'); c.restore(); };
  F.FRUTAS = ['manga', 'banana', 'laranja', 'ananas', 'melancia'];
  F.fruta = function (c, n, x, y, r, a) {
    c.save(); c.translate(x, y); c.rotate(a || 0); var g, i;
    if (n === 'manga') { g = c.createLinearGradient(-r, -r, r, r); g.addColorStop(0, '#ffcf33'); g.addColorStop(.6, '#ff8a2a'); g.addColorStop(1, '#d8402a'); F.oval(c, 0, 0, r * .82, r * 1.02, g, .35); F.traco(c, [[r * .3, -r * .9], [r * .4, -r * 1.2]], r * .12, '#5b3a22'); F.oval(c, r * .7, -r * 1.1, r * .4, r * .16, '#3f9b45', -.3); F.oval(c, -r * .32, -r * .35, r * .16, r * .3, 'rgba(255,255,255,.5)', .5); }
    else if (n === 'banana') { c.lineCap = 'round'; c.strokeStyle = '#b8860b'; c.lineWidth = r * .72; c.beginPath(); c.arc(0, -r * .7, r * 1.15, .45, 2.5); c.stroke(); c.strokeStyle = '#ffe135'; c.lineWidth = r * .56; c.beginPath(); c.arc(0, -r * .7, r * 1.15, .45, 2.5); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = r * .1; c.beginPath(); c.arc(0, -r * .7, r * 1.02, .7, 2.2); c.stroke(); }
    else if (n === 'laranja') { g = c.createRadialGradient(-r * .3, -r * .3, r * .1, 0, 0, r); g.addColorStop(0, '#ffc26b'); g.addColorStop(1, '#ff7a00'); F.bola(c, 0, 0, r * .95, g); F.oval(c, r * .3, -r * .95, r * .42, r * .17, '#3f9b45', -.35); }
    else if (n === 'ananas') { for (i = -2; i < 3; i++) { c.fillStyle = i % 2 ? '#2f7d3a' : '#4fae52'; c.beginPath(); c.moveTo(-r * .2, -r * .6); c.lineTo(i * r * .36, -r * 1.55 + Math.abs(i) * r * .18); c.lineTo(r * .2, -r * .6); c.fill(); } F.oval(c, 0, r * .2, r * .72, r * .95, '#e39a1f'); c.save(); c.beginPath(); c.ellipse(0, r * .2, r * .72, r * .95, 0, 0, PI2); c.clip(); for (i = -4; i < 5; i++) { F.traco(c, [[-r, i * r * .4], [r, i * r * .4 + r]], r * .07, '#a8641a'); F.traco(c, [[-r, i * r * .4 + r], [r, i * r * .4]], r * .07, '#a8641a'); } c.restore(); }
    else if (n === 'melancia') { c.fillStyle = '#1f7a37'; c.beginPath(); c.arc(0, -r * .35, r * 1.15, 0, Math.PI); c.fill(); c.fillStyle = '#e9f7d0'; c.beginPath(); c.arc(0, -r * .35, r * 1.0, 0, Math.PI); c.fill(); c.fillStyle = '#f0324b'; c.beginPath(); c.arc(0, -r * .35, r * .9, 0, Math.PI); c.fill(); [[-.45, 0], [0, .2], [.45, 0], [-.2, -.12], [.22, -.12]].forEach(function (z) { F.oval(c, z[0] * r, z[1] * r, r * .06, r * .1, '#1a0a10'); }); }
    else { /* garrafinha dourada */ g = c.createLinearGradient(-r * .5, 0, r * .5, 0); g.addColorStop(0, '#b8860b'); g.addColorStop(.35, '#fff3a8'); g.addColorStop(1, '#d99a00'); F.placa(c, -r * .5, -r * .4, r, r * 1.5, r * .3, g, '#7a5200', r * .08); F.placa(c, -r * .2, -r * 1.05, r * .4, r * .75, r * .1, g, '#7a5200', r * .08); C.estrela(c, 0, r * .35, r * .36, '#fff', 0); }
    c.restore();
  };
  var part = [];
  F.confete = function (n) { for (var i = 0; i < n; i++) part.push({ x: Math.random() * W, y: -10, vx: (Math.random() - .5) * 60, vy: 140 + Math.random() * 160, g: 0, r: 5 + Math.random() * 6, cor: sorteia(CORES), v: 5, a: Math.random() * 6, conf: true }); };
  F.explode = function (x, y, n, cs, f) { for (var i = 0; i < n; i++) { var a = Math.random() * PI2, v = (80 + Math.random() * 320) * (f || 1); part.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, g: 500, r: 4 + Math.random() * 9 * (f || 1), cor: sorteia(cs || ['#FFD400', '#ff8a3c', '#ff4f1f', '#5b5b66']), v: .5 + Math.random() * .5, a: 0 }); } if (part.length > 260) part.splice(0, part.length - 260); };
  var voam = []; F.voa = function (tx, x, y, cor, tam) { voam.push({ t: tx, x: x, y: y, cor: cor || '#fff', em: agora(), tam: tam || 34 }); };
  function particulas(c, dt, t) { for (var i = part.length - 1; i >= 0; i--) { var o = part[i]; o.v -= dt; if (o.v <= 0 || o.y > H + 20) { part.splice(i, 1); continue; } o.vy += o.g * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.a += dt * 5; c.globalAlpha = Math.min(1, o.v * 2); if (o.conf) { c.save(); c.translate(o.x, o.y); c.rotate(o.a); c.fillStyle = o.cor; c.fillRect(-o.r, -o.r / 2, o.r * 2, o.r); c.restore(); } else F.bola(c, o.x, o.y, o.r * Math.min(1, o.v * 2.4), o.cor); } c.globalAlpha = 1; voam = voam.filter(function (o) { return t - o.em < 1.2; }); voam.forEach(function (o) { var q = (t - o.em) / 1.2; c.globalAlpha = 1 - q * q; F.txt(c, o.t, o.x, o.y - q * 60, o.tam, o.cor, { borda: 7 }); c.globalAlpha = 1; }); }
  F.treme = 0;
  var salaCena = { d: function (c, t) {
    F.fundo(c, 'palco', t, .12); F.logo(c, 462, 128, 104); var n = F.js.length, i, x, y, p;
    for (i = 0; i < MAX; i++) { x = 82 + i * 153; y = 508; p = F.js[i]; F.oval(c, x, y + 8, 66, 17, p ? p.cor : 'rgba(255,255,255,.16)'); F.oval(c, x, y + 4, 58, 13, '#2a0d1d'); if (!p) { F.txt(c, i + 1, x, y - 80, 70, 'rgba(255,255,255,.28)'); continue; } c.globalAlpha = p.on ? 1 : .4; F.gente(c, p, x, y, 53, t - p.chegou < 2.5 ? 'salta' : t % 14 < 4 ? 'danca' : 'parado', { t: t, i: i, ar: true }); F.nome(c, p, x, y + 42, 25); c.globalAlpha = 1; if (p.adm) { C.coroa(c, x, y - 214, 17); } }
    F.placa(c, 34, 590, 860, 96, 22, 'rgba(18,6,12,.9)', '#ff4f93');
    if (!n) { F.txt(c, 'Apontem a câmara de cada telemóvel ao código QR', 464, 632, 31, '#fff', { max: 820 }); F.txt(c, 'O primeiro a entrar é o ADM e escolhe o jogo', 464, 667, 23, '#FFD400', { max: 820 }); }
    else { var a = F.js.filter(function (z) { return z.adm; })[0]; F.txt(c, (a ? a.nome : 'O ADM') + ' escolhe o jogo no telemóvel', 464, 630, 31, '#fff', { max: 820 }); F.txt(c, F.jogos.map(function (j) { return j.t; }).join('   ·   '), 464, 666, 22, '#FFD400', { max: 820 }); }
  } };
  F.cena = salaCena;
  var tela, cx, ant = 0, K = 1, lento = 0, mx = 1920;
  function mede() { var k = Math.min(innerWidth / W, innerHeight / H), l = Math.min(mx, Math.round(W * k * Math.min(2, G.devicePixelRatio || 1))); tela.width = l; tela.height = Math.round(l * H / W); K = l / W; tela.style.width = W * k + 'px'; tela.style.height = H * k + 'px'; var s = $('sala'); s.style.transform = 'scale(' + k + ') translate(-50%,-50%)'; }
  function quadro() {
    requestAnimationFrame(quadro); var t = agora(), dr = t - ant, dt = Math.min(.05, dr); ant = t; if (dr < .5) lento = lento * .98 + (dr > .045 ? .02 : 0); if (lento > .7 && mx > 960) { mx = mx > 1280 ? 1280 : 960; lento = 0; mede(); }
    cx.setTransform(K, 0, 0, K, 0, 0); if (F.treme > 0) { F.treme -= dt; cx.translate((Math.random() - .5) * 18, (Math.random() - .5) * 18); }
    try { F.cena.d(cx, t, dt); } catch (e) { if (!F.cena.err) { F.cena.err = 1; setTimeout(function () { throw e; }); } }
    cx.globalAlpha = 1; particulas(cx, dt, t);
    if (F.rel) { var r = Math.max(0, F.rel.fim - t), q = r / F.rel.dur, x = 640, y = F.rel.y || 48; F.bola(cx, x, y, 40, 'rgba(18,6,12,.9)'); cx.strokeStyle = r < 6 ? '#ff3b3b' : '#FFD400'; cx.lineWidth = 7; cx.lineCap = 'butt'; cx.beginPath(); cx.arc(x, y, 34, -Math.PI / 2, -Math.PI / 2 + PI2 * q); cx.stroke(); F.txt(cx, Math.ceil(r), x, y + 12, 33, '#fff'); if (r < 6 && r > 0 && Math.ceil(r) !== F.rel.u) { F.rel.u = Math.ceil(r); S.tique(); } }
    if (F.grande) { var g = t - F.grande.em; if (g > 1) F.grande = null; else { cx.globalAlpha = Math.min(1, (1 - g) * 3); F.txt(cx, F.grande.t, 640, 440, 250 - g * 70, '#FFD400', { borda: 26 }); cx.globalAlpha = 1; } }
    if (leg && t < leg.ate) { var ls = F.linhas(cx, leg.t, 30, 960), h = ls.length * 38 + 20, w = Math.max.apply(null, ls.map(function (l) { return cx.measureText(l).width; })) + 60, y0 = F.cena === salaCena ? 200 : F.legY || 712 - h, x0 = F.cena === salaCena ? 464 : 640; if (F.cena === salaCena) y0 -= h / 2; F.placa(cx, x0 - w / 2, y0, w, h, 24, 'rgba(18,6,12,.94)', '#FFD400', 3); ls.forEach(function (l, i) { F.txt(cx, l, x0, y0 + 40 + i * 38, 30, '#fff'); }); }
  }
  F.relogio = function (s, y) { F.rel = { fim: agora() + s, dur: s, y: y }; };

  /* ---------- código e ligação: os mesmos dois caminhos do FF JOGOS ---------- */
  var ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', codigo = '', par = null, relevo = null, pronto = false, temRtc = !!(G.Peer && (G.RTCPeerConnection || G.webkitRTCPeerConnection));
  function novo() { var s = '', a = new Uint32Array(6), i; crypto.getRandomValues(a); for (i = 0; i < 6; i++) s += ABC[a[i] % 32]; return s; }
  function opc() { var s = /^(localhost|127\.0\.0\.1):(\d+)$/.exec(param('servidor')); return s ? { host: s[1], port: +s[2], path: '/', secure: false, debug: 0 } : { debug: 0 }; }
  function mostra() {
    var u = location.href.replace(/[?#].*$/, '').replace(/[^\/]*$/, '') + 'fight-telefone.html', q = u + '?c=' + codigo + (param('servidor') ? '&servidor=' + encodeURIComponent(param('servidor')) : '') + (param('bd') ? '&bd=' + encodeURIComponent(param('bd')) : ''), z = qrcode(0, 'M'), n, s, r, k, cv = $('qr'), x;
    pronto = true; try { sessionStorage.setItem('ffight', codigo); } catch (e) { } z.addData(q); z.make(); n = z.getModuleCount(); s = Math.max(3, Math.floor(420 / n)); cv.width = cv.height = n * s; x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, n * s, n * s); x.fillStyle = '#000'; for (r = 0; r < n; r++) for (k = 0; k < n; k++) if (z.isDark(r, k)) x.fillRect(k * s, r * s, s, s);
    $('cod').textContent = $('cod2').textContent = codigo; $('end').textContent = u.replace(/^https?:\/\//, ''); $('er').textContent = ''; G.__cod = codigo;
  }
  function liga() {
    if (!codigo) { try { codigo = sessionStorage.getItem('ffight') || ''; } catch (e) { } if (!/^[A-Z2-9]{6}$/.test(codigo)) codigo = novo(); }
    if (G.Relevo && !relevo) relevo = G.Relevo.tv(codigo, ligacao, function (ok) { if (ok) mostra(); else if (!temRtc) $('er').textContent = 'Esta TV não consegue ligar aos telefones. Abra esta página num computador.'; });
    if (!temRtc) return; par = new G.Peer('ffkfight-' + codigo, opc()); par.on('open', mostra); par.on('connection', ligacao);
    par.on('disconnected', function () { setTimeout(function () { if (par && !par.destroyed) try { par.reconnect(); } catch (e) { } }, 2500); });
    par.on('error', function (e) { if (e.type === 'peer-unavailable') return; if (e.type === 'unavailable-id') { par.destroy(); if (pronto) { setTimeout(liga, 5000); return; } if (relevo) { relevo(); relevo = null; } codigo = novo(); setTimeout(liga, 400); } else if (!par.open && !par.disconnected) { if (!pronto) $('er').textContent = 'Sem ligação à Internet. A tentar outra vez…'; par.destroy(); setTimeout(liga, 5000); } });
  }
  F.ligar = function () {
    tela = $('tela'); cx = tela.getContext('2d'); mede(); addEventListener('resize', mede); requestAnimationFrame(quadro); S.preparar($('mus'));
    function ac() { S.desperta(); } addEventListener('click', ac); addEventListener('keydown', function (e) { ac(); if (e.keyCode === 10009 || e.keyCode === 461 || e.keyCode === 27) { e.preventDefault(); if (F.jogando) F.menu(); else location.href = 'index.html'; } });
    setInterval(function () { var m = S.mudo(); $('som').style.display = m ? 'block' : 'none'; if (m && document.activeElement === document.body) $('som').focus(); }, 1000); if (location.protocol !== 'file:' && navigator.wakeLock) document.addEventListener('visibilitychange', acorda), acorda(); liga();
  };
  function acorda() { if (document.visibilityState === 'visible') navigator.wakeLock.request('screen').catch(function () { }); }
  F.musica = function (n) { S.tocar({ k: 'fight', bpm: n || 124 }); };
})(this);
