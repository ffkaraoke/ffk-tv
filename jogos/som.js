/* FF JOGOS · som: efeitos, voz, batida feita em código e músicas */
(function (G) {
  'use strict';
  var AC = G.AudioContext || G.webkitAudioContext, c = null, mestre = null, an = null, dados = null, el = null;
  var S = { bloqueado: false, bpm: 0, aoBloquear: null }, laco = 0, passo = 0, tNota = 0, querTocar = false, volMus = null, bat = null, atual = null;
  function ctx() { if (!c && AC) { try { c = new AC(); mestre = c.createGain(); mestre.connect(c.destination); an = c.createAnalyser(); an.fftSize = 1024; dados = new Uint8Array(an.frequencyBinCount); volMus = c.createGain(); volMus.gain.value = .75; volMus.connect(mestre); volMus.connect(an); } catch (e) { c = null; } } return c; }
  function tom(f, d, o) { if (!ctx() || c.state !== 'running') return; o = o || {}; var t = c.currentTime + (o.em || 0), g = c.createGain(), v = c.createOscillator(); v.type = o.tipo || 'triangle'; v.frequency.setValueAtTime(f, t); if (o.ate) v.frequency.exponentialRampToValueAtTime(o.ate, t + d); g.gain.setValueAtTime(o.vol || .25, t); g.gain.exponentialRampToValueAtTime(.001, t + d); v.connect(g); g.connect(o.para || mestre); v.start(t); v.stop(t + d + .02); }
  var ruidoB = null;
  function ruido(d, vol, hz, quando, para) { if (!ctx() || c.state !== 'running') return; if (!ruidoB) { ruidoB = c.createBuffer(1, c.sampleRate * .5, c.sampleRate); var x = ruidoB.getChannelData(0), i; for (i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; } var t = quando || c.currentTime, s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); s.buffer = ruidoB; f.type = 'highpass'; f.frequency.value = hz; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(para || mestre); s.start(t); s.stop(t + d); }
  S.conta = function () { tom(660, .14); }; S.vai = function () { tom(990, .4, { vol: .3 }); };
  S.bom = function () { tom(780, .1); tom(1170, .16, { em: .07 }); }; S.mau = function () { tom(190, .28, { tipo: 'sawtooth', ate: 80, vol: .22 }); };
  S.vitoria = function () { [523, 659, 784, 1047, 784, 1047].forEach(function (f, i) { tom(f, .3, { em: i * .13, vol: .28 }); }); };
  S.rufo = function () { if (!ctx() || c.state !== 'running') return; for (var i = 0; i < 40; i++) ruido(.06, .05 + i * .004, 900, c.currentTime + i * .055); };
  /* batida própria: bombo em todos os tempos e caixa a fugir ao tempo */
  function agendar() {
    if (!querTocar || !c || c.state !== 'running') return; if (tNota < c.currentTime) { tNota = c.currentTime + .06; }
    var d = 60 / S.bpm / 4;
    while (tNota < c.currentTime + .25) {
      var p = passo % 16, comp = Math.floor(passo / 16), q = tNota - c.currentTime, bx = [55, 55, 65.4, 49][comp % 4];
      if (p % 4 === 0) tom(150, .2, { ate: 45, vol: .9, em: q, tipo: 'sine', para: volMus });
      if ([3, 6, 11, 14].indexOf(p) >= 0) ruido(.09, .34, 1600, tNota, volMus);
      if (p % 2) ruido(.03, .13, 7000, tNota, volMus);
      if ([0, 3, 6, 10].indexOf(p) >= 0) tom(bx, d * 1.7, { tipo: 'sawtooth', vol: .2, em: q, para: volMus });
      if (comp % 4 > 1 && [2, 5, 8, 11, 14].indexOf(p) >= 0) tom([440, 523, 587, 659, 784][(p + comp * 2) % 5], .13, { tipo: 'square', vol: .07, em: q, para: volMus });
      tNota += d; passo++;
    }
  }
  function bloq(v) { S.bloqueado = v; if (S.aoBloquear) S.aoBloquear(v); }
  var elL = null, fonteL = null, tA = 0; // elL: músicas deste site ou deste aparelho (dá para medir a batida); el: as da lista grande
  function falhou() { if (querTocar && atual && !atual.bpm && S.aoErro) S.aoErro(); }
  S.preparar = function (audio) { el = audio; elL = new Audio(); el.onerror = elL.onerror = falhou; };
  function qual() { return atual && atual.local ? elL : el; }
  function toca() { var p = qual().play(); if (p && p.catch) p.catch(function (e) { if (querTocar && e && e.name === 'NotAllowedError') bloq(true); }); }
  S.tocar = function (m, varias) {
    fimSai(); S.parar(); atual = m; querTocar = true; bat = new G.Motor.Batida(); S.bpm = m.bpm || 0; ctx(); if (c && c.state !== 'running') c.resume().catch(function () { });
    if (m.bpm) { passo = 0; tNota = 0; laco = setInterval(agendar, 60); setTimeout(function () { if (querTocar && (!c || c.state !== 'running')) bloq(true); }, 700); return; }
    var e = qual(); e.src = m.u; e.volume = vAg; e.loop = !varias; e.onended = function () { if (querTocar && S.aoAcabar) S.aoAcabar(); }; toca();
  };
  S.pausa = function (v) { if (!atual) return; if (atual.bpm) querTocar = !v; else if (v) qual().pause(); else toca(); };
  S.parar = function () { querTocar = false; clearInterval(laco); laco = 0; S.bpm = 0; atual = null; if (el && !el.paused && el !== sai) el.pause(); if (elL && !elL.paused && elL !== sai) elL.pause(); };
  /* baixa a música devagar e só depois pára; se entretanto tocar outra, acaba logo */
  var sai = null, tSai = 0;
  function fimSai() { clearInterval(tSai); if (sai) sai.pause(); sai = null; }
  S.some = function (seg) { if (!atual || atual.bpm || qual().paused) return; var e = qual(), v = e.volume, n = Math.round(seg * 20), i = 0; fimSai(); sai = e; S.parar(); tSai = setInterval(function () { i++; e.volume = Math.max(0, v * (1 - i / n)); if (i >= n) fimSai(); }, 50); };
  S.tempo = function (k) { var e = atual && atual.k === k && !atual.bpm ? qual() : null; return e && !e.paused ? e.currentTime : 0; };
  S.eToca = function (k) { return !!(atual && atual.k === k); };
  /* segundos por batida (0 = desconhecida) */
  S.batida = function () {
    if (S.bpm) return 60 / S.bpm;
    if (querTocar && atual && atual.tempo) return 60 / atual.tempo;
    if (!querTocar || !atual || !atual.local || !c || c.state !== 'running' || elL.paused) return 0;
    if (!fonteL) { try { fonteL = c.createMediaElementSource(elL); fonteL.connect(an); fonteL.connect(mestre); } catch (e) { return 0; } }
    if (c.currentTime - tA > .015) { tA = c.currentTime; an.getByteFrequencyData(dados); for (var i = 1, g = 0; i < 5; i++) g += dados[i]; bat.ouvir(g / 1020, tA); }
    return bat.seg;
  };
  S.pulso = function (t) { var b = S.batida(); if (!querTocar || !atual) return 0; b = b || .5; var f = (t % b) / b; return 1 - f; };
  S.desperta = function () { ctx(); if (c && c.state !== 'running') c.resume().then(function () { if (S.aoLigar) S.aoLigar(); }).catch(function () { }); if (S.bloqueado) { bloq(false); if (atual && !atual.bpm && querTocar) toca(); } };
  S.mudo = function () { ctx(); return !c || c.state !== 'running'; };
  S.motor = function () { for (var i = 0; i < 26; i++) tom(62 + (i % 3) * 7, .15, { tipo: 'sawtooth', vol: .09, em: i * .11 }); tom(520, .22, { tipo: 'square', vol: .07, em: 1.9 }); tom(520, .4, { tipo: 'square', vol: .07, em: 2.2 }); };
  S.vento = function () { if (!ctx() || c.state !== 'running') return; for (var i = 0; i < 22; i++) ruido(.45, .035, 500, c.currentTime + i * .15); };
  S.agua = function () { if (!ctx() || c.state !== 'running') return; for (var i = 0; i < 7; i++) { ruido(.5, .06, 300, c.currentTime + i * .8); ruido(.18, .05, 1400, c.currentTime + i * .8 + .22); } };
  S.passa = function () { if (ctx() && c.state === 'running') for (var i = 0; i < 6; i++) ruido(.12, .035 + i * .006, 500 + i * 450, c.currentTime + i * .07); tom(784, .3, { em: .45, vol: .14 }); };
  S.logo = function () { if (ctx() && c.state === 'running') for (var i = 0; i < 9; i++) ruido(.16, .04 + i * .008, 400 + i * 350, c.currentTime + i * .08); [392, 523, 659, 784].forEach(function (f, i) { tom(f, .5, { em: .75 + i * .11, vol: .24 }); }); tom(1047, 1, { em: 1.2, vol: .26 }); };
  S.palmas = function () { if (!ctx() || c.state !== 'running') return; for (var i = 0; i < 70; i++) ruido(.05, .05 + Math.random() * .07, 1200, c.currentTime + Math.random() * 2.2); };
  S.tique = function () { tom(1500, .035, { tipo: 'square', vol: .06 }); };
  S.bum = function () { ruido(.5, .8, 60); tom(120, .7, { tipo: 'sawtooth', ate: 28, vol: .6 }); };
  /* risadas (pasta risos/): 1 a 9 são mais graves e servem ao FF, 10 a 14 são de público. Saem baralhadas, com um intervalo mínimo entre elas,
     nunca começam por cima de uma frase e baixam se ele começar a falar */
  var RISO = { ff: [1, 2, 3, 4, 5, 6, 7, 8, 9], todos: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14] }, sacoR = { ff: [], todos: [] }, tRiso = -99, gRiso = null, bRiso = {};
  S.risada = function (quem, ja) {
    var t = performance.now() / 1000, l = sacoR[quem] || (quem = 'todos', sacoR.todos), n; if (!ctx() || c.state !== 'running' || (S.aFalar && !ja) || t - tRiso < (ja ? 2.5 : 9)) return false;
    if (!l.length) l = sacoR[quem] = RISO[quem].slice().sort(function () { return Math.random() - .5; }); n = l.pop(); tRiso = t;
    if (!bRiso[n]) bRiso[n] = fetch('risos/' + (n < 10 ? '0' : '') + n + '.mp3?v=58').then(function (r) { return r.arrayBuffer(); }).then(descod).catch(function () { bRiso[n] = null; return null; });
    bRiso[n].then(function (b) { if (!b || performance.now() / 1000 - t > 1.5) return; var s = c.createBufferSource(), g = c.createGain(); g.gain.value = S.aFalar ? .3 : .8; s.buffer = b; s.connect(g); g.connect(mestre); s.start(); gRiso = g; s.onended = function () { if (gRiso === g) gRiso = null; }; if (S.aoRir) S.aoRir(n); }); return true;
  };
  /* voz do apresentador FF: junta frases gravadas (pasta voz/). O nome de cada pessoa é a gravação que ela fez;
     sem gravação, só o nome é dito pela voz portuguesa do aparelho, se existir. */
  var mapa = null, bufs = {}, vezN = 0, tocando = [], fimFala = Promise.resolve();
  S.nomes = {}; // nome sem acentos -> AudioBuffer
  S.norma = function (s) { s = String(s).toLowerCase(); if (s.normalize) s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); return s.replace(/[^a-z0-9 ]+/g, ' ').replace(/ +/g, ' ').trim(); };
  fetch('voz/lista.json?v=58').then(function (r) { return r.json(); }).then(function (j) { mapa = j; }).catch(function () { mapa = {}; });
  function descod(ab) { return new Promise(function (ok, mau) { ctx().decodeAudioData(ab, ok, mau); }); }
  function clip(n) { if (!bufs[n]) bufs[n] = fetch('voz/' + n + '.mp3?v=58').then(function (r) { return r.arrayBuffer(); }).then(descod).catch(function () { bufs[n] = null; return null; }); return bufs[n]; }
  S.gravarNome = function (nome, ab) { if (!ctx()) return Promise.resolve(); return descod(ab).then(function (b) { if (b.duration < 6) S.nomes[S.norma(nome)] = b; }).catch(function () { }); };
  function tem(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  /* corta a fala nos pedaços gravados, sempre o maior possível. Uma frase a que falte uma gravação passa calada (só a legenda),
     para não se ouvirem bocados soltos; os nomes das pessoas (S.pessoas) não contam como falta */
  S.pessoas = null;
  S.partes = function (t) {
    var w = [], fr = [], out = [], mau = {}, gente = {}, i = 0, n, k, q; String(t).split(/[.!?:;\u2026]+/).forEach(function (x, f) { x = S.norma(x); if (x) x.split(' ').forEach(function (y) { w.push(y); fr.push(f); }); });
    (S.pessoas ? S.pessoas() : []).forEach(function (x) { gente[S.norma(x)] = x; });
    while (i < w.length) {
      for (n = Math.min(26, w.length - i); n > 0; n--) { k = w.slice(i, i + n).join(' '); if (tem(S.nomes, k) || tem(gente, k) || mapa && tem(mapa, k)) break; }
      if (n < 1) { mau[fr[i]] = 1; out.push({ mudo: w[i], f: fr[i], ate: fr[i] }); i++; continue; }
      q = { fr: k, f: fr[i], ate: fr[i + n - 1] }; if (tem(S.nomes, k)) q.buf = S.nomes[k]; else if (tem(gente, k)) q.nome = gente[k]; else q.clip = mapa[k][0]; out.push(q); i += n;
    }
    return out.reduce(function (l, p) { var u = l[l.length - 1]; if (p.f === p.ate && mau[p.f]) { p = p.mudo || p.fr; if (u && u.mudo) u.mudo += ' ' + p; else l.push({ mudo: p }); } else l.push(p); return l; }, []);
  };
  S.voz = function () { var s = G.speechSynthesis, vs, i, v = null; if (!s || !G.SpeechSynthesisUtterance) return null; vs = s.getVoices(); for (i = 0; i < vs.length; i++) if (/^pt/i.test(vs[i].lang) && (!v || /PT$/i.test(vs[i].lang))) v = vs[i]; return v; };
  /* boca do FF: qual das 9 bocas mostrar agora. 0 fechada, 1 M/P/B, 2 E, 3 A, 4 O, 5 U, 6 F/V, 7 I/S, 8 riso */
  var trecho = null, vozAn = null, vozD = null, bAnt = 0, bT = 0, VIS = { a: 3, e: 2, i: 7, o: 4, u: 5, m: 1, p: 1, b: 1, f: 6, v: 6, s: 7, z: 7, c: 7, x: 7, t: 2, d: 2, n: 2, l: 2, r: 2, g: 2, q: 5, j: 5 }, NUM = 'zero um dois tres quatro cinco seis sete oito nove dez'.split(' ');
  function letras(t) { return S.norma(t).replace(/\d+/g, function (n) { return NUM[n] || 'trinta e um'; }).replace(/h/g, ''); }
  S.boca = function (texto, seg) {
    var agora = performance.now(), l, q, x, m, i, v = 0; if (agora - bT < 62) return bAnt;
    if (trecho && c && c.state === 'running') { q = (c.currentTime - trecho.t0) / trecho.d; if (q < 0 || q > 1) m = 0; else { l = trecho.l; m = VIS[l.charAt(Math.floor(q * l.length))] || 0; if (vozAn) { vozAn.getByteTimeDomainData(vozD); for (i = 0; i < vozD.length; i += 4) { x = (vozD[i] - 128) / 128; v += x * x; } v = Math.sqrt(v / (vozD.length / 4)); if (v < .012) m = 0; else if (m === 0) m = 2; else if (v < .05 && m === 3) m = 2; } } }
    else if (S.aFalar && c && c.state === 'running') m = 0; else { l = letras(texto); q = Math.floor(seg * 15); m = q < l.length ? VIS[l.charAt(q)] || 0 : 0; }
    if (m !== bAnt) { bAnt = m; bT = agora; } return m;
  };
  function espera(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  function calar() { vezN++; trecho = null; tocando.forEach(function (x) { try { x.stop(); } catch (e) { } }); tocando = []; try { G.speechSynthesis && speechSynthesis.cancel(); } catch (e) { } volume(.8); S.aFalar = false; }
  S.calar = calar; S.aFalar = false;
  function diz(t, id) {
    if (id !== vezN) return Promise.resolve(false); if (S.aoFalar) S.aoFalar(t);
    if (!ctx() || c.state !== 'running') return espera(700 + t.length * 62); // sem som: dá tempo de ler
    var ps = S.partes(t); S.aFalar = true; if (ps.some(function (p) { return !p.mudo; })) volume(atual && atual.baixo || .3); if (gRiso) gRiso.gain.setTargetAtTime(.25, c.currentTime, .12);
    return Promise.all(ps.map(function (p) { return p.clip ? clip(p.clip) : p.buf || null; })).then(function (bs) {
      var i = 0; function seg() {
        if (id !== vezN) return false; if (i >= ps.length) { S.aFalar = false; trecho = null; volume(.8); return true; }
        var b = bs[i], p = ps[i++];
        if (b) { var s = c.createBufferSource(), g = c.createGain(); g.gain.value = 1.15; s.buffer = b; s.connect(g); g.connect(mestre); if (!vozAn) { vozAn = c.createAnalyser(); vozAn.fftSize = 512; vozD = new Uint8Array(512); } g.connect(vozAn); s.start(); tocando.push(s); trecho = { l: letras(p.fr || t), t0: c.currentTime + .02, d: b.duration }; return espera(b.duration * 1000 + 25).then(seg); }
        if (p.mudo || p.clip) { trecho = null; return espera(500 + (p.mudo || p.fr).length * 52).then(seg); } // sem gravação: tempo para ler a legenda
        if (p.nome && !/^jogador \d$/i.test(p.nome)) { var v = S.voz(); trecho = null; if (v) return new Promise(function (ok) { var u = new SpeechSynthesisUtterance(p.nome); u.voice = v; u.lang = v.lang; u.onend = u.onerror = ok; speechSynthesis.speak(u); setTimeout(ok, 4000); }).then(seg); }
        return seg();
      } return seg();
    });
  }
  /* junta=true espera que a frase anterior acabe; sem isso, interrompe */
  S.falar = function (t, junta) { if (!t) return Promise.resolve(); if (!junta) calar(); var id = vezN; fimFala = (junta ? fimFala : Promise.resolve()).then(function () { return diz(t, id); }, function () { }); return fimFala; };
  /* a música baixa depressa quando o FF fala e volta a subir devagar, para não saltar entre duas frases */
  var vAlvo = .8, vAg = .8, tVol = 0;
  function poeVol() { if (el && el !== sai) el.volume = vAg; if (elL && elL !== sai) elL.volume = vAg; if (volMus) volMus.gain.value = vAg * .94; }
  function volume(x) { vAlvo = x; if (tVol) return; tVol = setInterval(function () { vAg = vAg > vAlvo ? Math.max(vAlvo, vAg - .1) : Math.min(vAlvo, vAg + .02); poeVol(); if (vAg === vAlvo) { clearInterval(tVol); tVol = 0; } }, 40); }
  G.Som = S;
})(this);
