/* FF JOGOS · contas do movimento: energia, ritmo, variedade, saltos e agachamentos. Sem ecrã, para se poder testar. */
(function (G) {
  'use strict';
  function lim(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dist(p, q) { return Math.sqrt((p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1])); }
  function meio(p, q) { return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; }

  /* lê a mensagem do telefone; devolve [{id, k:[[x,y,v]...15]}] em unidades de altura da câmara, já em espelho */
  function lerPoses(m) {
    var a = Number(m.a), out = [], i, j, q, k;
    if (!(a > .2 && a < 5) || !Array.isArray(m.ps)) return null;
    for (i = 0; i < m.ps.length && i < 6; i++) {
      q = m.ps[i]; if (!q || !Array.isArray(q.k) || q.k.length !== 45) continue;
      k = [];
      for (j = 0; j < 45; j += 3) {
        var x = Number(q.k[j]), y = Number(q.k[j + 1]), v = Number(q.k[j + 2]);
        if (!isFinite(x) || !isFinite(y)) { k = null; break; }
        k.push([(1 - lim(x / 5000, -1, 2)) * a, lim(y / 5000, -1, 2), lim(v || 0, 0, 9) / 9]);
      }
      if (k) out.push({ id: Number(q.i) || 0, k: k });
    }
    return { a: a, ps: out };
  }

  var PESOS = [[7, 1], [8, 1], [5, .6], [6, .6], [11, .8], [12, .8], [13, .9], [14, .9]];
  function Corpo() {
    this.k = null; this.t = 0; this.tor = 0; this.chao = null; this.anca0 = null; this.ombro0 = null;
    this.vel = 0; this.hist = []; this.alt = 0; this.agachado = false; this.noAr = false; this.saltos = 0; this.tSalto = -9; this.pes = false; this.passos = 0; this.ladoP = 0; this.baixos = 0;
  }
  Corpo.prototype.ver = function (k, t) { // t em segundos
    var ombro = meio(k[3], k[4]), anca = meio(k[9], k[10]);
    var tor = Math.max(dist(ombro, anca), dist(k[3], k[4]) * 1.05, .02), i, p;
    var dt = this.t ? lim(t - this.t, .01, .5) : 0;
    this.pes = k[13][2] > .33 && k[14][2] > .33 && Math.max(k[13][1], k[14][1]) < 1.0;
    // pernas que a câmara não vê: ficam direitas, por baixo da anca
    for (i = 0; i < 2; i++) {
      if (k[11 + i][2] < .22) k[11 + i] = [k[9 + i][0], k[9 + i][1] + tor * .95, 0];
      if (k[13 + i][2] < .22) k[13 + i] = [k[11 + i][0], k[11 + i][1] + tor * .95, 0];
    }
    var pe = Math.max(k[13][1], k[14][1]), peAlto = Math.min(k[13][1], k[14][1]);
    if (!dt || dt >= .5 || this.chao == null) {
      this.tor = tor; this.chao = pe; this.anca0 = anca[1]; this.ombro0 = ombro[1]; this.vel = 0;
    } else {
      this.tor += (tor - this.tor) * Math.min(1, dt * 1.5);
      var T = this.tor, s = 0, w = 0, a0 = meio(this.k[9], this.k[10]);
      for (i = 0; i < PESOS.length; i++) {
        p = PESOS[i][0]; if (k[p][2] < .3 || this.k[p][2] < .3) continue;
        var dx = (k[p][0] - anca[0]) - (this.k[p][0] - a0[0]), dy = (k[p][1] - anca[1]) - (this.k[p][1] - a0[1]);
        s += Math.min(9, Math.sqrt(dx * dx + dy * dy) / T / dt) * PESOS[i][1]; w += PESOS[i][1];
      }
      var va = Math.min(6, dist(anca, a0) / T / dt);
      this.vel = w ? (s + va * 1.6) / (w + 1.6) : va;
      this.hist.push([t, this.vel]); while (this.hist.length && t - this.hist[0][0] > 8) this.hist.shift();
      // salto: os dois pés e a anca sobem ao mesmo tempo
      var subPe = (this.chao - pe) / T, subAnca = (this.anca0 - anca[1]) / T;
      var ar = subPe > .13 && subAnca > .15;
      if (ar && !this.noAr && t - this.tSalto > .3) { this.saltos++; this.tSalto = t; }
      if (ar || (this.noAr && subAnca > .08 && subPe > .06)) this.noAr = true; else this.noAr = false;
      this.alt = this.noAr ? subPe : 0;
      var desce = (ombro[1] - this.ombro0) / T;
      var ag = this.agachado; this.agachado = ag ? desce > .32 : desce > .5; if (this.agachado && !ag) this.baixos++;
      // passos no lugar: um pé sobe, depois o outro
      var dp = (k[13][1] - k[14][1]) / T; if (Math.abs(dp) > .12 && (dp > 0 ? 1 : -1) !== this.ladoP) { this.ladoP = dp > 0 ? 1 : -1; this.passos++; }
      // referências lentas: acompanham quem anda para a frente ou para trás
      this.chao += (pe - this.chao) * Math.min(1, dt * (pe > this.chao ? 5 : (this.noAr ? .15 : .8)));
      if (!this.noAr && !this.agachado) {
        this.anca0 += (anca[1] - this.anca0) * Math.min(1, dt * (Math.abs(desce) > .15 ? .15 : 1.2));
        this.ombro0 += (ombro[1] - this.ombro0) * Math.min(1, dt * (Math.abs(desce) > .15 ? .15 : 1.2));
      }
    }
    this.k = k; this.t = t; this.anca = anca; this.ombro = ombro; this.peAlto = peAlto;
  };
  Corpo.prototype.bracosNoAr = function () { return !!this.k && Math.min(this.k[7][1], this.k[8][1]) < this.k[0][1] - this.tor * .1; };
  /* braço de quem joga: a esquerda da pessoa é a esquerda do ecrã, como num espelho */
  Corpo.prototype.braco = function (d) { var k = this.k, T = this.tor, w, o; if (!k) return false; w = k[7 + d]; o = k[3 + d]; return w[1] < o[1] - T * .22 || (w[1] < o[1] + T * .22 && Math.abs(w[0] - o[0]) > T * .62); };
  Corpo.prototype.umPe = function () { return !!this.k && Math.abs(this.k[13][1] - this.k[14][1]) > this.tor * .22; };
  Corpo.prototype.firme = function () { this.chao = Math.max(this.k[13][1], this.k[14][1]); this.anca0 = this.anca[1]; this.ombro0 = this.ombro[1]; };

  /* 20 amostras por segundo, igualmente espaçadas */
  function amostrar(h, t1, dur) {
    var n = Math.round(dur * 20), out = [], j = 0, i, t, a, b;
    if (h.length < 4) return null;
    for (i = 0; i < n; i++) {
      t = t1 - dur + i / 20;
      while (j < h.length - 2 && h[j + 1][0] < t) j++;
      a = h[j]; b = h[j + 1]; out.push(a[1] + (b[1] - a[1]) * lim((t - a[0]) / Math.max(.001, b[0] - a[0]), 0, 1));
    }
    return out;
  }
  function autocorr(x, lag) {
    var n = x.length - lag, i, m = 0, a = 0, b = 0, c = 0;
    if (n < 8) return 0;
    for (i = 0; i < x.length; i++) m += x[i]; m /= x.length;
    for (i = 0; i < n; i++) { a += (x[i] - m) * (x[i + lag] - m); b += (x[i] - m) * (x[i] - m); c += (x[i + lag] - m) * (x[i + lag] - m); }
    return b * c > 1e-9 ? a / Math.sqrt(b * c) : 0;
  }
  /* ritmo: o movimento repete-se à batida da música (ou, sem batida conhecida, a um passo regular)? 0..1 */
  function ritmo(h, t, batida) {
    var x = amostrar(h, t, 4), m = 0, l, k, f;
    if (!x) return 0;
    if (batida) {
      var fs = [1, 2, 4];
      for (k = 0; k < fs.length; k++) { l = batida * fs[k] * 20; if (l > 45) continue; for (f = -1; f <= 1; f++) m = Math.max(m, autocorr(x, Math.round(l) + f) * (fs[k] === 4 ? .7 : 1)); }
    } else for (l = 6; l <= 24; l++) m = Math.max(m, autocorr(x, l) * .92);
    return lim((m - .1) / .55, 0, 1);
  }

  /* desenho do corpo em código, para contar poses diferentes */
  function chavePose(k) {
    var L = [[3, 7], [4, 8], [9, 13], [10, 14]], s = '', i, a;
    for (i = 0; i < 4; i++) { a = Math.atan2(k[L[i][1]][1] - k[L[i][0]][1], k[L[i][1]][0] - k[L[i][0]][0]); s += Math.round((a + Math.PI) / (Math.PI / (i < 2 ? 4 : 8))) + ','; }
    return s;
  }

  /* junta pontos de 2 em 2 segundos; o máximo possível é 1000 */
  var JAN = 2;
  function Pontuacao(dur) { this.dur = dur; this.total = 0; this.t0 = null; this.n = 0; this.e = 0; this.r = 0; this.v = 0; this.poses = {}; this.novas = 0; this.somaV = 0; this.nV = 0; this.ult = 0; }
  Pontuacao.prototype.passo = function (corpo, t, batida, visto) {
    if (this.t0 == null) this.t0 = t;
    if (visto && corpo.k) {
      this.somaV += corpo.vel; this.nV++;
      var c = chavePose(corpo.k); if (!(c in this.poses) || t - this.poses[c] > 12) this.novas++; this.poses[c] = t;
    }
    if (t - this.t0 < JAN) return 0;
    var E = this.nV ? lim((this.somaV / this.nV - .3) / 1.4, 0, 1) : 0, porta = lim(E * 4, 0, 1);
    var R = this.nV ? ritmo(corpo.hist, t, batida) * porta : 0, V = lim(this.novas / 3, 0, 1) * porta;
    this.t0 += JAN; if (t - this.t0 > JAN) this.t0 = t;
    this.n++; this.e += E; this.r += R; this.v += V; this.somaV = this.nV = this.novas = 0;
    var g = (E * .35 + R * .45 + V * .2) * 1000 / Math.max(1, Math.floor(this.dur / JAN));
    this.total = Math.min(1000, this.total + g); this.ult = E * .35 + R * .45 + V * .2;
    return g;
  };
  Pontuacao.prototype.notas = function () { var n = Math.max(1, this.n); return { energia: Math.round(this.e / n * 100), ritmo: Math.round(this.r / n * 100), variedade: Math.round(this.v / n * 100) }; };

  /* descobre a batida da música a partir do volume dos graves */
  function Batida() { this.h = []; this.ant = 0; this.seg = 0; this.tc = 0; }
  Batida.prototype.ouvir = function (graves, t) {
    var f = Math.max(0, graves - this.ant); this.ant = graves; this.h.push([t, f]);
    while (this.h.length && t - this.h[0][0] > 8) this.h.shift();
    if (t - this.tc > 1 && t - this.h[0][0] > 6) {
      this.tc = t; var x = amostrar(this.h, t, 6), l, c, m = 0, ml = 0;
      for (l = 7; l <= 17; l++) { c = autocorr(x, l) + .4 * autocorr(x, l * 2); if (c > m) { m = c; ml = l; } }
      this.seg = m > .25 ? ml / 20 : 0;
    }
    return this.seg;
  };

  var M = { lerPoses: lerPoses, Corpo: Corpo, Pontuacao: Pontuacao, Batida: Batida, ritmo: ritmo, lim: lim, dist: dist, meio: meio };
  if (typeof module !== 'undefined' && module.exports) module.exports = M; else G.Motor = M;
})(this);
