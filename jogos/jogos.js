/* FF JOGOS · a carteira de jogos. Cada jogo: cria(K) devolve {passo(dt,t), pose(j,t), tras(c), frente(c), antes/depois do boneco}
   K dá: K.jogs, K.dur, K.W, K.H, K.pos(j) (sítio no ecrã), K.ganha(j,n,txt), K.perde(j,n,txt), K.diz(txt,voz), K.t0 */
(function (G) {
  'use strict';
  var C = G.Cen, M = G.Motor, S = G.Som, U = 'rgba(0,0,0,.3)';
  function sorteia(a) { return a[Math.floor(Math.random() * a.length)]; }
  var J = {};

  J.danca = {
    nome: 'Concurso de dança', desc: 'Todos dançam. Ganha quem tiver mais energia, ritmo e passos diferentes.', regra: 'Dancem ao ritmo da música e variem os passos!', cena: 'palco', musica: true, tempo: true,
    cria: function (K) {
      K.jogs.forEach(function (j) { j.pt = new M.Pontuacao(K.dur); }); var ult = -9;
      return {
        pose: function (j, t) { var g = j.pt.passo(j.corpo, t, S.batida(), true); j.pontos = Math.round(j.pt.total); j.feliz = j.pt.ult; if (g && j.pt.ult > .72) K.salta(j, sorteia(['Que show!', 'Grande toque!', 'Está a bater!', 'Fogo no pé!']), '#FFD400'); },
        passo: function (dt, t) { if (t - ult > 1) { ult = t; K.jogs.forEach(function (j) { if (!K.visto(j)) j.pt.passo(j.corpo, t, 0, false); }); } }
      };
    }
  };

  J.bolas = {
    nome: 'Bolas do céu', desc: 'Batam nas bolas com as mãos, a cabeça ou os pés. Fujam das pedras.', regra: 'Batam nas bolas! Estrela vale 30. Pedra tira 15.', cena: 'ceu', dur: 60, musica: true,
    cria: function (K) {
      var bs = [], prox = 1, vez = 0, cs = ['#ff4f93', '#FFD400', '#3db7ff', '#53d06a', '#ff8a3c', '#b06cff'];
      return {
        bs: bs,
        passo: function (dt, t) {
          var H = K.H, f = (t - K.t0) / K.dur, i, b, q, j, P, pts = [7, 8, 0, 13, 14];
          if (t > K.t0 + prox) {
            prox += (1.15 - .6 * f) / Math.max(1, K.jogs.length * .6); j = K.jogs[vez++ % K.jogs.length]; var o = K.pos(j), r = Math.random();
            bs.push({ x: M.lim(o.x + (Math.random() - .5) * o.s * 4.2, H * .06, K.W - H * .06), y: -H * .08, v: H * (.22 + .2 * f + Math.random() * .08), r: H * (r < .12 ? .045 : .05), tipo: r < .12 ? 'estrela' : r < .3 ? 'pedra' : 'bola', cor: sorteia(cs), a: Math.random() * 6, vx: 0 });
          }
          for (i = bs.length - 1; i >= 0; i--) {
            b = bs[i]; b.y += b.v * dt; b.x += b.vx * dt; b.a += dt * 2; if (b.fora) b.v += H * 1.6 * dt;
            if (b.y > H * 1.1 || (b.fora && t - b.fora > 1.2)) { bs.splice(i, 1); continue; }
            if (b.fora) continue;
            for (q = 0; q < K.jogs.length && !b.fora; q++) {
              j = K.jogs[q]; P = j.P; if (!P || !K.visto(j)) continue;
              for (var n = 0; n < 5; n++) {
                var raio = b.r + j.s * (n === 2 ? .3 : .16); if (Math.hypot(P[pts[n]][0] - b.x, P[pts[n]][1] - b.y) > raio) continue;
                b.fora = t; b.v = -H * .75; b.vx = (Math.random() - .5) * H * .8;
                if (b.tipo === 'pedra') K.perde(j, 15, '−15'); else K.ganha(j, b.tipo === 'estrela' ? 30 : 10, b.tipo === 'estrela' ? '+30' : '+10'); break;
              }
            }
          }
        },
        frente: function (c) { bs.forEach(function (b) { if (b.tipo === 'pedra') C.pedra(c, b.x, b.y, b.r * 1.1, b.a); else if (b.tipo === 'estrela') { C.estrela(c, b.x, b.y, b.r * 1.45, '#fff', b.a); C.estrela(c, b.x, b.y, b.r * 1.15, '#FFD400', b.a); } else C.bola(c, b.x, b.y, b.r, b.cor, b.a); }); }
      };
    }
  };

  J.pedras = {
    nome: 'Salta a pedra', desc: 'As pedras vêm a rolar: saltem. Vem um tronco: baixem-se.', regra: 'Pedra: saltem! Tronco: baixem-se!', cena: 'pedreira', dur: 60, musica: true, corpo: true,
    cria: function (K) {
      var o = null, prox = K.t0 + 1;
      function novo(t) { var f = (t - K.t0) / K.dur; o = { t0: t, chega: t + 2.5 - 1.1 * f, tipo: Math.random() < .3 ? 'tronco' : 'pedra', ok: {} }; if (o.tipo === 'tronco') K.diz('BAIXA!', 'Baixem-se depressa!'); else K.diz('', ''); }
      return {
        get o() { return o; },
        passo: function (dt, t) {
          if (!o) { if (t >= prox && t < K.t0 + K.dur - 2) novo(t); return; }
          if (Math.abs(t - o.chega - .12 - K.lat) < .38) K.jogs.forEach(function (j) { if (o.tipo === 'pedra' ? (j.corpo.noAr || Math.abs(j.tSalto - o.chega - K.lat) < .45) : j.corpo.agachado) o.ok[j.n] = 1; });
          if (t > o.chega + .5 + K.lat) {
            K.jogs.forEach(function (j) { if (o.ok[j.n]) { j.seg = (j.seg || 0) + 1; K.ganha(j, 10 + Math.min(10, (j.seg - 1) * 2), j.seg > 2 ? j.seg + ' seguidas!' : 'Boa!'); } else { j.seg = 0; K.perde(j, 0, 'Tau!'); } });
            o = null; prox = t + .35; K.diz('', '');
          }
        },
        tras: function (c) { if (o && (o.tipo === 'pedra')) des(c, true); }, frente: function (c) { if (o) { if (o.tipo === 'tronco') tronco(c); else des(c, false); } }
      };
      function p() { return M.lim((K.t - o.t0) / (o.chega - o.t0), 0, 1.5); }
      function des(c, atras) {
        var q = p(), W = K.W, H = K.H; if (atras !== q < 1) return;
        K.jogs.forEach(function (j) { var z = K.pos(j), e = q * q, y0 = H * .63, y = y0 + (z.y - y0) * e, x = W / 2 + (z.x - W / 2) * (.35 + .65 * e), r = z.s * .42 * (.12 + .88 * e); if (!o.ok[j.n] && q >= 1.02) { x += (q - 1) * H; } c.fillStyle = U; c.beginPath(); c.ellipse(x, y + r * .15, r * 1.1, r * .3, 0, 0, 7); c.fill(); C.pedra(c, x, y - r * .8, r, K.t * 6); });
      }
      function tronco(c) {
        var q = p(), e = q * q, H = K.H, W = K.W, m = 0; if (q > 1.12) return; K.jogs.forEach(function (j) { m += K.pos(j).y - K.pos(j).s * 2.55; }); m /= K.jogs.length;
        var y = H * .5 + (m - H * .5) * e, h = H * .11 * (.15 + .85 * e), w = W * (.25 + .85 * e); c.globalAlpha = q > 1 ? Math.max(0, 1 - (q - 1) * 8) : 1;
        c.fillStyle = '#6b3f22'; c.fillRect(W / 2 - w / 2, y - h / 2, w, h); c.fillStyle = '#8a5730'; c.fillRect(W / 2 - w / 2, y - h * .36, w, h * .24); c.fillStyle = '#50290f'; for (var i = 0; i < 9; i++) c.fillRect(W / 2 - w / 2 + w * (i + .4) / 9, y - h * .02, w * .05, h * .08); c.globalAlpha = 1;
      }
    }
  };

  /* jogos de voz de comando: dentro/fora e anões/gigantes */
  function comando(K, op) {
    var cmd = null, ant = null, prox = K.t0 + 1.2, fim = 0, n = 0;
    return function (t) {
      var f = (t - K.t0) / K.dur;
      if (cmd != null && t >= fim) {
        K.jogs.forEach(function (j) { if (op.certo(j, cmd)) { j.seg = (j.seg || 0) + 1; K.ganha(j, 10 + Math.min(10, (j.seg - 1) * 2), j.seg > 2 ? j.seg + ' seguidas!' : 'Boa!'); } else { j.seg = 0; K.perde(j, 0, 'Errou!'); } if (op.fecha) op.fecha(j, cmd); });
        ant = cmd; cmd = null; prox = t + .7; K.diz('', '');
      }
      if (cmd == null && t >= prox && t < K.t0 + K.dur - 1.5) {
        // às vezes repete a ordem, para apanhar os distraídos
        cmd = n > 2 && Math.random() < .35 ? ant : (ant == null ? op.ordens[0] : op.ordens[ant === op.ordens[0] ? 1 : 0]); n++;
        fim = t + 2.3 - 1 * f; K.diz(op.textos[cmd], op.vozes[cmd]);
      }
      return cmd;
    };
  }

  J.buraco = {
    nome: 'Dentro, fora', desc: 'Cada salto entra ou sai do buraco. Atenção às ordens repetidas!', regra: 'Cada salto entra ou sai do buraco. Se a ordem repetir, não saltem!', cena: 'rua', dur: 60, corpo: true,
    cria: function (K) {
      K.jogs.forEach(function (j) { j.dentro = false; j.sN = j.corpo.saltos; j.fundo = 0; });
      var cmd = comando(K, { ordens: ['dentro', 'fora'], textos: { dentro: 'DENTRO!', fora: 'FORA!' }, vozes: { dentro: 'Dentro!', fora: 'Fora!' }, certo: function (j, o) { return j.dentro === (o === 'dentro'); }, fecha: function (j, o) { j.dentro = o === 'dentro'; } });
      return {
        get cmd() { return this._c; }, _c: null,
        pose: function (j) { if (j.corpo.saltos !== j.sN) { if ((j.corpo.saltos - j.sN) % 2) j.dentro = !j.dentro; j.sN = j.corpo.saltos; S.conta(); } },
        passo: function (dt, t) { this._c = cmd(t); K.jogs.forEach(function (j) { j.fundo += ((j.dentro ? 1 : 0) - j.fundo) * Math.min(1, dt * 12); }); },
        antes: function (c, j) { var z = K.pos(j), s = z.s; c.fillStyle = '#e8b04a'; c.beginPath(); c.ellipse(z.x, z.y, s * 1.12, s * .36, 0, 0, 7); c.fill(); c.fillStyle = '#1a0a08'; c.beginPath(); c.ellipse(z.x, z.y, s, s * .29, 0, 0, 7); c.fill(); c.save(); if (j.fundo > .05) { c.beginPath(); c.rect(0, 0, K.W, z.y); c.ellipse(z.x, z.y, s, s * .29, 0, 0, Math.PI); c.clip(); c.translate(0, j.fundo * s * 1.25); } else c.translate(0, s * .5); },
        depois: function (c) { c.restore(); }
      };
    }
  };

  J.anoes = {
    nome: 'Anões e gigantes', desc: '«Anão»: agachem-se. «Gigante»: de pé e braços no ar.', regra: 'Anão: agachem-se! Gigante: de pé, com os braços no ar!', cena: 'espaco', dur: 60,
    cria: function (K) {
      K.jogs.forEach(function (j) { j.escala = 1; });
      var cmd = comando(K, { ordens: ['anao', 'gigante'], textos: { anao: 'ANÃO!', gigante: 'GIGANTE!' }, vozes: { anao: 'Anão!', gigante: 'Gigante!' }, certo: function (j, o) { return o === 'anao' ? j.corpo.agachado : (!j.corpo.agachado && j.corpo.bracosNoAr()); } });
      return { _c: null, get cmd() { return this._c; }, passo: function (dt, t) { this._c = cmd(t); K.jogs.forEach(function (j) { var a = j.corpo.agachado ? .62 : j.corpo.bracosNoAr() ? 1.3 : 1; j.escala += (a - j.escala) * Math.min(1, dt * 8); }); } };
    }
  };

  J.estatua = {
    nome: 'Estátua', desc: 'Dancem enquanto há música. Quando parar, ninguém se mexe!', regra: 'Música: dancem! Silêncio: ninguém se mexe!', cena: 'praia', dur: 60, musica: true,
    cria: function (K) {
      var quieto = false, muda = K.t0 + 6, ini = 0;
      return {
        get quieto() { return quieto; },
        pose: function (j, t) { if (!quieto) { j.acum = (j.acum || 0) + Math.min(1.6, Math.max(0, j.corpo.vel - .4)) * M.lim(t - (j.tA || t), 0, .3) * 6; if (j.acum >= 5) { j.pontos += 5; j.acum -= 5; } } else if (t > ini + .9 && !j.mexeu && j.corpo.vel > .75) { j.trem = (j.trem || 0) + 1; if (j.trem > 1) { j.mexeu = true; K.perde(j, 20, 'Mexeu!'); } } j.tA = t; },
        passo: function (dt, t) {
          if (t < muda) return;
          if (!quieto) { if (t > K.t0 + K.dur - 4) return; quieto = true; ini = t; muda = t + 4; S.pausa(true); K.diz('ESTÁTUA!', 'Estátua!'); K.jogs.forEach(function (j) { j.mexeu = false; j.trem = 0; }); }
          else { quieto = false; muda = t + 5 + Math.random() * 5; S.pausa(false); K.diz('', ''); K.jogs.forEach(function (j) { if (!j.mexeu && K.visto(j)) K.ganha(j, 40, '+40'); }); }
        }
      };
    }
  };
  G.Jogos = { lista: ['danca', 'bolas', 'pedras', 'buraco', 'anoes', 'estatua'], def: J };
})(this);
