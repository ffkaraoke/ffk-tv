/* FF JOGOS · lista de músicas (música de fundo da TV + lista grande do FF Karaoke) */
(function (G) {
  'use strict';
  var LISTA = 'https://ffkaraoke.github.io/ffk-musicas/disponiveis.json', grande = null, fundo = null, tel = [];
  var BASE = [{ k: 'ffbatida', t: 'Batida FF (rápida)', bpm: 132 }, { k: 'ffbatida2', t: 'Batida FF (calma)', bpm: 100 }];
  /* músicas do FF Jogos (pasta musica/): a da abertura e a dos jogos de Matemática. baixo = volume enquanto o FF fala */
  var OOOIEE = { k: 'oooiee', t: 'Oooiee', u: 'musica/oooiee.mp3', tempo: 106.6, local: true, baixo: .2 }, ABERTURA = OOOIEE, CONTAS = OOOIEE;
  /* tempo = batidas por minuto já medidas, para a pontuação do ritmo; sem ele o jogo mede sozinho.
     Rodam pelos outros jogos: cada jogo novo leva a seguinte. Para juntar mais, põe-se o ficheiro em musica/ e o nome nesta lista */
  var RODA = [['ff1', 115.7], ['ff2', 132], ['ff3', 131], ['ff4', 135.1], ['ff5', 132.5]].map(function (m, i) { return { k: m[0], t: 'Música FF ' + (i + 1), u: 'musica/' + m[0] + '.mp3', tempo: m[1], local: true, baixo: .2 }; });
  BASE = [{ k: 'ffroda', t: 'Músicas do FF (alternam)' }].concat(BASE, OOOIEE, RODA);
  function json(u) { return fetch(u).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }
  function curtas() {
    if (fundo) return Promise.resolve(tel.concat(BASE, fundo));
    return json('../fundo/lista.json').then(function (j) {
      var f = (j && Array.isArray(j.musicas) ? j.musicas : []).filter(function (s) { return typeof s === 'string' && /^fundo\/[^\/]+$/.test(s); });
      fundo = f.map(function (s) { return { k: s, t: s.replace(/^fundo\//, '').replace(/\.\w+$/, '').replace(/[_-]+/g, ' ').replace(/(\D)(\d+)$/, '$1 $2').replace(/ +/g, ' ').replace(/^./, function (l) { return l.toUpperCase(); }), u: '../' + s, local: true }; });
      return tel.concat(BASE, fundo);
    });
  }
  function todas() {
    if (grande) return Promise.resolve(grande);
    return json(LISTA).then(function (j) {
      if (!j || !Array.isArray(j.musicas) || !/^https:\/\//.test(j.base || '')) return [];
      grande = j.musicas.filter(function (m) { return m && typeof m.k === 'string' && (m.u || typeof m.f === 'string'); }).map(function (m) {
        return { k: m.k, t: String(m.t || m.f).slice(0, 90), a: String(m.a || '').slice(0, 60), u: /^https:\/\//.test(m.u || '') ? m.u : j.base + encodeURIComponent(m.f).replace(/%20/g, '+') };
      });
      return grande;
    });
  }
  function liso(s) { s = String(s).toLowerCase(); return s.normalize ? s.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : s; }
  function procurar(q) {
    var ps = liso(q).split(/\s+/).filter(Boolean);
    return Promise.all([curtas(), ps.length ? todas() : Promise.resolve([])]).then(function (r) {
      return r[0].concat(r[1]).filter(function (m) { var s = liso(m.t + ' ' + (m.a || '')); return ps.every(function (p) { return s.indexOf(p) >= 0; }); }).slice(0, 40);
    });
  }
  function porChave(k) { return curtas().then(function (c) { var i; for (i = 0; i < c.length; i++) if (c[i].k === k) return c[i]; return todas().then(function (g) { for (i = 0; i < g.length; i++) if (g[i].k === k) return g[i]; return null; }); }); }
  /* músicas que vieram do telefone: ficam as 6 últimas, só na memória */
  function junta(m) { tel.unshift(m); while (tel.length > 6) { var v = tel.pop(); if (v.u) try { URL.revokeObjectURL(v.u); } catch (e) { } } }
  G.Musicas = { abertura: ABERTURA, contas: CONTAS, roda: RODA, junta: junta, doTelefone: function () { return tel; }, curtas: curtas, procurar: procurar, porChave: porChave };
})(this);
