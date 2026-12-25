/* FF JOGOS · mais 20 jogos e as 5 categorias.
   Cada jogo pode ter dica(j): o que fazer agora (usado só pelos bonecos da demonstração). */
(function (G) {
  'use strict';
  var C = G.Cen, M = G.Motor, S = G.Som, J = G.Jogos.def, PI2 = Math.PI * 2;
  function int(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function tira(l) { return l[int(0, l.length - 1)]; }
  function baralha(l) { for (var i = l.length - 1, j, t; i > 0; i--) { j = int(0, i); t = l[i]; l[i] = l[j]; l[j] = t; } return l; }

  /* ===== DANÇA ===== */
  // ângulos (graus, 0 = para baixo, 90 = para o lado, 180 = para cima) de braço e antebraço, esquerda e direita
  var POSES = [[180, 180, 180, 180], [90, 90, 90, 90], [90, 180, 90, 180], [90, 0, 90, 0], [180, 180, 0, 0], [0, 0, 180, 180], [135, 135, 45, 45], [45, 45, 135, 135], [90, 180, 90, 0], [90, 0, 90, 180], [135, 135, 135, 135], [90, 90, 180, 180]];
  function corpoPose(p, x, y, s) { var g = Math.PI / 180, k = [[0, -1.72], [-.12, -1.75], [.12, -1.75], [-.33, -1.3], [.33, -1.3], 0, 0, 0, 0, [-.2, -.3], [.2, -.3], [-.22, .55], [.22, .55], [-.24, 1.4], [.24, 1.4]], q, l; for (q = 0; q < 2; q++) { l = q ? 1 : -1; k[5 + q] = [k[3 + q][0] + l * Math.sin(p[q * 2] * g) * .5, k[3 + q][1] + Math.cos(p[q * 2] * g) * .5]; k[7 + q] = [k[5 + q][0] + l * Math.sin(p[q * 2 + 1] * g) * .5, k[5 + q][1] + Math.cos(p[q * 2 + 1] * g) * .5]; } return k.map(function (z) { return [x + z[0] * s, y + (z[1] - 1.4) * s]; }); }
  function parecido(k, p) { var s = 0, q, a, b, i, l, d, u = [[3, 5], [5, 7], [4, 6], [6, 8]]; for (i = 0; i < 4; i++) { l = i < 2 ? -1 : 1; a = Math.atan2(l * (k[u[i][1]][0] - k[u[i][0]][0]), k[u[i][1]][1] - k[u[i][0]][1]); d = Math.abs(a - p[i] * Math.PI / 180) % PI2; if (d > Math.PI) d = PI2 - d; s += M.lim(1.25 - d / .8, 0, 1); } return s / 4; }
  J.espelho = {
    nome: 'Copia a pose', desc: 'Façam a mesma pose do boneco antes que o tempo acabe.', regra: 'Copiem a pose, como num espelho!', cena: 'palco', dur: 60, musica: true, zoom: .1,
    cria: function (K) {
      var p = null, t0 = K.t0, ant = null, dura = 3.6;
      return {
        dica: function () { return p ? { pose: p } : 'parado'; },
        pose: function (j, t) { if (p) j.melhor = Math.max(j.melhor || 0, t - t0 > .5 ? parecido(j.corpo.k, p) : 0); },
        passo: function (dt, t) {
          if (p && t > t0 + dura) { K.jogs.forEach(function (j) { var n = Math.round((j.melhor || 0) * 20); if (n >= 14) K.ganha(j, n, n >= 18 ? 'Perfeito! +' + n : '+' + n); else K.perde(j, 0, 'Quase!'); j.melhor = 0; }); p = null; t0 = t; }
          else if (!p && t > t0 + .7 && t < K.t0 + K.dur - 3) { do p = tira(POSES); while (p === ant); ant = p; t0 = t; dura = 3.8 - 1.4 * (t - K.t0) / K.dur; S.conta(); K.jogs.forEach(function (j) { j.melhor = 0; }); }
        },
        frente: function (c) { if (!p) return; var W = K.W, H = K.H, f = M.lim(1 - (K.t - t0) / dura, 0, 1); c.fillStyle = 'rgba(18,6,12,.86)'; c.fillRect(W / 2 - H * .14, H * .14, H * .28, H * .29); C.boneco(c, corpoPose(p, W / 2, H * .405, H * .068), H * .068, { estilo: 'risco', cor: '#FFD400' }); c.fillStyle = '#FFD400'; c.fillRect(W / 2 - H * .14, H * .425, H * .28 * f, H * .012); }
      };
    }
  };
  J.solo = {
    grupo: true, nome: 'Um de cada vez', desc: 'Cada concorrente tem o palco só para si.', regra: 'Quando o FF disser o vosso nome, mostrem o que valem!', cena: 'palco', musica: true, tempo: true,
    cria: function (K) {
      var v = -1, cada = K.dur / K.jogs.length; K.jogs.forEach(function (j) { j.pt = new M.Pontuacao(cada - 1); });
      function vez(t) { return Math.min(K.jogs.length - 1, Math.floor((t - K.t0) / cada)); }
      return {
        dica: function (j) { return K.jogs[v] === j ? 'danca' : 'parado'; }, vez: function () { return K.jogs[v]; },
        pose: function (j, t) { if (K.jogs[v] !== j) return; var g = j.pt.passo(j.corpo, t, S.batida(), true); j.pontos = Math.round(j.pt.total); if (g && j.pt.ult > .7) K.salta(j, 'Que show!', '#FFD400'); },
        passo: function (dt, t) { var n = vez(t); if (n !== v) { v = n; K.diz(K.jogs[v].nome + '!', (v ? 'Agora dança ' : 'Primeiro, dança ') + K.jogs[v].nome + '!'); } if (t - K.t0 - v * cada > 2.5) K.diz(''); },
        tras: function (c) { var j = K.jogs[v]; if (!j || !j.sx) return; c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(0, 0, K.W, K.H); c.fillStyle = 'rgba(255,240,190,.4)'; C.poli(c, [[j.sx - 12, 0], [j.sx + 12, 0], [j.sx + K.H * .24, K.H * .93], [j.sx - K.H * .24, K.H * .93]]); }
      };
    }
  };

  /* ===== REFLEXOS ===== */
  J.semaforo = {
    nome: 'Semáforo', desc: 'Verde: corram no lugar. Vermelho: ninguém se mexe!', regra: 'Verde: corram no lugar. Vermelho: parem logo!', cena: 'rua', dur: 60,
    cria: function (K) {
      var verde = true, muda = K.t0 + 5, ini = K.t0; K.jogs.forEach(function (j) { j.p0 = j.corpo.passos; });
      return {
        dica: function (j) { return verde || (j.n === 3 && K.t - ini < 2) ? 'corre' : 'parado'; },
        pose: function (j, t) { var c = j.corpo; if (verde) { if (c.passos > j.p0) { j.pontos += (c.passos - j.p0) * 2; j.feliz = 1; } } else if (t > ini + 1 && !j.apan && c.vel > .8) { j.trem = (j.trem || 0) + 1; if (j.trem > 1) { j.apan = 1; K.perde(j, 20, 'Apanhado! −20'); } } j.p0 = c.passos; },
        passo: function (dt, t) { if (t < muda) return; verde = !verde; ini = t; muda = t + (verde ? 3 + Math.random() * 4 : 3); K.jogs.forEach(function (j) { j.apan = 0; j.trem = 0; }); K.diz(verde ? 'VERDE!' : 'VERMELHO!', verde ? 'Verde!' : 'Vermelho!'); },
        tras: function (c) { var x = K.W * .5, H = K.H; c.fillStyle = '#17171d'; c.fillRect(x - H * .05, H * .42, H * .1, H * .2); c.fillRect(x - H * .008, H * .62, H * .016, H * .2); c.fillStyle = verde ? '#4a1414' : '#ff3b3b'; C.circ(c, x, H * .47, H * .037); c.fillStyle = verde ? '#3dff6e' : '#123d1c'; C.circ(c, x, H * .57, H * .037); }
      };
    }
  };
  var ORD = { esq: ['BRAÇO ESQUERDO!', 'braço esquerdo no ar!'], dir: ['BRAÇO DIREITO!', 'braço direito no ar!'], cima: ['OS DOIS BRAÇOS!', 'os dois braços no ar!'], agacha: ['AGACHAR!', 'agachar!'], salta: ['SALTAR!', 'saltar!'] };
  function faz(j, o, s0) { var c = j.corpo, e = c.braco(0), d = c.braco(1); return o === 'esq' ? e && !d : o === 'dir' ? d && !e : o === 'cima' ? e && d : o === 'agacha' ? c.agachado : c.saltos > s0; }
  J.chefe = {
    nome: 'O FF manda', desc: 'Só obedeçam quando ouvirem «O FF manda».', regra: 'Só obedeçam se a ordem começar por «O FF manda»!', cena: 'ceu', dur: 60,
    cria: function (K) {
      var o = null, manda = true, t0 = 0, fim = 0, prox = K.t0 + 1.5, n = 0;
      return {
        dica: function (j) { return o && (manda || j.n === 3) ? o : 'parado'; },
        pose: function (j, t) { if (o && t - t0 > .5 && faz(j, o, j.s0)) j.fez = true; },
        passo: function (dt, t) {
          if (o && t > fim) { K.jogs.forEach(function (j) { if (!!j.fez === manda) K.ganha(j, 10, manda ? '+10' : 'Atento! +10'); else K.perde(j, manda ? 0 : 5, manda ? 'Faltou!' : 'O FF não mandou!'); }); o = null; K.diz(''); prox = t + 1; }
          else if (!o && t > prox && t < K.t0 + K.dur - 4) { o = tira(Object.keys(ORD)); manda = n++ < 2 || Math.random() < .65; t0 = t; fim = t + 4.2 - 1.2 * (t - K.t0) / K.dur; K.jogs.forEach(function (j) { j.fez = false; j.s0 = j.corpo.saltos; }); K.diz(ORD[o][0], (manda ? 'O FF manda: ' : '') + ORD[o][1], manda ? 'O FF manda:' : ' '); }
        }
      };
    }
  };

  /* ===== CÉU: coisas que voam ===== */
  function fruta(c, b) { var r = b.r, x = b.x, y = b.y; c.save(); c.translate(x, y); c.rotate(Math.sin(b.a) * .4); if (b.f === 0) { c.fillStyle = '#ff9a2e'; c.beginPath(); c.ellipse(0, 0, r * .85, r * 1.1, .4, 0, PI2); c.fill(); c.fillStyle = '#e8503a'; c.beginPath(); c.ellipse(r * .25, -r * .2, r * .45, r * .65, .4, 0, PI2); c.fill(); } else if (b.f === 1) { c.fillStyle = '#2f9e44'; c.beginPath(); c.arc(0, -r * .3, r * 1.15, 0, Math.PI); c.fill(); c.fillStyle = '#ff4f5e'; c.beginPath(); c.arc(0, -r * .3, r * .95, 0, Math.PI); c.fill(); c.fillStyle = '#22120f'; [-.4, 0, .4].forEach(function (q) { C.circ(c, q * r, r * .12, r * .08); }); } else { c.strokeStyle = '#FFD400'; c.lineWidth = r * .55; c.lineCap = 'round'; c.beginPath(); c.arc(0, -r * .7, r * 1.05, .5, 2.6); c.stroke(); } c.fillStyle = '#2f9e44'; if (b.f === 0) { c.beginPath(); c.ellipse(r * .2, -r * 1.15, r * .4, r * .15, -.5, 0, PI2); c.fill(); } c.restore(); }
  function bomba(c, x, y, r, t) { c.fillStyle = '#17171d'; C.circ(c, x, y, r); c.fillStyle = 'rgba(255,255,255,.3)'; C.circ(c, x - r * .35, y - r * .35, r * .22); c.strokeStyle = '#c9a06a'; c.lineWidth = r * .16; c.beginPath(); c.moveTo(x + r * .4, y - r * .85); c.quadraticCurveTo(x + r * .7, y - r * 1.5, x + r * 1.1, y - r * 1.3); c.stroke(); C.estrela(c, x + r * 1.15, y - r * 1.3, r * (.42 + .16 * Math.sin(t * 30)), '#ff8a3c', t * 9); C.estrela(c, x + r * 1.15, y - r * 1.3, r * .24, '#FFD400', -t * 9); }
  function queda(K, op) {
    var bs = [], prox = .8, vez = 0;
    return {
      dica: function (j) { return op.foge ? 'foge' : 'cima'; }, bs: op.foge ? null : bs, chuva: bs,
      passo: function (dt, t) {
        var H = K.H, f = (t - K.t0) / K.dur, i, b, q, j, n, P;
        if (t > K.t0 + prox) { prox += op.ritmo(f) / Math.max(1, K.jogs.length * .6); j = K.jogs[vez++ % K.jogs.length]; var o = K.pos(j), mau = Math.random() < op.mau; bs.push({ x: M.lim(o.x + (Math.random() - .5) * o.s * op.larg, H * .06, K.W - H * .06), y: -H * .08, v: H * (.26 + .2 * f), r: H * .042, a: Math.random() * 6, f: int(0, 2), mau: mau, tipo: mau ? 'pedra' : 'bola' }); }
        if (op.seg) op.seg(dt, t);
        for (i = bs.length - 1; i >= 0; i--) { b = bs[i]; b.y += b.v * dt; b.a += dt * 3; if (b.y > H * 1.1) { bs.splice(i, 1); continue; }
          for (q = 0; q < K.jogs.length; q++) { j = K.jogs[q]; P = j.P; if (!P || !K.visto(j)) continue; var toca = false; for (n = 0; n < op.pts.length; n++) if (Math.hypot(P[op.pts[n]][0] - b.x, P[op.pts[n]][1] - b.y) < b.r + j.s * op.raio) toca = true; if (toca) { op.bate(j, b); bs.splice(i, 1); break; } } }
      },
      frente: function (c) { bs.forEach(function (b) { op.pinta(c, b); }); }
    };
  }
  J.fruta = { nome: 'Apanha a fruta', desc: 'Apanhem fruta com as mãos. Cuidado com as bombas!', regra: 'Fruta vale 10. Bomba tira 20!', cena: 'praia', dur: 60, musica: true, cria: function (K) { return queda(K, { mau: .24, larg: 3.8, ritmo: function (f) { return 1.1 - .55 * f; }, pts: [7, 8], raio: .2, bate: function (j, b) { if (b.mau) K.perde(j, 20, 'BUM! −20'); else K.ganha(j, 10, '+10'); }, pinta: function (c, b) { if (b.mau) bomba(c, b.x, b.y, b.r * .9, K.t); else fruta(c, b); } }); } };
  J.chuva = {
    nome: 'Chuva de pedras', desc: 'Desviem-se! Cada segundo sem levar vale pontos.', regra: 'Desviem o corpo. Pedra na cabeça tira 6!', cena: 'pedreira', dur: 45, musica: true,
    cria: function (K) { var ac = 0; return queda(K, { foge: true, mau: 1, larg: 3.4, ritmo: function (f) { return 1.7 - .8 * f; }, pts: [0, 3, 4], raio: .2, seg: function (dt) { ac += dt; if (ac >= 1) { ac -= 1; K.jogs.forEach(function (j) { if (K.visto(j)) j.pontos += 3; }); } }, bate: function (j) { K.perde(j, 6, 'Ai! −6'); }, pinta: function (c, b) { C.pedra(c, b.x, b.y, b.r * 1.15, b.a); } }); }
  };
  J.mosquitos = {
    nome: 'Mata o mosquito', desc: 'Deem palmadas rápidas nos mosquitos à vossa volta.', regra: 'Batam depressa com a mão no mosquito!', cena: 'rua', dur: 45,
    cria: function (K) {
      var ms = []; function novo(j) { return { j: j, a: Math.random() * 6, f: Math.random() * 6, d: .9 + Math.random() * .5, morto: 0, v: 1 + Math.random() * .8 }; } K.jogs.forEach(function (j) { ms.push(novo(j), novo(j)); });
      return {
        dica: function () { return 'palmas'; },
        passo: function (dt, t) { ms.forEach(function (m, i) { var o = K.pos(m.j), P = m.j.P, n, q; if (m.morto) { if (t - m.morto > .9) ms[i] = novo(m.j); return; } m.a += dt * m.v; m.x = o.x + Math.cos(m.a) * o.s * m.d + Math.sin(t * 9 + m.f) * o.s * .08; m.y = o.y - o.s * 2 + Math.sin(m.a * 1.7 + m.f) * o.s * .95 + Math.cos(t * 11 + m.f) * o.s * .06; if (!P || !K.visto(m.j)) return; for (n = 7; n < 9; n++) { q = m['p' + n]; var v = q ? Math.hypot(P[n][0] - q[0], P[n][1] - q[1]) / o.s / Math.max(.01, dt) : 0; m['p' + n] = P[n]; if (v > 1 && Math.hypot(P[n][0] - m.x, P[n][1] - m.y) < o.s * .36) { m.morto = t; K.ganha(m.j, 10, 'Zás! +10'); return; } } }); },
        frente: function (c) { ms.forEach(function (m) { if (!m.x) return; var s = K.pos(m.j).s * .15; c.save(); c.translate(m.x, m.y); if (m.morto) { C.estrela(c, 0, 0, s * 2, '#FFD400', 0); } else { c.fillStyle = 'rgba(255,255,255,.75)'; var b = Math.sin(K.t * 60) * .5; c.beginPath(); c.ellipse(-s * .6, -s * .6, s * .9, s * .35, .6 + b, 0, PI2); c.ellipse(s * .6, -s * .6, s * .9, s * .35, -.6 - b, 0, PI2); c.fill(); c.fillStyle = '#17171d'; c.beginPath(); c.ellipse(0, 0, s * .5, s * .75, 0, 0, PI2); c.fill(); c.fillStyle = '#ff4f4f'; C.circ(c, -s * .2, -s * .5, s * .17); C.circ(c, s * .2, -s * .5, s * .17); c.strokeStyle = '#17171d'; c.lineWidth = s * .12; c.beginPath(); c.moveTo(0, s * .6); c.lineTo(0, s * 1.4); c.stroke(); } c.restore(); }); }
      };
    }
  };
  J.baliza = {
    nome: 'Guarda-redes', desc: 'A bola vem para a baliza. Defendam com as mãos ou os pés!', regra: 'Levem a mão ou o pé ao sítio do alvo!', cena: 'ceu', dur: 60, zoom: .115,
    cria: function (K) {
      var b = null, prox = K.t0 + 1, SIT = [[-.75, -3.6], [.75, -3.6], [-1.15, -2.8], [1.15, -2.8], [0, -3.8], [-1, -2.1], [1, -2.1]];
      return {
        dica: function () { return b ? (b.s[0] < -.2 ? 'esq' : b.s[0] > .2 ? 'dir' : 'cima') : 'parado'; },
        passo: function (dt, t) {
          if (!b) { if (t > prox && t < K.t0 + K.dur - 2) b = { t0: t, d: 2.1 - .9 * (t - K.t0) / K.dur, s: tira(SIT), ok: {} }; return; }
          var q = (t - b.t0) / b.d; if (q > .82 && q < 1.18 + K.lat / b.d) K.jogs.forEach(function (j) { var o = K.pos(j), P = j.P, n; if (P) for (n = 0; n < 5; n++) { var i = [7, 8, 13, 14, 0][n]; if (Math.hypot(P[i][0] - o.x - b.s[0] * o.s, P[i][1] - o.y - (b.s[1] + .2) * o.s) < o.s * .55) b.ok[j.n] = 1; } });
          if (q > 1.2 + K.lat / b.d) { K.jogs.forEach(function (j) { if (b.ok[j.n]) K.ganha(j, 10, 'Defesa! +10'); else K.perde(j, 0, 'Golo!'); }); b = null; prox = t + .6; }
        },
        tras: function (c) { K.jogs.forEach(function (j) { var o = K.pos(j), s = o.s, x, i; c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = s * .02; for (i = -6; i <= 6; i++) { x = o.x + i * s * .25; c.beginPath(); c.moveTo(x, o.y - s * 4.1); c.lineTo(x, o.y); c.stroke(); } for (i = 0; i < 16; i++) { c.beginPath(); c.moveTo(o.x - s * 1.5, o.y - i * s * .27); c.lineTo(o.x + s * 1.5, o.y - i * s * .27); c.stroke(); } c.strokeStyle = '#fff'; c.lineWidth = s * .1; c.beginPath(); c.moveTo(o.x - s * 1.5, o.y); c.lineTo(o.x - s * 1.5, o.y - s * 4.1); c.lineTo(o.x + s * 1.5, o.y - s * 4.1); c.lineTo(o.x + s * 1.5, o.y); c.stroke(); }); },
        frente: function (c) { if (!b) return; var q = M.lim((K.t - b.t0) / b.d, 0, 1.2), e = q * q; K.jogs.forEach(function (j) { var o = K.pos(j), tx = o.x + b.s[0] * o.s, ty = o.y + (b.s[1] + .2) * o.s; c.strokeStyle = '#FFD400'; c.lineWidth = o.s * .06; c.beginPath(); c.arc(tx, ty, o.s * (.3 + .3 * Math.max(0, 1 - q)), 0, PI2); c.stroke(); C.bola(c, K.W / 2 + (tx - K.W / 2) * e, K.H * .95 + (ty - K.H * .95) * e, o.s * (.62 - .34 * e), '#17171d', K.t * 8); }); }
      };
    }
  };

  /* ===== CONTAS: responde-se com os braços ===== */
  var COR3 = ['#ff4f93', '#3db7ff', '#53d06a'], BR = ['Braço esquerdo', 'Braço direito', 'Os dois braços'];
  function opcoes(c, n) { var l = [c], v, g = 0; while (l.length < (n || 3)) { v = c + tira([-10, -3, -2, -1, 1, 2, 3, 10]); if (v >= 0 && l.indexOf(v) < 0 || g++ > 60) l.push(v); } baralha(l); return { ops: l.map(String), c: l.indexOf(c) }; }
  function perg(q, fala, o) { return { q: q, fala: fala, ops: o.ops, c: o.c }; }
  var GERA = {
    contas: function (n) { var m = [0, 10, 40, 90][n], a = int(1, m), b = int(1, m), z; if (Math.random() < .5) return perg(a + ' + ' + b + ' = ?', 'Quanto é ' + a + ' mais ' + b + '?', opcoes(a + b)); if (a < b) { z = a; a = b; b = z; } return perg(a + ' − ' + b + ' = ?', 'Quanto é ' + a + ' menos ' + b + '?', opcoes(a - b)); },
    tabuada: function (n) { var a = int(2, [0, 5, 9, 12][n]), b = int(1, [0, 5, 10, 12][n]), c = a * b, l = [c], v; while (l.length < 3) { v = c + tira([a, -a, b, -b, 1, -1, 2]); if (v >= 0 && l.indexOf(v) < 0) l.push(v); } baralha(l); return perg(a + ' × ' + b + ' = ?', 'Quanto é ' + a + ' vezes ' + b + '?', { ops: l.map(String), c: l.indexOf(c) }); },
    maior: function (n) { function e() { var a = int(1, [0, 9, 20, 50][n]), b = int(1, [0, 9, 20, 50][n]); return n === 1 ? [a * b % 97 + a, String(a * b % 97 + a)] : [a + b, a + ' + ' + b]; } var x = e(), y = e(); while (x[0] === y[0]) y = e(); return perg('Qual é o maior?', 'Qual é o maior?', { ops: [x[1], y[1]], c: x[0] > y[0] ? 0 : 1 }); },
    verdade: function (n) { var g = GERA[Math.random() < .5 ? 'contas' : 'tabuada'](n), v = Math.random() < .5, r = v ? g.ops[g.c] : g.ops[(g.c + 1) % 3]; return perg(g.q.replace('?', r), g.fala.replace('Quanto é ', '').replace('?', '') + ' é igual a ' + r + '. Verdade ou mentira?', { ops: ['Verdade', 'Mentira'], c: v ? 0 : 1 }); },
    sequencia: function (n) { var a = int(1, 10), d = int(1, [0, 3, 6, 12][n]), m = n > 1 && Math.random() < .35, l = [], i, v = m ? int(1, 4) : a; for (i = 0; i < 5; i++) { l.push(v); v = m ? v * 2 : v + d; } return perg(l.slice(0, 4).join(', ') + ', ?', l.slice(0, 4).join(', ') + '. Qual vem a seguir?', opcoes(l[4])); }
  };
  function falaOps(p) { return p.ops.length === 2 ? (p.ops[0] === 'Verdade' ? 'Esquerda, verdade. Direita, mentira.' : 'Esquerda, ' + p.ops[0].replace('+', 'mais') + '. Direita, ' + p.ops[1].replace('+', 'mais') + '.') : 'Esquerda, ' + p.ops[0] + '. Direita, ' + p.ops[1] + '. Os dois braços, ' + p.ops[2] + '.'; }
  /* a escolha só conta depois de manter o braço no sítio um bocadinho */
  function escolhe(j, p, t) { var c = j.corpo, e = c.braco(0), d = c.braco(1), o = e && d ? (p.ops.length > 2 ? 2 : -1) : e ? 0 : d ? 1 : -1; if (o !== j.op) { j.op = o; j.tOp = t; } return o >= 0 && t - j.tOp > .8; }
  function quadroQ(K, c, p, resta, mostra, nota) {
    var W = K.W, H = K.H, n = p.ops.length, xs = [W * .19, W * .81, W * .5], i; K.etq(p.q, W / 2, H * .225, H * .08, '#1a0a10', '#fff');
    c.fillStyle = 'rgba(18,6,12,.6)'; c.fillRect(W * .3, H * .295, W * .4, H * .014); c.fillStyle = '#FFD400'; c.fillRect(W * .3, H * .295, W * .4 * M.lim(resta, 0, 1), H * .014);
    for (i = 0; i < n; i++) { c.globalAlpha = mostra && i !== p.c ? .3 : 1; K.etq(p.ops[i], xs[i], H * .375, H * .07, '#000', COR3[i]); K.etq(BR[i], xs[i], H * .455, H * .026, '#fff', 'rgba(18,6,12,.86)'); if (mostra && i === p.c) C.estrela(c, xs[i], H * .3, H * .035, '#FFD400', K.t * 3); c.globalAlpha = 1; }
    if (nota) K.etq(nota, W / 2, H * .335, H * .028, '#fff', 'rgba(18,6,12,.86)');
  }
  function marca(K, c, j, p, certo) { if (!j.P || j.op == null || (j.op < 0 && j.resp == null)) return; var o = j.resp != null ? j.resp : j.op, y = j.P[0][1] - j.s * 1.35; c.globalAlpha = j.resp != null ? 1 : .6; K.etq((certo ? (o === p.c ? 'Certo: ' : 'Errado: ') : '') + p.ops[o], j.sx, y, H1(K) * .034, '#000', COR3[o]); c.globalAlpha = 1; }
  function H1(K) { return K.H; }
  function quiz(tipo) {
    return function (K) {
      var p = null, t0 = 0, fim = 0, mostra = 0, prox = K.t0 + .8, tempo = 11, ant = '';
      return {
        get p() { return p; },
        dica: function (j) { return p && !mostra && K.t - t0 > 1.5 + j.n * .5 ? ['esq', 'dir', 'cima'][j.n === 3 && t0 % 1 > .4 ? (p.c + 1) % 2 : p.c] : 'parado'; },
        pose: function (j, t) { if (!p || mostra || j.resp != null) return; if (t - t0 < 1) { j.op = -1; j.tOp = t; return; } if (escolhe(j, p, t)) { j.resp = j.op; j.tResp = t; S.conta(); } },
        passo: function (dt, t) {
          if (!p) { if (t > prox && t < K.t0 + K.dur - 6) { do p = GERA[tipo](K.nivel); while (p.q + p.ops.join() === ant); ant = p.q + p.ops.join(); t0 = t; fim = t + tempo; mostra = 0; K.jogs.forEach(function (j) { j.resp = null; j.op = -1; j.tOp = t; }); K.fala(p.fala + ' ' + falaOps(p)); } return; }
          if (!mostra && (t > fim || K.jogs.every(function (j) { return j.resp != null || !K.visto(j); }))) { mostra = t; var ce = []; K.jogs.forEach(function (j) { if (j.resp === p.c) { ce.push(j.nome); var b = Math.round(10 * M.lim(1 - (j.tResp - t0) / tempo, 0, 1)); K.ganha(j, 10 + b, '+' + (10 + b)); } else K.perde(j, 0, j.resp == null ? 'Sem resposta' : 'Errado!'); }); K.fala('Resposta certa: ' + p.ops[p.c].replace('+', 'mais') + '.' + (ce.length === 1 ? ' Boa, ' + ce[0] + '!' : ce.length ? ' Boa!' : ' Ninguém acertou!')); }
          if (mostra && t > mostra + 3) { p = null; prox = t + .3; }
        },
        frente: function (c) { if (!p) return; quadroQ(K, c, p, mostra ? 0 : 1 - (K.t - t0) / tempo, mostra); K.jogs.forEach(function (j) { marca(K, c, j, p, mostra); }); }
      };
    };
  }
  function mat(nome, desc, tipo, cena) { return { nome: nome, desc: desc, regra: 'Respondam com os braços: esquerdo, direito ou os dois!', cena: cena, dur: 90, zoom: .092, conta: true, cria: quiz(tipo) }; }
  J.contas = mat('Contas rápidas', 'Somar e subtrair. Quem responde depressa ganha mais.', 'contas', 'palco');
  J.tabuada = mat('Tabuada', 'Vezes para aqui, vezes para ali. Quem sabe, sabe!', 'tabuada', 'espaco');
  J.maior = mat('Qual é o maior?', 'Apontem para o lado do número maior.', 'maior', 'praia');
  J.verdade = mat('Verdade ou mentira', 'A conta está certa? Esquerda: verdade. Direita: mentira.', 'verdade', 'rua');
  J.sequencia = mat('O que vem a seguir?', 'Descubram o número que falta na fila.', 'sequencia', 'espaco');
  J.bomba = {
    grupo: true, nome: 'Passa a bomba', desc: 'Só passa a bomba quem acertar na conta. Não a deixem rebentar!', regra: 'Quem tem a bomba responde com os braços. Acertou, passa!', cena: 'pedreira', dur: 90, zoom: .092, conta: true,
    cria: function (K) {
      var q = int(0, K.jogs.length - 1), p = null, t0 = 0, bum = 0, voo = null, pausa = K.t0 + 1, fogo = 0, nota = '', ti = 0;
      function rastilho(t) { bum = t + 20 + Math.random() * 16; }
      function nova(t) { p = GERA[Math.random() < .35 ? 'tabuada' : 'contas'](K.nivel); t0 = t; var j = K.jogs[q]; j.resp = null; j.op = -1; j.tOp = t; nota = j.nome + ' tem a bomba!'; K.fala(j.nome + '! ' + p.fala + ' ' + falaOps(p)); }
      return {
        get p() { return p; }, get q() { return q; }, get bum() { return bum; },
        dica: function (j) { return p && K.jogs[q] === j && K.t - t0 > 2.2 ? ['esq', 'dir', 'cima'][p.c] : 'parado'; },
        pose: function (j, t) {
          if (!p || K.jogs[q] !== j || j.resp != null) return; if (t - t0 < .8) { j.op = -1; j.tOp = t; return; } if (!escolhe(j, p, t)) return; j.resp = j.op;
          if (j.resp === p.c) { K.ganha(j, 10, 'Certo! +10'); var de = j; do q = (q + 1) % K.jogs.length; while (K.jogs.length > 1 && K.jogs[q] === de); voo = { de: de, t: t }; } else { K.perde(j, 5, 'Errado! −5'); }
          p = null; pausa = t + (voo ? .9 : 1.1); nota = '';
        },
        passo: function (dt, t) {
          if (!bum) rastilho(t); if (voo && t > voo.t + .7) voo = null;
          if (t > ti) { ti = t + Math.max(.18, Math.min(1, (bum - t) / 14)); if (t < bum) S.tique(); }
          if (t > bum && !fogo) { fogo = t; p = null; voo = null; S.bum(); var v = K.jogs[q]; v.seg = 0; K.perde(v, 20, 'BUUUM! −20'); K.jogs.forEach(function (j) { if (j !== v) K.ganha(j, 15, 'Salvo! +15'); }); K.fala('Bum! Rebentou nas mãos de ' + v.nome + '!'); pausa = t + 3.4; }
          if (fogo && t > fogo + 3) { fogo = 0; rastilho(t); q = (q + 1) % K.jogs.length; }
          if (p && t > t0 + 14) { p = null; pausa = t + .5; }
          if (!p && t > pausa && !fogo && t < K.t0 + K.dur - 5) nova(t);
        },
        frente: function (c) {
          var j = K.jogs[q], o = K.pos(j), s = o.s, x = o.x, y = o.y - s * 3.75, f; if (p) { quadroQ(K, c, p, 1 - (K.t - t0) / 14, false); marca(K, c, j, p, false); }
          if (fogo) { f = K.t - fogo; if (f < 1.2) { C.estrela(c, x, o.y - s * 1.5, s * (1 + f * 3), 'rgba(255,138,60,' + (1 - f / 1.2) + ')', f * 3); C.estrela(c, x, o.y - s * 1.5, s * (.6 + f * 2), 'rgba(255,212,0,' + (1 - f / 1.2) + ')', -f * 3); } c.fillStyle = 'rgba(30,25,35,.55)'; for (var i = 0; i < 5; i++) C.circ(c, x + Math.sin(i * 2.4 + f) * s * .6, o.y - s * (1.4 + f * .5 + i * .2), s * (.35 + f * .08)); return; }
          y = j.P ? j.P[9][1] - s * .15 : y; if (voo) { var a = K.pos(voo.de), e = M.lim((K.t - voo.t) / .7, 0, 1); x = a.x + (x - a.x) * e; y -= Math.sin(e * Math.PI) * s * 2.4; } bomba(c, x, y, s * (.36 + .04 * Math.sin(K.t * 8)), K.t); if (nota) { c.strokeStyle = '#FFD400'; c.lineWidth = s * .07; c.beginPath(); c.ellipse(o.x, o.y + s * .1, s * 1.15, s * .32, 0, 0, PI2); c.stroke(); }
        }
      };
    }
  };

  /* ===== FORÇA E CORRIDA ===== */
  function contador(prop, n, tx, dica) { return function (K) { K.jogs.forEach(function (j) { j.c0 = j.corpo[prop]; }); return { dica: function () { return dica; }, pose: function (j) { var d = j.corpo[prop] - j.c0; if (d > 0) { j.c0 = j.corpo[prop]; j.pontos += d * n; j.feliz = 1; if (tx) K.salta(j, String(j.pontos / n), '#8ff29b'); } else if (d < 0) j.c0 = j.corpo[prop]; }, passo: function () { } }; }; }
  J.corrida = {
    nome: 'Corrida', desc: 'Corram no lugar. O primeiro a chegar à meta ganha bónus.', regra: 'Corram no lugar, com os joelhos bem altos!', cena: 'praia', dur: 40, musica: true, zoom: .1,
    cria: function (K) { var g = contador('passos', 1, '', 'corre')(K), META = 100, ch = 0; g.passo = function () { K.jogs.forEach(function (j) { if (j.pontos >= META && !j.meta) { j.meta = ++ch; K.ganha(j, [0, 30, 20, 10][ch] || 5, ch + '.º a chegar!'); if (ch === 1) K.fala(j.nome + ' chegou à meta!'); } }); }; g.frente = function (c) { var H = K.H, W = K.W, h = H * .045; K.jogs.forEach(function (j, i) { var y = H * .17 + i * h, f = Math.min(1, j.pontos / META); c.fillStyle = 'rgba(18,6,12,.72)'; c.fillRect(W * .1, y, W * .8, h * .86); c.fillStyle = j.cor; c.fillRect(W * .1, y, W * .8 * f, h * .86); C.circ(c, W * .1 + W * .8 * f, y + h * .43, h * .55); }); for (var i = 0; i < K.jogs.length * 4; i++) { c.fillStyle = i % 2 ? '#fff' : '#17171d'; c.fillRect(W * .9, H * .17 + i * h / 4, h * .25, h / 4); c.fillStyle = i % 2 ? '#17171d' : '#fff'; c.fillRect(W * .9 + h * .25, H * .17 + i * h / 4, h * .25, h / 4); } }; return g; }
  };
  J.saltos = { nome: 'Salta, salta', desc: 'Quem dá mais saltos em 30 segundos?', regra: 'Saltem o mais que puderem!', cena: 'ceu', dur: 30, musica: true, corpo: true, cria: contador('saltos', 5, 'n', 'salta') };
  J.agacha = { nome: 'Rei dos agachamentos', desc: 'Quem faz mais agachamentos em 30 segundos?', regra: 'Agachem bem e subam. Só conta bem feito!', cena: 'pedreira', dur: 30, musica: true, cria: contador('baixos', 5, 'n', 'agacha') };
  J.pecoxinho = {
    nome: 'Pé-coxinho', desc: 'Fiquem num só pé. Quem põe o outro no chão perde pontos.', regra: 'Levantem um pé e aguentem!', cena: 'espaco', dur: 40, corpo: true,
    cria: function (K) { return { dica: function (j) { return j.n === 3 && K.t % 6 < 2 ? 'parado' : 'perna'; }, pose: function (j, t) { var u = j.corpo.umPe(), d = M.lim(t - (j.tA || t), 0, .3); j.tA = t; if (u) { j.ac = (j.ac || 0) + d * 5; j.caiu = 0; if (j.ac >= 1) { j.pontos += Math.floor(j.ac); j.ac %= 1; } j.pe = true; } else { j.caiu = (j.caiu || 0) + d; if (j.pe && j.caiu > .35 && t > K.t0 + 3) { j.pe = false; K.perde(j, 10, 'Pé no chão! −10'); } } }, passo: function () { } }; }
  };
  J.corda = {
    nome: 'Saltar à corda', desc: 'Saltem quando a corda passa nos pés. Vai acelerando!', regra: 'Saltem quando a corda bater no chão!', cena: 'rua', dur: 50, corpo: true,
    cria: function (K) {
      var f = 0, ok = {}, jul = false, n = 0; // f: voltas da corda; no meio da volta passa pelo chão
      function per() { return Math.max(1.15, 2.1 - .95 * (K.t - K.t0) / K.dur); }
      return {
        dica: function () { return f % 1 > .4 && f % 1 < .5 ? 'salta' : 'parado'; },
        passo: function (dt, t) { if (t < K.t0 + 1) return; f += dt / per(); var q = f % 1; if (Math.abs(q - .53 - K.lat / per()) * per() < .3) K.jogs.forEach(function (j) { if (j.corpo.noAr || t - j.tSalto < .25) ok[j.n] = 1; }); if (q > .53 + (.3 + K.lat) / per() && !jul) { jul = true; n++; S.conta(); K.jogs.forEach(function (j) { if (ok[j.n]) { j.seg++; K.ganha(j, 10, j.seg > 2 ? j.seg + ' seguidas!' : '+10'); } else { j.seg = 0; K.perde(j, 0, 'Tropeçou!'); } }); ok = {}; } if (q < .2) jul = false; },
        tras: function (c) { corda(c, false); }, frente: function (c) { corda(c, true); }
      };
      function corda(c, fr) { var q = f % 1, a = q * PI2, W = K.W, H = K.H, y = H * .52 - Math.cos(a) * H * .39, frente = q > .5; if (frente !== fr) return; c.strokeStyle = '#fff3dc'; c.lineWidth = H * .012; c.lineCap = 'round'; c.beginPath(); c.moveTo(W * .015, H * .55); c.bezierCurveTo(W * .1, y + (y - H * .52) * .32, W * .9, y + (y - H * .52) * .32, W * .985, H * .55); c.stroke(); c.fillStyle = '#ff4f93'; C.circ(c, W * .015, H * .55, H * .02); C.circ(c, W * .985, H * .55, H * .02); }
    }
  };
  J.puxa = {
    grupo: true, nome: 'Puxa a corda', desc: 'Duas equipas. Mexam os braços com toda a força!', regra: 'Equipa rosa contra equipa azul. Puxem com os braços!', cena: 'pedreira', dur: 30, musica: true,
    cria: function (K) {
      var x = 0, m = Math.ceil(K.jogs.length / 2); K.jogs.forEach(function (j, i) { j.eq = i < m ? 0 : 1; }); var acabou = false;
      return {
        dica: function () { return 'danca'; }, get x() { return x; },
        passo: function (dt, t) { var s = [0, 0], n = [0, 0]; K.jogs.forEach(function (j) { n[j.eq]++; if (K.visto(j)) { var v = M.lim(j.corpo.vel, 0, 5); s[j.eq] += v; j.tot = (j.tot || 0) + v * dt * 3; j.pontos = Math.round(j.tot); } }); if (n[1]) x = M.lim(x + (s[1] / n[1] - s[0] / n[0]) * dt * .09, -1, 1); if (!acabou && (t > K.t0 + K.dur - .15 || Math.abs(x) >= 1)) { acabou = true; var g = x > 0 ? 1 : 0; if (n[1] && Math.abs(x) > .01) { K.jogs.forEach(function (j) { if (j.eq === g) { j.tot += 100; j.pontos = Math.round(j.tot); K.salta(j, 'Equipa vencedora! +100', '#FFD400'); } }); } K.dur = Math.min(K.dur, t - K.t0 + 1.2); } },
        tras: function (c) { var W = K.W, y = K.H * .24, w = W * .36; c.strokeStyle = '#c9a06a'; c.lineWidth = K.H * .02; c.beginPath(); c.moveTo(W / 2 - w, y); c.lineTo(W / 2 + w, y); c.stroke(); K.etq('ROSA', W / 2 - w, y, K.H * .035, '#000', '#ff4f93'); K.etq('AZUL', W / 2 + w, y, K.H * .035, '#000', '#3db7ff'); c.fillStyle = '#fff'; c.fillRect(W / 2 - 2, y - K.H * .04, 4, K.H * .08); C.estrela(c, W / 2 + x * w * .8, y, K.H * .045, '#d3202f', 0); K.jogs.forEach(function (j) { var o = K.pos(j); c.fillStyle = j.eq ? 'rgba(61,183,255,.55)' : 'rgba(255,79,147,.55)'; c.beginPath(); c.ellipse(o.x, o.y + o.s * .1, o.s, o.s * .28, 0, 0, PI2); c.fill(); }); }
      };
    }
  };

  G.Jogos.cats = [
    { k: 'danca', t: 'Dança', js: ['danca', 'solo', 'espelho', 'estatua'] },
    { k: 'reflexos', t: 'Reflexos', js: ['pedras', 'buraco', 'anoes', 'semaforo', 'chefe'] },
    { k: 'ceu', t: 'Bolas e alvos', js: ['bolas', 'fruta', 'chuva', 'mosquitos', 'baliza'] },
    { k: 'contas', t: 'Matemática', js: ['bomba', 'contas', 'tabuada', 'maior', 'verdade', 'sequencia'] },
    { k: 'forca', t: 'Força e corrida', js: ['corrida', 'saltos', 'agacha', 'pecoxinho', 'corda', 'puxa'] }
  ];
  G.Jogos.lista = []; G.Jogos.cats.forEach(function (x) { G.Jogos.lista = G.Jogos.lista.concat(x.js); });
  G.Jogos.catDe = function (j) { for (var i = 0; i < 5; i++) if (G.Jogos.cats[i].js.indexOf(j) >= 0) return i; return 0; };
  G.Jogos.GERA = GERA; G.Jogos.corpoPose = corpoPose;
})(this);
