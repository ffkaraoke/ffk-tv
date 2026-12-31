/* TV DIRECTO · voz: muda o tom e junta efeitos enquanto a pessoa fala. O mesmo código corre num AudioWorklet ou, em aparelhos antigos, num ScriptProcessor. */
(function (G) {
  'use strict';
  /* r = tom, vib = tremor, ring = voz metálica, sat = rouquidão, tel = só médios, eco, pente = ressonância */
  var VOZES = [['normal', 'Normal', {}], ['esquilo', 'Esquilo', { r: 1.8 }], ['bebe', 'Bebé', { r: 1.45 }], ['gigante', 'Gigante', { r: .68 }], ['monstro', 'Monstro', { r: .54, sat: 3, eco: .18 }], ['robo', 'Robô', { r: .95, ring: .75, hz: 62, pente: .6 }], ['extra', 'Extraterrestre', { r: 1.35, vib: .16, vhz: 6, ring: .35, hz: 220 }], ['ondas', 'Aos altos e baixos', { r: 1.1, vib: .34, vhz: 1.3 }], ['megafone', 'Megafone', { tel: 1, sat: 5 }], ['gruta', 'Gruta', { r: .92, eco: .55 }]];
  function fabrica() {
    return function Motor(sr) {
      var N = 16384, M = N - 1, b = new Float32Array(N), w = 0, f = 0, J = Math.round(sr * .055), E = new Float32Array(Math.round(sr * .3)), ei = 0, C = new Float32Array(Math.round(sr * .009)), ci = 0, t = 0, h1 = 0, h2 = 0, l1 = 0, l2 = 0, p = {}, dc = 0, pico = 0;
      function le(d) { var x = w - d - 1, i = Math.floor(x), k = x - i; return b[i & M] * (1 - k) + b[(i + 1) & M] * k; }
      this.muda = function (n) { p = n || {}; };
      this.pico = function () { var x = pico; pico = 0; return x; };
      this.corre = function (e, s) {
        var r = p.r || 1, vib = p.vib || 0, i, x, y, d, k, a;
        for (i = 0; i < s.length; i++) {
          x = e ? e[i] : 0; dc += (x - dc) * .001; x -= dc; b[w & M] = x; w++; t += 1 / sr; y = x;
          if (r !== 1 || vib) { k = r * (1 + vib * Math.sin(6.2832 * (p.vhz || 5) * t)); f += (1 - k) / J; f -= Math.floor(f); d = f * J; a = f < .5 ? f * 2 : 2 - f * 2; a = a * a * (3 - 2 * a); y = le(d + 2) * a + le((d + J / 2) % J + 2) * (1 - a); }
          if (p.pente) { C[ci] = y + C[ci] * p.pente; y = C[ci] * (1 - p.pente * .5); ci = (ci + 1) % C.length; }
          if (p.ring) y = y * (1 - p.ring) + y * Math.sin(6.2832 * p.hz * t) * p.ring * 1.6;
          if (p.tel) { h1 += (y - h1) * .06; y -= h1; h2 += (y - h2) * .06; y -= h2; l1 += (y - l1) * .32; l2 += (l1 - l2) * .32; y = l2 * 2.2; }
          if (p.sat) y = Math.tanh(y * p.sat) * .62;
          if (p.eco) { a = E[ei]; E[ei] = y + a * p.eco; y += a * .75; ei = (ei + 1) % E.length; }
          y = Math.tanh(y * 1.15); s[i] = y; if (y > pico) pico = y; else if (-y > pico) pico = -y;
        }
      };
    };
  }
  async function Voz(fluxo) {
    var A = G.AudioContext || G.webkitAudioContext, ac = new A({ latencyHint: 'interactive' }), sai = ac.createMediaStreamDestination(), src = ac.createMediaStreamSource(fluxo), no, o = { ac: ac, faixa: sai.stream.getAudioTracks()[0], fluxo: sai.stream, nivel: 0 };
    try {
      if (!ac.audioWorklet) throw 0; var cod = 'const F=(' + fabrica.toString() + ')();registerProcessor("vozff",class extends AudioWorkletProcessor{constructor(){super();this.m=new F(sampleRate);this.n=0;this.port.onmessage=e=>this.m.muda(e.data)}process(i,o){const s=o[0][0];this.m.corre(i[0]&&i[0][0],s);for(let k=1;k<o[0].length;k++)o[0][k].set(s);if(++this.n%24===0)this.port.postMessage(this.m.pico());return true}})', u = URL.createObjectURL(new Blob([cod], { type: 'text/javascript' }));
      await ac.audioWorklet.addModule(u); URL.revokeObjectURL(u); no = new G.AudioWorkletNode(ac, 'vozff', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1] }); no.port.onmessage = function (e) { o.nivel = e.data; }; o.muda = function (p) { no.port.postMessage(p); };
    } catch (e) { var m = new (fabrica())(ac.sampleRate); no = ac.createScriptProcessor(1024, 1, 1); no.onaudioprocess = function (e) { m.corre(e.inputBuffer.getChannelData(0), e.outputBuffer.getChannelData(0)); o.nivel = m.pico(); }; o.muda = function (p) { m.muda(p); }; }
    src.connect(no); no.connect(sai); o.troca = function (f) { src.disconnect(); src = ac.createMediaStreamSource(f); src.connect(no); }; o.fecha = function () { try { ac.close(); } catch (e) { } }; return o;
  }
  G.VozDirecto = { VOZES: VOZES, Voz: Voz, fabrica: fabrica };
})(typeof window !== 'undefined' ? window : globalThis);
