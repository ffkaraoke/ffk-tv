/* FF JOGOS · ligação por qualquer rede. Quando o telefone não chega directamente à TV (dados móveis, Wi-Fi de
   convidados, TV antiga), as mensagens passam pela base Firebase do FF, em /canais/<id>/msgs, e são apagadas ao serem lidas.
   Cada lado tem o seu canal de entrada. Cada mensagem: d = "quem|numero|parte/total|texto", ts = hora. */
(function (G) {
  'use strict';
  var URL_BD = 'https://pedidosdemusicas-5bbe6-default-rtdb.europe-west1.firebasedatabase.app', TAM = 5600, db = null;
  function base() {
    if (db) return db; var F = G.FB; if (!F) return null;
    var t = /[?&]bd=((?:localhost|127\.0\.0\.1):\d+)/.exec(decodeURIComponent(location.search)); // só para testes no próprio computador
    db = F.getDatabase(F.initializeApp({ databaseURL: t ? 'http://' + t[1] + '?ns=teste' : URL_BD }, 'ffjogos')); return db;
  }
  function novoId() { var a = new Uint8Array(10), s = '', i; crypto.getRandomValues(a); for (i = 0; i < 10; i++) s += ('0' + a[i].toString(16)).slice(-2); return s; }
  function canalTv(cod) { return 'ffkjogos-tv-' + cod + '-00000000'; }
  function canalTel(cod, id) { return 'ffkj-' + cod + '-' + id; }
  var conta = 0;
  function mandar(canal, eu, texto, tenta) { // devolve promessa; parte textos grandes
    var F = G.FB, n = ++conta, t = Math.ceil(texto.length / TAM) || 1, ps = [], i;
    for (i = 0; i < t; i++) (function (i) {
      var r = F.push(F.ref(base(), 'canais/' + canal + '/msgs')), od = F.onDisconnect(r); od.remove();
      ps.push(F.set(r, { d: eu + '|' + n + '|' + i + '/' + t + '|' + texto.substr(i * TAM, TAM), ts: Date.now() }).then(function () { od.cancel(); setTimeout(function () { F.remove(r).catch(function () { }); }, 15000); }));
    })(i);
    return Promise.all(ps);
  }
  function escutar(canal, cb, erro) {
    var F = G.FB, partes = {};
    return F.onChildAdded(F.ref(base(), 'canais/' + canal + '/msgs'), function (s) {
      var v = s.val(), m = v && typeof v.d === 'string' && /^([0-9a-z]{2,24})\|(\d+)\|(\d+)\/(\d+)\|([\s\S]*)$/.exec(v.d); F.remove(s.ref).catch(function () { }); if (!m) return;
      var q = +m[3], t = +m[4], ch = m[1] + '|' + m[2], p; if (t > 14 || q >= t) return; if (t === 1) { cb(m[1], m[5]); return; }
      p = partes[ch] = partes[ch] || { n: 0, l: [] }; if (p.l[q] == null) { p.l[q] = m[5]; p.n++; } if (p.n === t) { delete partes[ch]; cb(m[1], p.l.join('')); }
    }, erro);
  }
  function Lig(peer, canal, eu) { this.peer = peer; this.open = false; this.relevo = true; this.pend = 0; this.c = canal; this.eu = eu; this.f = {}; this.visto = Date.now(); this.env = 0; }
  Lig.prototype.on = function (e, f) { (this.f[e] = this.f[e] || []).push(f); return this; };
  Lig.prototype.dispara = function (e, a) { (this.f[e] || []).forEach(function (f) { f(a); }); };
  Lig.prototype.send = function (m) { var z = this; z.pend++; z.env = Date.now(); function fim() { z.pend--; } mandar(z.c, z.eu, 'm' + JSON.stringify(m)).then(fim, fim); };
  Lig.prototype.recebe = function (x) { this.visto = Date.now(); if (x.charAt(0) === 'm') { var m; try { m = JSON.parse(x.slice(1)); } catch (e) { return; } this.dispara('data', m); } else if (x === 'x') this.fecha(true); };
  Lig.prototype.abre = function () { var z = this; if (z.open) return; z.open = true; z.rel = setInterval(function () { var n = Date.now(); if (n - z.visto > 26000) z.fecha(true); else if (n - z.env > 7000) { z.env = n; mandar(z.c, z.eu, 'v').catch(function () { }); } }, 3000); z.dispara('open'); };
  Lig.prototype.fecha = function (calado) { if (this.morta) return; this.morta = true; clearInterval(this.rel); if (!calado) mandar(this.c, this.eu, 'x').catch(function () { }); if (this.larga) this.larga(); var a = this.open; this.open = false; if (a) this.dispara('close'); };
  Lig.prototype.close = function () { this.fecha(false); };

  /* TV: fica à escuta; aoLigar(ligação) a cada telefone. aoPronto(ok) diz se o caminho está disponível */
  function tv(cod, aoLigar, aoPronto) {
    if (!base()) { aoPronto(false); return function () { }; } var ls = {}, eu = 'tv', p = false;
    function pronto(ok) { if (!p) { p = true; aoPronto(ok); } }
    var larga = escutar(canalTv(cod), function (q, x) {
      var l = ls[q]; if (l && l.morta) l = null;
      if (x === 'oi') { if (l) { mandar(l.c, eu, 'ok').catch(function () { }); return; } l = ls[q] = new Lig('relevo-' + q, canalTel(cod, q), eu); aoLigar(l); mandar(l.c, eu, 'ok').then(function () { l.abre(); }, function () { l.fecha(true); }); return; }
      if (l) l.recebe(x);
    }, function () { pronto(false); });
    G.FB.onValue(G.FB.ref(base(), '.info/connected'), function (s) { if (s.val()) setTimeout(function () { pronto(true); }, 600); });
    return larga;
  }
  /* telefone */
  function telefone(cod, aoErro) {
    var id = novoId(), l = new Lig('tv', canalTv(cod), id), n = 0; if (!base()) { setTimeout(aoErro, 0); return l; }
    l.larga = escutar(canalTel(cod, id), function (q, x) { if (q !== 'tv') return; if (x === 'ok') { l.visto = Date.now(); clearInterval(rep); l.abre(); } else if (l.open) l.recebe(x); }, function () { clearInterval(rep); aoErro(); });
    function oi() { if (l.open || l.morta) { clearInterval(rep); return; } if (n++ > 5) { clearInterval(rep); aoErro(); return; } mandar(l.c, id, 'oi').catch(function () { clearInterval(rep); if (!l.open) aoErro(); }); }
    var rep = setInterval(oi, 2500); oi(); return l;
  }
  G.Relevo = { tv: tv, telefone: telefone };
})(this);
