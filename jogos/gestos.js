/* FF JOGOS · comandos com o corpo, para mandar no jogo sem tocar no telefone. Só contas, sem ecrã.
   saltos: 3 saltos seguidos · palmas: 3 palmas por cima da cabeça · cabeca: as duas mãos na cabeça, a segurar · bracos: os dois braços no ar, a segurar */
(function (G) {
  'use strict';
  var JANELA = 5;
  function d(a, b) { return Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1])); }
  function maosCabeca(co) {
    var k = co.k, T = co.tor, h, i, w; if (!k || !T) return false; h = [(k[1][0] + k[2][0]) / 2, (k[1][1] + k[2][1]) / 2];
    for (i = 7; i < 9; i++) { w = k[i]; if (w[2] < .22 || d(w, h) > .58 * T || w[1] < h[1] - .46 * T || w[1] > h[1] + .2 * T || k[i - 2][1] > k[i - 4][1] + .3 * T) return false; }
    return true;
  }
  /* 1 mãos juntas por cima da cabeça, -1 bem afastadas, 0 no meio */
  function palma(co) { var k = co.k, T = co.tor, a, b, l; if (!k || !T) return 0; a = k[7]; b = k[8]; if (a[2] < .2 || b[2] < .2) return 0; l = d(a, b) / T; return l > .85 ? -1 : l < .62 && Math.max(a[1], b[1]) < k[0][1] - .1 * T ? 1 : 0; }
  function Gestos() { this.limpa(); }
  /* preso: quem acabou de fazer o gesto tem de largar a posição antes de ela voltar a contar */
  Gestos.prototype.limpa = function (preso) { this.id = null; this.ts = null; this.pl = 0; this.s = []; this.p = []; this.seg = { cabeca: 0, bracos: 0 }; this.preso = preso ? { cabeca: 1, bracos: 1 } : {}; };
  Gestos.prototype.ver = function (id, co, t, dt) {
    var i, on, self = this; if (id !== this.id) { this.id = id; this.ts = co ? co.tSalto : null; this.pl = 0; }
    if (co) { if (co.tSalto !== this.ts) { this.ts = co.tSalto; this.s.push(t); } i = palma(co); if (i > 0 && this.pl < 0) this.p.push(t); if (i) this.pl = i; }
    [this.s, this.p].forEach(function (l) { while (l.length && (t - l[l.length - 1] > 2.2 || t - l[0] > JANELA)) l.shift(); });
    ['cabeca', 'bracos'].forEach(function (k) { on = !!co && (k === 'cabeca' ? maosCabeca(co) : co.bracosNoAr() && !maosCabeca(co)); if (!on) { if (co) self.preso[k] = 0; self.seg[k] = Math.max(0, self.seg[k] - dt * 2.5); } else if (!self.preso[k]) self.seg[k] += dt; });
  };
  Gestos.prototype.quanto = function (k) { return k === 'saltos' ? this.s.length : k === 'palmas' ? this.p.length : this.seg[k]; };
  Gestos.maosCabeca = maosCabeca; Gestos.palma = palma;
  if (typeof module !== 'undefined' && module.exports) module.exports = Gestos; else G.Gestos = Gestos;
})(this);
