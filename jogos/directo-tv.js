/* TV DIRECTO · a TV. Recebe o vídeo de um telemóvel (que filma os dois) ou de dois (jornalista à esquerda, entrevistado à direita)
   e põe por cima o logótipo, os nomes e o rodapé. Três modos: principal, janela (projector do mesmo computador) e tela (outra TV). */
(function (G) {
  'use strict';
  function $(i) { return document.getElementById(i); }
  function param(k) { var m = new RegExp('[?&]' + k + '=([^&]*)').exec(location.search); return m ? decodeURIComponent(m[1]) : ''; }
  var ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', cod = '', par = null, pronto = false, corpo = document.body, ac = null, telas = [], janela = null, somAqui = false;
  var MODO = param('janela') ? 'janela' : /^[A-Z2-9]{6}$/.test(param('tela').toUpperCase()) ? 'tela' : 'principal';
  /* lugares: j = jornalista (ou o telemóvel único), e = entrevistado. Cada um: con, cham, est, ultimo, niv */
  var L = { j: null, e: null }, V = { j: $('v'), e: $('v2') }, bloq = false, E = { ar: false, so: '', rod: '', j: {}, e: {} };
  function classe(c, s) { corpo.classList[s ? 'add' : 'remove'](c); }
  function diz(c, m) { try { if (c && c.open) c.send(m); } catch (e) { } }
  function tx(s, n) { return String(s || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n); }
  function novo() { var s = '', a = new Uint32Array(6), i; crypto.getRandomValues(a); for (i = 0; i < 6; i++) s += ABC[a[i] % 32]; return s; }
  function opc() { var s = /^(localhost|127\.0\.0\.1):(\d+)$/.exec(param('servidor')); return s ? { host: s[1], port: +s[2], path: '/', secure: false, debug: 0 } : { debug: 0 }; }
  function mostra() {
    var u = location.href.replace(/[?#].*$/, '').replace(/[^\/]*$/, '') + 'directo-telefone.html', q = u + '?c=' + cod + (param('servidor') ? '&servidor=' + encodeURIComponent(param('servidor')) : ''), z = G.qrcode(0, 'M'), n, s, r, k, cv = $('qr'), x; pronto = true; G.__cod = cod; try { sessionStorage.setItem('ffdirecto', cod); } catch (e) { }
    z.addData(q); z.make(); n = z.getModuleCount(); s = Math.max(3, Math.floor(420 / n)); cv.width = cv.height = n * s; x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, n * s, n * s); x.fillStyle = '#000'; for (r = 0; r < n; r++) for (k = 0; k < n; k++) if (z.isDark(r, k)) x.fillRect(k * s, r * s, s, s); $('cod').textContent = $('cod3').textContent = cod; $('end').textContent = u.replace(/^https?:\/\//, ''); $('er').textContent = '';
  }
  function liga() {
    if (!G.Peer || !(G.RTCPeerConnection || G.webkitRTCPeerConnection)) { $('er').textContent = 'Esta TV não consegue receber vídeo do telemóvel. Abre esta página num computador ligado à TV.'; return; }
    if (!cod) { try { cod = sessionStorage.getItem('ffdirecto') || ''; } catch (e) { } if (!/^[A-Z2-9]{6}$/.test(cod)) cod = novo(); }
    par = new G.Peer('fftvd-' + cod, opc()); par.on('open', mostra); par.on('connection', function (c) { if (c.metadata && c.metadata.tela) outraTela(c); else telemovel(c); }); par.on('call', chamada); par.on('disconnected', function () { setTimeout(function () { if (par && !par.destroyed) try { par.reconnect(); } catch (e) { } }, 2500); });
    par.on('error', function (e) { if (e.type === 'peer-unavailable') return; if (e.type === 'unavailable-id') { par.destroy(); if (pronto) { setTimeout(liga, 5000); return; } cod = novo(); setTimeout(liga, 400); } else if (!par.open && !par.disconnected) { if (!pronto) $('er').textContent = 'Sem ligação à Internet. A tentar outra vez…'; par.destroy(); setTimeout(liga, 5000); } });
  }

  /* ---------- telemóveis ---------- */
  function lugarDe(id) { return L.j && L.j.con.peer === id ? 'j' : L.e && L.e.con.peer === id ? 'e' : ''; }
  function tira(k, porOutro) { var o = L[k]; if (!o) return; L[k] = null; if (porOutro) { diz(o.con, { t: 'outro' }); setTimeout(function () { try { o.con.close(); } catch (e) { } }, 400); } if (o.cham) try { o.cham.close(); } catch (e) { } V[k].srcObject = null; monta(); }
  function telemovel(c) {
    c.on('data', function (m) {
      if (!m) return; var k = lugarDe(c.peer);
      if (m.t === 'est') {
        var p = m.papel === 'e' ? 'e' : 'j', unico = m.papel === 'a';
        if (!k) { if (unico) { tira('j', true); tira('e', true); } else { if (L.j && L.j.unico) tira('j', true); tira(p, true); } L[p] = { con: c, unico: unico, niv: 0, est: {} }; k = p; if (MODO === 'principal') telas.forEach(apresenta); }
        L[k].ultimo = Date.now(); L[k].est = { ar: !!m.ar, nome: tx(m.nome, 40), sub: tx(m.sub, 60), rod: tx(m.rod, 240), vn: !!m.vn, vr: !!m.vr, tema: tx(m.tema, 90), quem: tx(m.quem, 60), ide: Array.isArray(m.ide) ? m.ide.slice(0, 4).map(function (x) { return tx(x, 90); }) : [] }; monta();
      } else if (m.t === 'n' && k) { L[k].niv = L[k].niv * .6 + (+m.v || 0) * .4; if (Array.isArray(m.o)) L[k].onde = [+m.o[0] || .5, +m.o[1] || .4]; }
    });
    function foi() { var k = lugarDe(c.peer); if (k && L[k].con === c) tira(k); } c.on('close', foi); c.on('error', foi);
  }
  setInterval(function () { ['j', 'e'].forEach(function (k) { if (L[k] && Date.now() - L[k].ultimo > 20000) tira(k); }); }, 3000);
  function chamada(c) { var t = 0, iv; function ve() { var k = lugarDe(c.peer); if (k) { clearInterval(iv); atende(c, k); } else if (++t > 40) { clearInterval(iv); c.close(); } } iv = setInterval(ve, 200); ve(); }
  function atende(c, k) { var o = L[k]; if (o.cham && o.cham !== c) try { o.cham.close(); } catch (e) { } o.cham = c; c.answer(); c.on('stream', function (s) { if (L[k] !== o || o.cham !== c || V[k].srcObject === s) return; V[k].srcObject = s; toca(); diz(o.con, { t: 'vejo' }); }); }
  /* manda o jornalista; se ele não estiver, manda o entrevistado */
  function monta() {
    var j = L.j, e = L.e, l = j || e, q = l ? l.est : {}; function n(o) { return o ? { nome: o.est.nome, sub: o.est.sub, vn: o.est.vn } : {}; }
    classe('lig', !!l); mostraEst({ ar: !!q.ar, so: j && e ? 'dois' : e ? 'e' : j ? 'j' : '', rod: q.vr ? q.rod : '', tema: q.tema || '', j: n(j), e: n(e) }); [j, e].forEach(function (o) { if (!o) return; var x = (o === l) + '|' + E.ar + '|' + !!(j && e) + '|' + q.tema; if (o.dito !== x) { o.dito = x; diz(o.con, { t: 'lid', v: o === l, ar: E.ar, dois: !!(j && e), tema: q.tema, quem: q.quem, ide: q.ide }); } });
  }

  /* ---------- imagem ---------- */
  function nome(k, n) { var t = $('ter' + k); t.className = 'ter' + (n.vn && n.nome ? ' on' : ''); if (n.nome) { t.firstChild.textContent = n.nome; t.lastChild.textContent = n.sub || ''; } }
  function mostraEst(n) {
    var antes = E; E = n; if (n.ar && !antes.ar) { classe('vi', true); jingle(); setTimeout(function () { classe('vi', false); }, 2300); }
    classe('ar', n.ar); classe('dois', n.so === 'dois'); classe('tem', !!n.tema); classe('rdp', !!n.rod); if (n.tema) $('nt').textContent = $('jt').textContent = n.tema; classe('so2', n.so === 'e'); nome('j', n.j); nome('e', n.e); $('rod').className = n.rod ? 'on' : ''; if (n.rod && $('rt').textContent !== n.rod) { $('rt').textContent = n.rod; $('rt').style.animationDuration = Math.max(12, n.rod.length * .22 + 9) + 's'; } if (n.ar !== antes.ar) toca(); else mudo();
  }
  /* com uma segunda tela aberta, o som sai lá e esta fica calada, para não haver eco */
  function publico() { return telas.length > 0 || !!(janela && !janela.closed); }
  function calada() { return !E.ar || MODO === 'principal' && publico() && !somAqui; }
  function mudo() { var m = calada() || bloq; V.j.muted = m; V.e.muted = m; $('som').style.display = bloq && !(MODO === 'principal' && publico()) ? 'block' : 'none'; }
  function toca() { mudo(); [V.j, V.e].forEach(function (v) { if (!v.srcObject) return; var p = v.play(); if (p) p.catch(function (e) { if (e && e.name === 'NotAllowedError') { bloq = true; mudo(); $('som').focus(); v.play().catch(function () { }); } }); }); }
  function gesto() { try { ac = ac || new (G.AudioContext || G.webkitAudioContext)(); ac.resume(); } catch (e) { } bloq = false; if (MODO === 'tela') inteiro(); toca(); }
  addEventListener('click', function (e) { if (!e.target.closest || !e.target.closest('#p2')) gesto(); }); addEventListener('keydown', function (e) { if ((e.keyCode === 10009 || e.keyCode === 461 || e.keyCode === 27) && MODO !== 'janela' && !document.fullscreenElement) { if ($('p2').style.display === 'flex') $('b2x').click(); else location.href = 'index.html'; return; } if (e.keyCode === 13) gesto(); });
  function jingle() { if (!ac || ac.state !== 'running' || MODO === 'principal' && publico() && !somAqui) return; [[0, 392], [.12, 523], [.24, 659], [.36, 784], [.6, 659], [.72, 1047]].forEach(function (n, i) { [1, 2.01].forEach(function (k) { var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + n[0], d = i > 4 ? 1.1 : .22; o.type = k === 1 ? 'sawtooth' : 'triangle'; o.frequency.value = n[1] * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .05); }); }); }
  /* dois telemóveis na mesma sala ouvem as duas pessoas: baixa o microfone de quem não está a falar, para a voz não sair a dobrar */
  var vol = { j: 1, e: 1 }, fala = 'j';
  setInterval(function () { if (MODO === 'janela') return; var a = L.j ? L.j.niv : 0, b = L.e ? L.e.niv : 0; if (L.j && L.e) { if (a > .04 && a > b * 1.35) fala = 'j'; else if (b > .04 && b > a * 1.35) fala = 'e'; } ['j', 'e'].forEach(function (k) { var q = !(L.j && L.e) || fala === k ? 1 : .1; vol[k] += (q - vol[k]) * .5; V[k].volume = Math.max(0, Math.min(1, vol[k])); }); }, 90);
  /* na tela dividida, corta cada imagem de modo a cara ficar ao centro e um pouco acima do meio, com o corpo por baixo */
  function enquadra(k) { var v = V[k], o = L[k], r, t, x, y, a = innerWidth / 2 / innerHeight, p; if (E.so !== 'dois' || !v.videoWidth) { v.style.objectPosition = ''; return; } r = v.videoWidth / v.videoHeight; p = o && o.onde || [.5, .36]; x = y = .5; if (r > a) { t = r / a; x = (p[0] * t - .5) / (t - 1); } else if (r < a) { t = a / r; y = (p[1] * t - .4) / (t - 1); } x = Math.max(0, Math.min(1, x)); y = Math.max(0, Math.min(1, y)); if (o) { o.px = o.px == null ? x : o.px + (x - o.px) * .12; o.py = o.py == null ? y : o.py + (y - o.py) * .12; v.style.objectPosition = (o.px * 100).toFixed(1) + '% ' + (o.py * 100).toFixed(1) + '%'; } }
  if (MODO !== 'janela') setInterval(function () { enquadra('j'); enquadra('e'); }, 90);
  setInterval(function () { var d = new Date(); $('hora').textContent = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }, 1000);
  var fx = $('fun').getContext('2d'); setInterval(function () { if (!E.ar || E.so === 'dois') return; var v = E.so === 'e' ? V.e : V.j, r; if (!v.videoWidth) return; r = v.videoWidth / v.videoHeight; v.classList[r > 1.5 ? 'add' : 'remove']('enche'); if (r <= 1.5) fx.drawImage(v, 0, v.videoHeight * .3, v.videoWidth, v.videoHeight * .4, 0, 0, 32, 18); }, 250);
  function acorda() { if (document.visibilityState === 'visible' && navigator.wakeLock) navigator.wakeLock.request('screen').catch(function () { }); } document.addEventListener('visibilitychange', acorda); acorda();

  /* ---------- segunda tela ---------- */
  function apresenta(t) { ['j', 'e'].forEach(function (k) { if (!L[k]) return; diz(t.con, { t: 'dono', id: L[k].con.peer }); diz(L[k].con, { t: 'tela', id: t.con.peer }); }); }
  function outraTela(c) { var o = { con: c, ultimo: Date.now() }; c.on('open', function () { if (telas.length > 1) { diz(c, { t: 'cheio' }); setTimeout(function () { c.close(); }, 500); return; } telas.push(o); apresenta(o); atualiza(); }); c.on('data', function () { o.ultimo = Date.now(); }); c.on('close', function () { sai(o); }); }
  function sai(o) { if (telas.indexOf(o) < 0) return; telas = telas.filter(function (x) { return x !== o; }); try { o.con.close(); } catch (e) { } atualiza(); }
  function atualiza() { var p = publico(); if (!p) somAqui = false; $('bSom').style.display = p ? 'block' : 'none'; $('bSom').textContent = somAqui ? 'Som ligado aqui também. Desligar' : 'O som sai na segunda tela. Ligar também aqui'; mudo(); }
  if (MODO === 'principal') setInterval(function () { if (janela && janela.closed) { janela = null; atualiza(); } telas.forEach(function (o) { if (Date.now() - o.ultimo > 11000) sai(o); }); }, 1000);
  $('bSom').onclick = function (e) { somAqui = !somAqui; atualiza(); }; $('b2').onclick = function () { $('p2').style.display = 'flex'; $('b2a').focus(); }; $('b2x').onclick = function () { $('p2').style.display = 'none'; $('b2').focus(); };
  $('b2a').onclick = function () { janela = G.open('directo.html?janela=1', 'ffpublico', 'popup=yes,width=1000,height=562'); $('p2').style.display = 'none'; if (!janela) { $('er').textContent = 'O navegador bloqueou a janela. Autoriza as janelas desta página.'; return; } atualiza(); };
  $('b2b').onclick = function () { var c = $('i2').value.toUpperCase().replace(/[^A-Z2-9]/g, ''); if (c.length !== 6) { $('i2').focus(); return; } location.href = 'directo.html?tela=' + c + (param('servidor') ? '&servidor=' + encodeURIComponent(param('servidor')) : ''); };
  function inteiro() { var e = document.documentElement, f = e.requestFullscreen || e.webkitRequestFullscreen; if (f && !document.fullscreenElement) try { var p = f.call(e); if (p) p.catch(function () { }); } catch (x) { } }
  function espera(t) { $('jp').textContent = t; classe('lig', true); }
  /* outra janela do mesmo computador (projector): usa directamente o vídeo que já chegou à principal */
  function segundaJanela() {
    espera('A entrevista vai aparecer aqui'); setInterval(function () { $('fs').style.display = document.fullscreenElement || innerHeight >= screen.height - 2 ? 'none' : 'block'; }, 700); $('fs').onclick = function () { inteiro(); };
    setInterval(function () { var o = null; try { o = G.opener && !G.opener.closed && G.opener.__tv; } catch (e) { } if (!o) { if (E.ar) mostraEst({ ar: false, so: '', rod: '', j: {}, e: {} }); espera('A tela principal foi fechada'); return; } var nova = false; ['j', 'e'].forEach(function (k) { var s = o.V[k].srcObject; if (V[k].srcObject !== s) { V[k].srcObject = s; nova = true; } V[k].volume = o.V[k].volume; V[k].style.objectPosition = o.V[k].style.objectPosition; }); if (JSON.stringify(o.E) !== JSON.stringify(E)) mostraEst(JSON.parse(JSON.stringify(o.E))); if (nova) toca(); }, 200);
  }
  /* outra TV: apresenta-se à principal e recebe o vídeo directamente dos telemóveis */
  function segundaTela() {
    var c0 = param('tela').toUpperCase(), donos = [], fim = false, c = null; espera('A ligar à tela principal…'); if (!G.Peer || !G.RTCPeerConnection) { espera('Esta TV não consegue receber vídeo.'); return; }
    par = new G.Peer(undefined, opc()); function outra(t) { if (fim) return; fim = true; clearInterval(iv); tira('j'); tira('e'); espera(t); try { par.destroy(); } catch (e) { } setTimeout(segundaTela, 4000); }
    var iv = setInterval(function () { diz(c, { t: 'vivo' }); }, 3000);
    par.on('open', function () { c = par.connect('fftvd-' + c0, { reliable: true, serialization: 'json', metadata: { tela: true } }); c.on('open', function () { espera('A entrevista vai aparecer aqui'); }); c.on('data', function (m) { if (!m) return; if (m.t === 'dono') donos.push(String(m.id)); else if (m.t === 'cheio') outra('Já há duas segundas telas ligadas'); }); c.on('close', function () { outra('A tela principal foi fechada'); }); });
    /* só aceita os telemóveis que a tela principal apresentou */
    function quando(id, f) { var t = 0, z = setInterval(function () { if (donos.indexOf(id) >= 0) { clearInterval(z); f(); } else if (++t > 40 || fim) clearInterval(z); }, 100); }
    par.on('connection', function (k) { var g = []; k.on('data', function (m) { if (g) g.push(m); }); quando(k.peer, function () { var a = g; g = null; telemovel(k); a.forEach(function (m) { k.emit('data', m); }); }); }); par.on('call', function (k) { quando(k.peer, function () { chamada(k); }); });
    par.on('error', function (e) { if (e.type === 'peer-unavailable' && c && c.open) return; outra(e.type === 'peer-unavailable' ? 'Não encontro a tela com o código ' + c0 : 'Sem ligação à Internet. A tentar outra vez…'); }); setInterval(function () { if (!fim && !L.j && !L.e) classe('lig', true); }, 1000);
  }
  G.__tv = { get E() { return E; }, V: V, get L() { return L; } };
  if (MODO !== 'janela') try { ac = new (G.AudioContext || G.webkitAudioContext)(); if (ac.state !== 'running') { bloq = true; mudo(); } } catch (e) { }
  if (MODO === 'principal') liga(); else { classe('pub', true); if (MODO === 'janela') segundaJanela(); else segundaTela(); }
})(this);
