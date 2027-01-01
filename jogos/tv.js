/* FF JOGOS · ecrã da TV: ligação ao telefone, sala, contagem, jogo e classificação */
(function () {
  'use strict';
  function $(i) { return document.getElementById(i); }
  function agora() { return performance.now() / 1000; }
  function param(n) { var m = new RegExp('[?&]' + n + '=([^&]+)').exec(location.search); return m ? decodeURIComponent(m[1]) : ''; }
  var M = window.Motor, C = window.Cen, S = window.Som, G = window.Jogos;
  var CORES = ['#ff4f93', '#FFD400', '#3db7ff', '#53d06a', '#ff8a3c', '#b98cff'];
  var E = { fase: 'ligar', jogo: 'danca', estilo: 'fantasia', cena: 'auto', real: false, dur: 120, max: 2, mus: { k: 'ffbatida', t: 'Batida FF (rápida)', bpm: 132 }, nomes: ['', '', '', '', '', ''], lista: [], li: 0, cat: 0, nivel: 1, expl: true, modo: 'todos', camp: null, passo: 'num', quem: 0, plano: [1, 1, 1, 1, 1], quais: [[], [], [], [], []], uso: {}, regOk: false, tel: false, gestos: true };
  var insc = [null, null, null, null, null, null], fatos = Fatos.baralha(), adm = null, exp = null, fala = { t: '', em: -9 }, NIV = ['', 'Fáceis', 'Médias', 'Difíceis'];
  var vivos = {}, jogs = [], K = null, jogo = null, foco = null, efeitos = [], conf = [], camOk = 0, posicionado = false, Z = 0, noite = [], fimT = 0, resultado = null;
  var tela = $('tela'), c = tela.getContext('2d'), W = 0, H = 0;
  try { var g0 = JSON.parse(localStorage.getItem('ffjogos') || '{}'); if (g0.max >= 2 && g0.max <= 6) E.max = g0.max | 0; plano(g0.plano); quais(g0.quais); if (g0.gestos === false) E.gestos = false; } catch (e) { }
  /* o ADM diz quantos jogos quer de cada modalidade (plano) e, se quiser, quais; os que faltam são sorteados, primeiro os menos jogados */
  function plano(v) { if (Array.isArray(v) && v.length === G.cats.length) E.plano = v.map(function (n, i) { return Math.max(0, Math.min(G.cats[i].js.length, Math.floor(Number(n)) || 0)); }); }
  function quais(v) { if (Array.isArray(v) && v.length === G.cats.length) E.quais = v.map(function (l, i) { return Array.isArray(l) ? G.cats[i].js.filter(function (k) { return l.indexOf(k) >= 0; }) : []; }); }
  function totalP() { return E.plano.reduce(function (a, b) { return a + b; }, 0); }
  function sorteia() { // uma de cada modalidade à vez, para variar
    var g = G.cats.map(function (x, i) { var q = E.quais[i], o = x.js.filter(function (k) { return q.indexOf(k) < 0; }).map(function (k) { return [(E.uso[k] || 0) + Math.random() * .9, k]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (z) { return z[1]; }); return q.concat(o).slice(0, E.plano[i]); }), l = [], n, i;
    for (n = 0; n < 9; n++) for (i = 0; i < g.length; i++) if (g[i][n]) l.push(g[i][n]); l.forEach(function (k) { E.uso[k] = (E.uso[k] || 0) + 1; }); return l.length ? l : ['danca'];
  }
  function novoCamp() { E.camp = { i: 0, js: sorteia(), p: [0, 0, 0, 0, 0, 0] }; E.jogo = E.camp.js[0]; E.cat = G.catDe(E.jogo); }
  function nProvas() { return E.camp ? E.camp.js.length : 0; }
  function ultima() { return !!E.camp && E.camp.i >= nProvas() - 1; }
  function ordem() { var i = E.camp.i; return (i > 1 && ultima() ? 'Última' : ['Primeira', 'Segunda', 'Terceira', 'Quarta', 0, 0, 0, 0, 0, 'Décima'][i] || 'Próxima') + ' prova: '; }
  /* com o telefone do ADM ligado não há menu na TV: volta-se sempre ao ecrã de preparação, que está no telefone */
  function menu() { if (E.tel) monta('num', 0); else { fase('sala'); pintaSala(); } }
  /* playlist: cada jogo começa com a música seguinte e, quando uma acaba, entra a próxima */
  /* cada jogo novo leva a música seguinte da roda (na série individual todos têm a mesma, para ser justo). A Matemática tem música própria.
     Se o ADM escolheu música ou playlist, manda a escolha dele */
  var nRoda = Math.floor(Math.random() * Musicas.roda.length), daCasa = null;
  function rodaMus() { if (G.cats[G.catDe(E.jogo)].k === 'contas') daCasa = Musicas.contas; else proxRoda(); }
  function proxRoda() { nRoda = (nRoda + 1) % Musicas.roda.length; daCasa = Musicas.roda[nRoda]; }
  function nomeMus() { return E.minha ? E.mus.t : 'Músicas do FF (alternam)'; }
  function tocaMus() { if (!E.minha && !daCasa) rodaMus(); if (!E.minha) S.tocar(daCasa); else S.tocar(E.mus, E.lista.length > 1); E.tM = agora(); }
  function proxMus(toca) { if (E.lista.length < 1) return; E.li = (E.li + 1) % E.lista.length; E.mus = E.lista[E.li]; if (toca) tocaMus(); enviar(); }
  function guarda() { try { localStorage.setItem('ffjogos', JSON.stringify({ max: E.max, plano: E.plano, quais: E.quais, gestos: E.gestos })); } catch (e) { } }
  function veste(n, cara) { var i = insc[n]; if (!i || !i.foto) return cara; return E.estilo === 'rosto' ? { j: i.foto.j, b: cara && cara.b, r: cara ? cara.r : i.foto.r } : i.foto; }
  function ocupados() { return insc.filter(Boolean).length; }
  S.pessoas = function () { return [0, 1, 2, 3, 4, 5].map(nome); };
  function nome(n) { return (insc[n] && insc[n].nome) || E.nomes[n] || 'Jogador ' + (n + 1); }
  function tam() { var r = innerWidth / innerHeight, h = Math.min(720, innerHeight * (window.devicePixelRatio || 1)); H = tela.height = Math.round(h); W = tela.width = Math.round(h * r); Z = 0; }
  addEventListener('resize', tam); tam();
  var avT = 0; function aviso(t, seg) { var a = $('aviso'); a.textContent = t; a.style.display = t ? 'block' : 'none'; clearTimeout(avT); if (t && seg) avT = setTimeout(function () { a.style.display = 'none'; }, seg * 1000); }

  /* ---------- ecrãs ---------- */
  var VS = { ligar: 'vLigar', montar: 'vJogo', sala: 'vSala', abertura: 'vJogo', tabela: 'vJogo', explica: 'vJogo', registo: 'vJogo', foco: 'vJogo', jogo: 'vJogo', rufo: 'vJogo', fim: 'vFim' };
  function fase(f) {
    if (E.fase === 'ligar' && f !== 'ligar') S.some(1.5); // a música da abertura baixa e pára quando o ADM liga
    E.fase = f; $('rel').style.visibility = ''; ['vLigar', 'vSala', 'vJogo', 'vFim'].forEach(function (v) { $(v).className = 'v' + (VS[f] === v ? ' on' : ''); });
    $('gM').style.order = 0; $('gN').style.fontSize = f === 'foco' ? '17vmin' : ''; $('gN').textContent = $('gM').textContent = $('gR').textContent = ''; $('bAssim').style.display = 'none'; $('bSalta').style.display = f === 'explica' || f === 'abertura' || f === 'tabela' ? '' : 'none'; if (f === 'explica' || f === 'abertura' || f === 'tabela') { $('rel').textContent = ''; $('rel').className = 'rel marca'; $('pts').innerHTML = ''; }
    $('bConta').style.display = 'none'; $('bParar').style.display = f === 'montar' ? 'none' : ''; if (f === 'montar') { $('rel').textContent = ''; $('rel').className = 'rel marca'; $('pts').innerHTML = ''; }
    setTimeout(function () { var a = { ligar: 'bLocal', sala: 'bGo', abertura: 'bSalta', tabela: 'bSalta', explica: 'bSalta', foco: 'bParar', jogo: 'bParar', fim: 'bOutra' }[f], e = a && $(a); if (e && f !== 'ligar') e.focus(); }, 60); enviar();
  }
  function roda(l, v) { return l[(l.indexOf(v) + 1) % l.length]; }
  function bt(html, f, cl, id) { var b = document.createElement('button'); b.type = 'button'; if (cl) b.className = cl; if (id) b.id = id; html.forEach(function (h) { if (typeof h === 'string') b.appendChild(document.createTextNode(h)); else { var x = document.createElement(h[0]); x.textContent = h[1]; b.appendChild(x); } }); b.onclick = f; return b; }
  function pintaSala() {
    var foc = document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute('data-f'), a = $('jogs'), o = $('ops'), ct = $('cats'); a.innerHTML = o.innerHTML = ct.innerHTML = '';
    function mete(p, k, b) { b.setAttribute('data-f', k); p.appendChild(b); if (k === foc && E.fase === 'sala') b.focus(); }
    G.cats.forEach(function (x, i) { mete(ct, 'c' + i, bt([x.t], function () { cmd({ a: 'cat', v: i }); }, i === E.cat ? 'on' : '')); });
    mete(ct, 'abe', bt(['Apresentação do FF'], function () { cmd({ a: 'abertura' }); }, 'camp'));
    mete(ct, 'camp', bt(['Campeonato: ' + totalP() + ' provas'], function () { cmd({ a: 'camp' }); }, 'camp'));
    G.cats[E.cat].js.forEach(function (k) { var d = G.def[k]; mete(a, 'j' + k, bt([d.nome, ['span', d.desc]], function () { cmd({ a: 'jogo', v: k }); }, k === E.jogo ? 'on' : '')); });
    mete(o, 'max', bt(['Pessoas: ', ['b', String(E.max)]], function () { cmd({ a: 'max', v: E.max >= 6 ? 2 : E.max + 1 }); }));
    mete(o, 'modo', bt(['Jogam: ', ['b', E.modo === 'um' ? 'um de cada vez' : 'todos juntos']], function () { cmd({ a: 'modo', v: E.modo === 'um' ? 'todos' : 'um' }); }));
    mete(o, 'cen', bt(['Cenário: ', ['b', tituloCena()]], function () { cmd({ a: 'cena', v: roda(CENAS, E.real ? 'camara' : E.cena) }); }));
    if (G.def[E.jogo].conta) mete(o, 'niv', bt(['Contas: ', ['b', NIV[E.nivel]]], function () { cmd({ a: 'nivel', v: E.nivel % 3 + 1 }); }));
    mete(o, 'exp', bt(['Explicação: ', ['b', E.expl ? 'Sim' : 'Não']], function () { cmd({ a: 'expl', v: !E.expl }); }));
    mete(o, 'mus', bt([E.lista.length > 1 ? 'Playlist (' + E.lista.length + '): ' : 'Música: ', ['b', nomeMus()]], abreMus));
    if (G.def[E.jogo].tempo) mete(o, 'dur', bt(['Tempo: ', ['b', E.dur / 60 + ' min']], function () { cmd({ a: 'dur', v: roda([60, 120, 180], E.dur) }); }));
    mete(o, 'pos', bt(['Registar corpos'], function () { cmd({ a: 'registar' }); }));
    if (!E.tel) mete(o, 'est', bt(['Estórias do Pálankis'], function () { location.href = 'estorias.html'; }));
    mete(o, 'sair', bt(['Sair'], function () { maisUma(this, sair); }));
    mete(o, 'go', bt(['Começar'], function () { cmd({ a: 'comecar' }); }, 'go', 'bGo'));
  }
  var CENAS = ['auto'].concat(C.nomes, ['camara']);
  function tituloCena() { return E.real ? 'Câmara real' : E.cena === 'auto' ? 'Muda sozinho' : C.titulos[E.cena]; }

  /* ---------- comandos (da TV e dos telefones passam todos por aqui) ---------- */
  function cmd(m) {
    var v = m.v, d;
    if (E.fase === 'ligar' && /^(comecar|posicionar|registar|sala|camp|abertura)$/.test(m.a)) return;
    switch (m.a) {
      case 'jogo': if (G.lista.indexOf(v) >= 0 && (E.fase === 'sala' || E.fase === 'ligar')) { E.jogo = v; E.cat = G.catDe(v); } break;
      case 'cat': if (G.cats[v] && (E.fase === 'sala' || E.fase === 'ligar')) { E.cat = v; if (G.catDe(E.jogo) !== v) E.jogo = G.cats[v].js[0]; } break;
      case 'modo': if (v === 'todos' || v === 'um') E.modo = v; break;
      case 'nivel': if (v === 1 || v === 2 || v === 3) E.nivel = v; break;
      case 'expl': E.expl = !!v; break;
      case 'gestos': E.gestos = !!v; break;
      case 'tira': if (insc[v]) { insc[v] = null; avisaInsc(); } break;
      case 'camp': if (E.fase === 'sala') { novoCamp(); arranca(); } break;
      case 'plano': plano(v); break;
      case 'quais': quais(v); break;
      case 'passo': if ((E.fase === 'ligar' || E.fase === 'sala' || E.fase === 'fim' || E.fase === 'montar') && /^(num|quem|foto|camara|contar)$/.test(v)) { d = Math.floor(Number(m.i)) || 0; monta(v, d >= 0 && d < E.max ? d : 0); } break;
      case 'limpa': if (E.fase === 'ligar' || E.fase === 'sala' || E.fase === 'fim' || E.fase === 'montar') { insc.forEach(function (o, i) { insc[i] = null; }); perfil = [null, null, null, null, null, null]; E.nomes = ['', '', '', '', '', '']; fatos = Fatos.baralha(); E.regOk = false; avisaInsc(); } break;
      case 'abertura': if (E.fase === 'sala' || E.fase === 'fim') abertura(); break;
      case 'saltar': if (tb) { tb = null; S.calar(); arranca(false, false); } else if (ab && /^(voo|entra)$/.test(ab.f)) { if (ab.acaba) { var fv = ab.acaba; ab.acaba = null; fv(); } } else if (ab) fimAbertura(); else if (reg && !reg.pausa) proximoReg(); else if (exp) exp.fim = true; break;
      case 'fato': if (E.fase === 'ligar' || E.fase === 'sala' || E.fase === 'fim' || E.fase === 'montar') escolhe(Number(m.i), v); break;
      case 'cena': if (v === 'camara') { if (demo) { aviso('A demonstração não tem câmara.', 3); E.cena = 'auto'; } else if (camCon && camCon.relevo) { aviso('A câmara real só funciona com os dois aparelhos no mesmo Wi-Fi.', 5); } else E.real = true; } else if (CENAS.indexOf(v) >= 0) { E.real = false; E.cena = v; } vista(); break;
      case 'dur': if ([60, 120, 180].indexOf(v) >= 0) E.dur = v; break;
      case 'max': v = Math.round(Number(v)); if (v >= 2 && v <= 6) { if (v > E.max) E.regOk = false; E.max = v; insc.forEach(function (o, i) { if (o && i >= v) insc[i] = null; }); avisaInsc(); if (local) local.maximo(v); if (demo) demo.n = v; } break;
      case 'plmais': if (typeof v === 'string' && E.lista.length < 40) { var jaT = E.mus && E.mus.k === v ? Promise.resolve(E.mus) : Musicas.porChave(v); jaT.then(function (x) { if (!x || x.k === 'ffroda' || E.lista.some(function (y) { return y.k === x.k; })) return; E.minha = true; E.lista.push(x); if (E.lista.length === 1) { E.li = 0; E.mus = x; } if (E.fase === 'sala') pintaSala(); enviar(); }); } break;
      case 'plmenos': if (E.lista[v]) { E.lista.splice(v, 1); if (E.li >= v && E.li > 0) E.li--; if (E.lista.length) E.mus = E.lista[E.li]; else E.minha = false; } break;
      case 'pllimpa': E.minha = false; E.lista = []; E.li = 0; break;
      case 'plprox': proxMus(!!(K && E.fase === 'jogo')); break;
      case 'mus': if (typeof v === 'string') Musicas.porChave(v).then(function (x) { if (x) { E.minha = x.k !== 'ffroda'; if (E.minha) E.mus = x; else E.lista = []; E.lista.forEach(function (y, i) { if (y.k === x.k) E.li = i; }); if (K && E.fase === 'jogo') tocaMus(); pintaSala(); enviar(); } }); break;
      case 'nome': d = Number(m.i); if (d >= 0 && d < 6 && d === Math.floor(d) && typeof v === 'string') { E.nomes[d] = v.replace(/[\u0000-\u001f]/g, '').trim().slice(0, 14); jogs.forEach(function (j) { j.nome = nome(j.n); }); if (K) pintaPts(); } break;
      case 'registar': if (E.fase === 'sala' || (E.fase === 'montar' && camCon)) { if (demo) { aviso('A demonstração não precisa de registo.', 3); break; } comecaRegisto(); } break;
      case 'posicionar': if (E.fase === 'sala') entraFoco('sala'); break;
      case 'comecar':
        if (E.fase === 'montar') { if (E.regOk && ocupados() === E.max && totalP()) { mt = null; E.camp = null; primeiraProva(); } }
        else if (E.fase === 'fim' && E.camp) primeiraProva();
        else if (E.fase === 'sala' || E.fase === 'fim') { E.camp = null; arranca(); } break;
      case 'assim': if (foco) foco.assim = true; break;
      case 'sair': sair(); break;
      case 'parar': case 'sala': if (E.fase !== 'ligar' && E.fase !== 'montar' && E.fase !== 'sala') { E.camp = null; serie = null; E.segue = false; S.calar(); acabaSom(); menu(); } break;
    }
    guarda(); if (E.fase === 'sala') pintaSala(); enviar();
  }
  /* sair: apaga tudo (selfies, nomes, pontos), larga o telefone e volta à página de abertura, com o código QR */
  function sair() {
    if (E.fase === 'ligar') return; var a = adm, b = camCon; S.calar(); acabaSom(); E.camp = serie = null; E.segue = E.regOk = E.tel = E.saltou = E.disse = E.minha = E.real = false; E.local = ''; E.lista = []; E.li = 0; E.nomes = ['', '', '', '', '', '']; noite = []; resultado = null; jogs = []; vivos = {}; conf = [];
    insc.forEach(function (x, i) { insc[i] = null; }); perfil = [null, null, null, null, null, null]; fatos = Fatos.baralha(); demo = null;
    if (local) { local.parar(); local = null; var st = $('cam').srcObject; if (st) st.getTracks().forEach(function (x) { x.stop(); }); $('cam').srcObject = null; } $('bLocal').disabled = false; $('erL').textContent = '';
    vista(); adm = camCon = null; manda(a, { t: 'saiu' }); if (b !== a) manda(b, { t: 'saiu' });
    guia.on = null; guia.k = 0; qc = null; exOn = false; vi = null; aviso(''); fase('ligar'); S.tocar(Musicas.abertura);
  }
  /* pede um segundo toque, para ninguém sair sem querer */
  function maisUma(b, f) { var tx = b.textContent; if (b._t) { clearTimeout(b._t); b._t = 0; b.textContent = b._x; f(); return; } b._x = tx; b.textContent = 'Sair mesmo?'; b._t = setTimeout(function () { b._t = 0; b.textContent = tx; }, 3500); }
  function acabaSom() { S.parar(); K = null; jogo = null; foco = null; resultado = null; exp = null; reg = null; ab = null; tb = null; mt = null; $('bSalta').textContent = 'Saltar explicação'; }

  /* ---------- pessoas ---------- */
  function aoPoses(m) {
    var r = M.lerPoses(m), t = agora(), i, p, v, ms = Number(m.ms) / 1000; if (!r) return;
    camOk = t; camA = r.a;
    for (i = 0; i < r.ps.length; i++) {
      p = r.ps[i]; v = vivos[p.id]; if (!v) v = vivos[p.id] = { id: p.id, corpo: new M.Corpo(), cara: null, desde: t };
      v.corpo.ver(p.k, isFinite(ms) ? ms : t); v.t = t; if (!v.d) v.d = p.k.map(function (q) { return q.slice(); });
    }
    if (K && E.fase === 'jogo') {
      ligaRastos(t); jogs.forEach(function (j) { v = vivos[j.rasto]; if (!v || v.t !== t) return; troca(j, v); if (j.corpo.tSalto !== j._ts) { j._ts = j.corpo.tSalto; j.tSalto = t; } if (jogo.pose) jogo.pose(j, t); });
    }
  }
  var camA = 1.6;
  /* quem sai e volta a entrar na imagem recebe um número novo da câmara: aqui volta a ser o mesmo jogador */
  function troca(j, v) { if (j.corpo !== v.corpo) { v.corpo.saltos = j.corpo.saltos; j.corpo = v.corpo; } }
  function ligaRastos(t) {
    var usados = {}, perdidos = [], livres = [], k;
    jogs.forEach(function (j) { var v = vivos[j.rasto]; if (v && t - v.t < .7) { usados[j.rasto] = 1; j.x = v.corpo.anca[0]; } else perdidos.push(j); });
    if (!perdidos.length) return;
    for (k in vivos) if (!usados[k] && t - vivos[k].t < .3) livres.push(vivos[k]);
    while (perdidos.length && livres.length) {
      var m = 1e9, a = 0, b = 0; perdidos.forEach(function (j, i) { livres.forEach(function (v, q) { var d = Math.abs(j.x - v.corpo.anca[0]); if (d < m) { m = d; a = i; b = q; } }); });
      perdidos[a].rasto = livres[b].id; perdidos.splice(a, 1); livres.splice(b, 1);
    }
  }
  var CF = .715; // chão durante a contagem, para as mensagens caberem por baixo
  function gente() { var t = agora(), l = [], k; for (k in vivos) { if (t - vivos[k].t > 1.5) { if (t - vivos[k].t > 20) delete vivos[k]; continue; } l.push(vivos[k]); } l.sort(function (a, b) { return b.corpo.tor - a.corpo.tor; }); l = l.slice(0, E.max); l.sort(function (a, b) { return a.corpo.anca[0] - b.corpo.anca[0]; }); return numera(l); }
  function aoCara(m) {
    var img = /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/, v = vivos[Number(m.i)], o; if (!v || typeof m.j !== 'string' || m.j.length > 20000 || (m.j && !img.test(m.j))) return;
    o = { j: null, b: null, r: (Array.isArray(m.r) ? m.r : []).slice(0, 6).map(function (x) { return /^#[0-9a-f]{6}$/.test(x) ? x : ''; }) };
    if (!m.j && v.cara && v.cara.j) o.j = v.cara.j; // já havia uma boa: fica essa
    function veste() { v.cara = o; v.nova = (v.nova || 0) + 1; jogs.forEach(function (j) { if (j.rasto === v.id) j.cara = o; }); }
    function carrega(k, src) { var im = new Image(); im.onload = function () { o[k] = im; if (k === 'j') veste(); }; im.src = src; }
    if (typeof m.b === 'string' && m.b.length < 20000 && img.test(m.b)) carrega('b', m.b); if (m.j) carrega('j', m.j); else veste();
  }
  function pedeCaras() { if (local) local.caras(function (l) { l.forEach(aoCara); }); else if (camCon) manda(camCon, { t: 'caras' }); }

  /* ---------- o FF explica os passos ---------- */
  function arranca(junta, dito) { acabaSom(); rodaMus(); serie = E.modo === 'um' && !G.def[E.jogo].grupo ? { i: 0, res: [] } : null; if (!E.expl) { entraFoco('jogo'); return; } exp = { i: -1, fim: false, id: {} }; var d = G.def[E.jogo], ps = Passos[E.jogo], eu = exp; fase('explica');
    (dito ? Promise.resolve() : S.falar((E.camp ? ordem() : 'O próximo jogo é: ') + d.nome + '.', junta)).then(function () { return passo(0); });
    function passo(i) { if (exp !== eu) return; if (eu.fim || i >= ps.length) { eu.fim = true; return; } eu.i = i; return S.falar(ps[i][0], true).then(function () { return new Promise(function (ok) { setTimeout(ok, 450); }); }).then(function () { return passo(i + 1); }); } }
  function linhas(tx, max, tam) { c.font = '700 ' + Math.round(tam) + 'px "Segoe UI",system-ui,Roboto,Arial,sans-serif'; var w = tx.split(' '), l = [], a = ''; w.forEach(function (x) { if (a && c.measureText(a + ' ' + x).width > max) { l.push(a); a = x; } else a = a ? a + ' ' + x : x; }); if (a) l.push(a); return l; }
  /* o FF aparece sempre que fala, com o gesto certo e a legenda ao lado */
  function falando(t) { return !!fala.t && (S.aFalar || t - fala.em < Math.max(1.6, fala.t.length * .055)); }
  /* FF de corpo inteiro, com os pés em y e altura total h */
  function ffPe(x, y, h, t, calado, anda) { var k = h / (1 + Apresentador.PE); return Apresentador.desenha(c, x, y - k * Apresentador.PE, k, t, { fala: falando(t), texto: fala.t, em: fala.em, calado: calado, anda: anda, passo: x / (k * .785) * 6.2832 * (anda || 1) }); }
  /* vai de a até b (frações da largura) em s segundos: devolve a posição e o sentido */
  function anda(a, b, q, s) { var u = Math.min(1, Math.max(0, q / s)); if (a === b || u >= 1) return [b, 0]; return [a + (b - a) * (u < .1 ? u * u * 5 : u > .9 ? .9 - (1 - u) * (1 - u) * 5 : u - .05) / .9, b > a ? 1 : -1]; }
  /* antes da contagem o FF ajuda a arrumar as pessoas; quando a contagem começa, sai do campo a andar.
     Durante o jogo só espreita, de meio corpo, quando há uma novidade para dizer */
  var ffX = .095, ffM = 0, ffT = -9;
  function novidade(t) { if (falando(t) && !/^\d+$/.test(fala.t)) ffT = t; return t - ffT < 1.4; }
  function espreita(t, dt, calado) { var a = novidade(t); ffM += ((a ? 1 : 0) - ffM) * Math.min(1, dt * (a ? 9 : 5)); if (ffM < .02) return; apresentador(W * .09, H * (1 + .46 * (1 - ffM)), H * .4, t, calado); if (ffM > .75) balao(W * .015, H * .585, t, W * .165, true); }
  function ffFoco(t, dt) {
    var alvo = foco.n > 0 ? -.16 : .095, d = alvo - ffX, passo = dt * .15; if (!foco.v) { foco.v = 1; ffX = foco.n > 0 ? ffX : .095; ffM = 0; } ffX = Math.abs(d) < passo ? alvo : ffX + (d > 0 ? passo : -passo);
    if (ffX > -.15) { ffPe(W * ffX, H * .97, H * .48, t, 'convidando', ffX === alvo ? 0 : d > 0 ? 1 : -1); if (ffX === .095) balao(W * .02, H * .47, t); ffT = -9; } else espreita(t, dt, 'convidando');
  }
  function apresentador(x, y, h, t, calado) { return Apresentador.desenha(c, x, y, h, t, { fala: falando(t), texto: fala.t, em: fala.em, calado: calado, busto: true }); }
  function balao(x, y, t, larg, curto, gr) {
    if (!falando(t) || /^\d+$/.test(fala.t)) return; var tx = fala.t, tam = H * (gr || .025), l, i, h, w = 0; if (curto) tx = (tx.match(/^[^.!?]*[.!?]?(\s[^.!?]*\?)?/) || [tx])[0]; l = linhas(tx, larg || W * .2, tam); if (l.length > 5) l = l.slice(0, 5); h = l.length * tam * 1.28 + tam; for (i = 0; i < l.length; i++) w = Math.max(w, c.measureText(l[i]).width); w += tam * 1.4;
    c.fillStyle = '#fff'; c.fillRect(x, y - h, w, h); C.poli(c, [[x + w * .35, y - 1], [x + w * .35 + tam * 1.2, y - 1], [x + w * .35 + tam * .3, y + tam * .9]]); c.fillStyle = '#1a0a10'; c.textAlign = 'left'; c.textBaseline = 'top'; for (i = 0; i < l.length; i++) c.fillText(l[i], x + tam * .7, y - h + tam * .55 + i * tam * 1.28);
  }
  var ESQ = .205, LARG = .69; // zona dos jogadores: à esquerda fica o apresentador
  function pintaExplica(t) {
    var ps = Passos[E.jogo], d = G.def[E.jogo], i, y = H * .27, x = W * .31, tam = H * .038; c.fillStyle = 'rgba(18,6,12,.5)'; c.fillRect(0, 0, W, H); ffPe(W * .15, H * .95, H * .77, t);
    c.fillStyle = 'rgba(18,6,12,.9)'; c.fillRect(x - H * .04, H * .14, W * .43, H * .74); c.textAlign = 'left'; c.textBaseline = 'top'; c.fillStyle = '#FFD400'; c.font = '800 ' + Math.round(H * .055) + 'px "Segoe UI",system-ui,Roboto,Arial,sans-serif'; c.fillText(d.nome, x, H * .165);
    if (E.camp) { c.fillStyle = '#ff9ac2'; c.font = '700 ' + Math.round(H * .026) + 'px "Segoe UI",system-ui,Roboto,Arial,sans-serif'; c.fillText('Prova ' + (E.camp.i + 1) + ' de ' + nProvas() + ': ' + G.cats[E.cat].t, x, H * .235); }
    y = H * .3; for (i = 0; i < ps.length; i++) { var on = i === exp.i, l = linhas(ps[i][0], W * .335, tam); c.globalAlpha = i > exp.i ? .3 : on ? 1 : .7; c.fillStyle = on ? '#ff4f93' : '#6b4658'; C.circ(c, x + H * .026, y + H * .026, H * .032); c.fillStyle = on ? '#000' : '#fff'; c.textAlign = 'center'; c.fillText(i + 1, x + H * .026, y + H * .004); c.textAlign = 'left'; c.fillStyle = '#fff'; l.forEach(function (q, n) { c.fillText(q, x + H * .08, y + n * tam * 1.25); }); y += Math.max(1, l.length) * tam * 1.25 + H * .045; c.globalAlpha = 1; }
    var m = ps[Math.max(0, exp.i)][1], s = H * .13, bx = W * .87, by = H * .84; c.fillStyle = 'rgba(255,212,0,.9)'; c.beginPath(); c.ellipse(bx, by + s * .1, s * 1.15, s * .3, 0, 0, 7); c.fill(); C.boneco(c, Mimo(m, t).map(function (p) { return [bx + p[0] * s, by + (p[1] - 1.4) * s]; }), s, { estilo: 'fantasia', fato: 'heroi', cor: '#3db7ff', n: 2, feliz: .7, t: t });
  }

  /* ---------- abertura: um lugar de Angola, a chegada do FF e os concorrentes ---------- */
  var ab = null, ORDL = null;
  function abertura() {
    var ch = Lugares.tipos, eu, l; if (!ORDL || !ORDL.length) ORDL = Lugares.lista.slice().sort(function () { return Math.random() - .5; });
    S.calar(); acabaSom(); E.camp = null; serie = null; l = ORDL.pop(); E.local = l; E.nCh = ((E.nCh == null ? Math.floor(Math.random() * 3) : E.nCh) + 1) % ch.length; E.ola = true;
    var ajs = Fatos.lista.filter(function (k) { return k !== 'palankis'; }); eu = ab = { l: l, ch: Lugares.mar[l] || ch[E.nCh], pas: [], f: 'lugar', t0: agora(), i: -1, aj: ajs[Math.floor(Math.random() * ajs.length)] }; Fotos.carrega(l); $('bSalta').textContent = 'Saltar apresentação'; fase('abertura'); if (!E.minha) proxRoda(); musLugar();
    function musLugar() { S.tocar(E.minha ? E.mus : daCasa); }
    /* o filme do Pálankis: anda ao tempo da música dele; o botão Saltar passa logo para a chegada */
    function filme() { return cinema('entra', Entrada).then(function () { return cinema('voo', Palankis); }); }
    /* a entrada (o imbondeiro abre-se e a câmara mostra-o aos poucos) e depois o filme */
    function cinema(f, F) { if (!vivo() || f === 'entra' && !Entrada.pronta()) return Promise.resolve(); ab.f = f; ab.t0 = ab.tu = agora(); ab.u = 0; $('bSalta').textContent = f === 'voo' ? 'Saltar o filme' : 'Saltar a entrada'; enviar(); S.tocar(F.musica); return new Promise(function (ok) { ab.acaba = function () { $('bSalta').textContent = 'Saltar apresentação'; enviar(); ok(); }; }); }
    function vivo() { return ab === eu; } function pausa(s) { return new Promise(function (ok) { setTimeout(ok, s * 1000); }); }
    function diz(t) { return vivo() ? S.falar(t, true) : null; }
    pausa(4.4).then(function () { if (!vivo()) return; ab.f = 'chega'; ab.t0 = agora(); if (ab.ch === 'paraquedas') S.vento(); else if (ab.ch === 'canoa') S.agua(); else S.motor(); return pausa(3); })
      .then(function () { if (!vivo()) return; S.palmas(); return pausa(Lugares.dur - 3); })
      .then(function () { if (!vivo()) return; ab.f = 'fala'; ab.t0 = agora(); ab.de = Lugares.px; ab.vem = true; return diz('Cá estou eu novamente!'); }).then(function () { return diz('E para esse momento vou chamar o nosso super-herói, Pálankis, que vai nos explicar que lugar é esse que estamos.'); }).then(function () { return pausa(.3); }).then(filme)
      .then(function () { if (!vivo()) return; ab.f = 'pousa'; ab.t0 = agora(); ab.x = .62; S.vento(); return pausa(1.5); }).then(function () { if (vivo()) S.palmas(); return pausa(2); })
      .then(function () { if (!vivo()) return; ab.f = 'pal'; ab.t0 = agora(); S.some(1.2); setTimeout(function () { if (vivo()) musLugar(); }, 1300); return diz('Olá, amigos! Eu sou o Pálankis, o super-herói da natureza!'); }).then(function () { return diz(Lugares.def[l].f); }).then(function () { return conta(0); })
      .then(function () { if (vivo()) { ab.f = 'adeus'; ab.t0 = agora(); } return diz('E hoje os jogos serão aqui!'); }).then(function () { return diz('Cuidem bem da natureza. Agora tenho de voltar para a Floresta do Maiombe. Adeus, amigos!'); }).then(function () { if (!vivo()) return; ab.f = 'parte'; ab.t0 = agora(); S.vento(); return pausa(1.9); })
      .then(function () { if (vivo()) { ab.f = 'conc'; ab.i = -1; ab.t0 = agora(); } return diz('Vamos conhecer os concorrentes!'); })
      .then(function () { return um(0); }).then(function () { if (!vivo()) return; ab.f = 'todos'; ab.t0 = agora(); S.palmas(); return diz('Palmas para todos eles!'); }).then(function () { return pausa(.3); }).then(function () { return diz('Estão prontos? Então, vamos aos jogos!'); }).then(function () { return diz('Em três, dois, um… Comecem o desafio!'); }).then(function () { if (vivo()) fimAbertura(); });
    function conta(n) { var d = Lugares.def[l].i; if (!vivo() || n >= d.length) { return; } if (!n) ab.ti = agora(); ab.f = 'info'; ab.n = n; ab.t0 = agora(); ab.de = ab.x || .31; ab.x = Math.floor(n / 2) % 2 ? .8 : .2; ab.pas = ab.pas.concat(Passam.lote(l, n, agora())); return diz(d[n][0]).then(function () { return pausa(.45); }).then(function () { return conta(n + 1); }); }
    /* o FF chama sem dizer o nome (só aparece escrito); cada um entra a correr, dá o seu toque de dança e o FF ri-se */
    function um(n) { if (!vivo() || n >= E.max) return; var ch = diz(!n ? 'Que entre o primeiro!' : n === E.max - 1 ? 'E para fechar, o último!' : n % 2 ? 'E agora, o próximo!' : 'Venha daí mais um!');
      return pausa(.8).then(function () { if (!vivo()) return; ab.i = n; ab.t0 = agora(); ab.cima = false; S.vai(); return ch; }).then(function () { return pausa(.4); }).then(function () { if (vivo()) S.risada('todos', true); return pausa(2.6); }).then(function () { if (vivo()) S.risada('ff', true); return pausa(2.2); }).then(function () { if (vivo()) { ab.cima = true; S.palmas(); } return pausa(.7); }).then(function () { return um(n + 1); });
    }
  }
  /* ---------- preparação: o ADM faz tudo num só telefone e o FF vai dizendo o que falta ----------
     num: quantos jogam · foto: selfie e nome de cada um · camara: pôr o telefone no sítio · contar: carregar em "Contagem de registo" */
  var GUIA = [['Olá! Eu sou o FF, o vosso novo amigo!', 0], ['Para jogar é muito simples.', 0], ['Basta utilizar um telemóvel como principal.', 0], ['Apontem a câmara ao código QR que está na tela para abrir a ligação.', 1], ['No telefone, escolham quantos vão jogar e quantos jogos de cada modalidade.', 2], ['Tirem uma foto para cada concorrente e escrevam o nome.', 3], ['Depois, ponham o telefone na horizontal, para que a câmara de frente apanhe todos para o registo da posição de cada um.', 4], ['No fim, carreguem em Contagem de registo. Irei chamar um de cada vez, e o jogo abre sozinho!', 5], ['Estão preparados? Podemos começar!', 0]];
  function guia() {
    var eu = guia.on = {}, li = $('vLigar').querySelectorAll('.lig li'); guia.k = 0; S.calar(); if (S.mudo()) aviso('Carreguem em OK ou toquem no ecrã para ouvir o FF', 7);
    function luz(n) { for (var i = 0; i < li.length; i++) li[i].className = i === n - 1 ? 'on' : ''; }
    function um(i) { if (guia.on !== eu || E.fase !== 'ligar') { luz(0); return; } guia.k = i < GUIA.length ? i : 0; if (i >= GUIA.length) { luz(0); setTimeout(function () { if (guia.on === eu) um(0); }, 22000); return; } luz(GUIA[i][1]); var t0 = guia.t0 = agora(); S.falar(GUIA[i][0], true).then(function () { setTimeout(function () { um(i + 1); }, Math.max(350, (Exemplo.MIN[i] - agora() + t0) * 1000)); }); }
    um(0);
  }
  var mt = null, QUAL = ['primeiro', 'segundo', 'terceiro', 'quarto', 'quinto', 'sexto'];
  function monta(p, n) {
    var igual = mt && E.fase === 'montar' && E.passo === p && E.quem === n, antes = mt, nm; if (igual) return; if (E.fase !== 'montar') { if (E.fase === 'ligar') S.some(1.5); S.calar(); acabaSom(); guia.on = null; aviso(''); E.local = ''; mt = { t0: agora() }; fase('montar'); } else mt = { t0: agora(), novo: antes && antes.novo };
    nm = p !== 'num' && antes && antes.novo && !antes.novo.dito ? antes.novo : null; if (nm) nm.dito = 1; E.passo = p; E.quem = n; E.ola = true;
    function txt() { return p === 'num' ? (E.regOk && ocupados() === E.max ? 'Está tudo pronto! Carreguem em Começar os jogos.' : 'Agora escolham quantos vão jogar, e quantos jogos querem de cada modalidade.') : p === 'quem' ? (ocupados() ? 'E agora, o próximo!' : 'Tirem uma foto para cada concorrente e escrevam o nome.') : p === 'foto' ? 'Agora a selfie do ' + QUAL[n] + ' concorrente. Depois escrevam o nome.' : p === 'camara' ? 'Agora vamos posicionar a câmara. Ponham o telefone deitado, encostado a algo firme, a dois ou três metros de vocês.' : 'A câmara está pronta! Agora carreguem neste botão: Contagem de registo.'; }
    if (nm) { S.falar(nome(nm.n) + ' já está no jogo!'); if (p === 'camara') S.falar('Todos os concorrentes estão inscritos!', true); S.falar(txt(), true); } else { if (p === 'num' && !E.disse) { E.disse = true; S.falar('O telefone está ligado!'); S.falar(txt(), true); } else S.falar(txt()); }
    $('bConta').style.display = p === 'contar' ? '' : 'none'; if (p === 'contar') setTimeout(function () { $('bConta').focus(); }, 80); enviar();
  }
  /* telefone deitado, encostado a uma pilha de livros, a apanhar as pessoas */
  function telDeitado(x, y, s, t) {
    c.save(); c.translate(x, y); c.fillStyle = '#7a4b2a'; c.fillRect(-s * 1.5, 0, s * 3, s * .16); c.fillRect(-s * 1.2, s * .16, s * .14, s * 1.1); c.fillRect(s * 1.06, s * .16, s * .14, s * 1.1);
    [['#ff4f93', .9], ['#3db7ff', 1.05], ['#FFD400', .8]].forEach(function (b, i) { c.fillStyle = b[0]; c.fillRect(-s * b[1] / 2 - s * .55, -s * .17 * (i + 1), s * b[1], s * .155); });
    c.translate(s * .32, 0); c.rotate(-.12); c.fillStyle = '#0c0c10'; c.fillRect(-s * .62, -s * .72, s * 1.24, s * .7); c.strokeStyle = '#c9ced3'; c.lineWidth = s * .05; c.strokeRect(-s * .62, -s * .72, s * 1.24, s * .7); c.fillStyle = '#3db7ff'; C.circ(c, s * .42, -s * .52, s * .09); c.fillStyle = Math.sin(t * 5) > 0 ? '#ff3344' : '#5a1118'; C.circ(c, s * .42, -s * .28, s * .045); c.restore();
  }
  function pintaMontar(t) {
    if (!mt) return; var p = E.passo, ft = p === 'foto' || p === 'quem', qm = p === 'foto' ? E.quem : -1, n = E.max, i, x, y, s, X = W * .285, L = W * .685, Y = H * .17, A = H * .66, cx = X + L / 2, q = t - mt.t0, T = { num: E.regOk && ocupados() === n ? 'Tudo pronto para jogar' : 'Preparem o jogo no telefone', quem: 'Escolham o número do concorrente', foto: 'Selfie e nome: ' + (E.quem + 1) + ' de ' + n, camara: 'Posicionar a câmara', contar: 'Tudo pronto para o registo' }[p], k = { num: 1, quem: 2, foto: 2, camara: 3, contar: 4 }[p];
    c.fillStyle = 'rgba(18,6,12,.35)'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(18,6,12,.88)'; c.fillRect(X, Y, L, A); c.fillStyle = '#ff4f93'; c.fillRect(X, Y, L * k / 4, H * .012); c.textBaseline = 'middle'; c.textAlign = 'center';
    c.fillStyle = '#ff9ac2'; escreve(p === 'num' && E.regOk && ocupados() === n ? 'Podem mudar os jogos e as pessoas no telefone' : 'Passo ' + k + ' de 4, no telefone do ADM', cx, Y + H * .055, L * .9, '700', H * .03); c.fillStyle = '#FFD400'; escreve(T, cx, Y + H * .12, L * .92, '900', H * .066);
    if (p === 'num') {
      c.fillStyle = '#fff'; escreve('Quantos vão jogar', cx, Y + A * .3, L * .8, '700', H * .03);
      for (i = 2; i <= 6; i++) { x = cx + (i - 4) * L * .13; y = Y + A * .42; s = Math.min(H * (i === n ? .054 : .04), L * .055); c.fillStyle = i === n ? '#FFD400' : '#4a2036'; C.circ(c, x, y, s); c.fillStyle = i === n ? '#000' : '#fff'; escreve(String(i), x, y + s * .06, s * 1.6, '900', s * 1.25); }
      c.fillStyle = '#fff'; escreve('Jogos de cada modalidade', cx, Y + A * .565, L * .8, '700', H * .03); s = L * .184;
      G.cats.forEach(function (z, m) { var u = E.plano[m], a = X + L * .04 + m * s, b = Y + A * .62; c.globalAlpha = u ? 1 : .45; c.fillStyle = '#4a2036'; c.fillRect(a + s * .04, b, s * .92, A * .25); c.fillStyle = CORES[m]; c.fillRect(a + s * .04, b, s * .92, H * .008); escreve(String(u), a + s / 2, b + A * .1, s * .8, '900', H * .075); c.fillStyle = '#fff'; escreve(z.t, a + s / 2, b + A * .205, s * .84, '700', H * .028); c.globalAlpha = 1; });
      i = totalP(); c.fillStyle = '#FFD400'; escreve(i ? 'Ao todo: ' + i + (i === 1 ? ' jogo' : ' jogos') : 'Escolham pelo menos um jogo', cx, Y + A * .935, L * .8, '800', H * .034);
    }
    if (ft || p === 'contar') {
      s = Math.min(H * .062, L / n * .2); y = Y + A * (ft ? .87 : .93); if (p === 'contar') s *= .74;
      for (i = 0; i < n; i++) { x = X + L * (i + .5) / n; if (insc[i]) { var nv = mt.novo && mt.novo.n === i && t - mt.novo.t < 3; C.boneco(c, Mimo(nv ? 'salta' : 'parado', t + i).map(function (z) { return [x + z[0] * s, y + (z[1] - 1.4) * s]; }), s, { estilo: 'fantasia', cor: CORES[i], n: i, veste: insc[i].foto, fato: fatos[i], t: t, feliz: .7 }); }
        else if (p === 'foto' && i === E.quem) { c.globalAlpha = .75 + .25 * Math.sin(t * 4); C.boneco(c, Mimo('parado', t + i).map(function (z) { return [x + z[0] * s, y + (z[1] - 1.4) * s]; }), s, { estilo: 'fantasia', cor: CORES[i], n: i, fato: fatos[i], t: t, feliz: .7 }); c.globalAlpha = 1; }
        else { c.strokeStyle = i === qm || p === 'quem' ? '#FFD400' : 'rgba(255,255,255,.4)'; c.lineWidth = H * (i === qm ? .009 : .004); c.setLineDash([H * .016, H * .012]); c.beginPath(); c.ellipse(x, y - s * 2.6, s * 1.25, s * 1.6, 0, 0, 7); c.stroke(); c.setLineDash([]); c.fillStyle = i === qm || p === 'quem' ? '#FFD400' : '#fff'; escreve(String(i + 1), x, y - s * 2.6, s * 2, '900', s * 1.4); }
        if (ft) etiqueta(insc[i] ? insc[i].nome : i === qm ? 'Agora' : '…', x, y + H * .035, Math.min(H * .028, L / n * .13), insc[i] ? '#000' : '#fff', insc[i] ? CORES[i] : ''); }
    }
    if (p === 'camara') {
      s = Math.min(H * .1, L * .085); y = Y + A * .72; x = X + L * .23; c.fillStyle = 'rgba(255,240,190,.13)'; C.poli(c, [[x + s * .75, y - s * .55], [X + L * .97, Y + A * .32], [X + L * .97, Y + A * .93]]); telDeitado(x, y, s, t);
      for (i = 0; i < Math.min(n, 3); i++) { var bx = X + L * (.64 + i * .125), z0 = H * .05; C.boneco(c, Mimo('parado', t + i).map(function (z) { return [bx + z[0] * z0, y + s * .55 + (z[1] - 1.4) * z0]; }), z0, { estilo: 'fantasia', cor: CORES[i], n: i, veste: insc[i] && insc[i].foto, fato: fatos[i], t: t, feliz: .6 }); }
      y = Y + A * .93; c.strokeStyle = '#FFD400'; c.lineWidth = H * .005; c.beginPath(); c.moveTo(x, y); c.lineTo(X + L * .74, y); c.moveTo(x, y - H * .012); c.lineTo(x, y + H * .012); c.moveTo(X + L * .74, y - H * .012); c.lineTo(X + L * .74, y + H * .012); c.stroke(); etiqueta('2 a 3 metros', X + L * .48, y, H * .03, '#000', '#FFD400');
    }
    if (p === 'contar') { i = gente().length; c.fillStyle = '#fff'; escreve(i ? 'A câmara vê ' + i + (i === 1 ? ' pessoa' : ' pessoas') : 'Ainda não vejo ninguém', cx, Y + A * .6, L * .8, '700', H * .032); }
    var h = H * .72, kk = h / (1 + Apresentador.PE), fl = falando(t); Apresentador.desenha(c, W * .14, H * .97 - kk * Apresentador.PE, kk, t, { fala: fl, texto: fala.t, em: fala.em, calado: p === 'contar' ? 'aponta' : 'falar' }); if (fl && !/^\d+$/.test(fala.t)) { // a legenda fica por baixo do quadro, a sair do FF
      s = H * .028; var l = linhas(fala.t, L * .66 - s * 1.6, s), w = 0; l.forEach(function (z) { w = Math.max(w, c.measureText(z).width); }); y = Y + A + H * .018; x = X - W * .005; k = l.length * s * 1.25 + s * .8; c.fillStyle = '#fff'; c.fillRect(x, y, w + s * 1.6, k); C.poli(c, [[x + 1, y + s * .4], [x - s * 1.3, y + s * .2], [x + 1, y + s * 1.4]]); c.fillStyle = '#1a0a10'; c.textAlign = 'left'; c.textBaseline = 'top'; l.forEach(function (z, i) { c.fillText(z, x + s * .8, y + s * .5 + i * s * 1.25); }); }
  }

  /* ---------- entre provas: tabela, "mantenham-se nos vossos lugares", logotipo e nome do próximo jogo ---------- */
  var ENTRE = 5, tb = null, LOGO = new Image(); LOGO.src = 'marca/logo.webp?v=59';
  function mostraTabela(o, hp, topo, emp) {
    var cp = E.camp.p, g = o.slice().sort(function (a, b) { return cp[b.n] - cp[a.n]; }), lug = 0, ant = -1, eu;
    eu = tb = { f: 'tabela', cena: cenaAgora(agora()), t0: agora(), n: E.camp.i, h: colunas(E.camp.h), l: g.map(function (j, i) { if (cp[j.n] !== ant) { lug = i + 1; ant = cp[j.n]; } return { n: j.n, nome: j.nome, cor: j.cor, lug: lug, tot: cp[j.n], mais: hp[j.n] }; }) };
    E.camp.i++; E.jogo = E.camp.js[E.camp.i]; E.cat = G.catDe(E.jogo); $('bSalta').textContent = 'Saltar'; fase('tabela'); if (topo) S.palmas();
    function vivo() { return tb === eu; } function pausa(s) { return new Promise(function (ok) { setTimeout(ok, s * 1000); }); } function diz(x) { return vivo() ? S.falar(x, true) : null; }
    diz(!topo ? 'Ninguém pontuou desta vez!' : emp.length > 1 ? 'Empate entre ' + juntaN(emp) + '!' : 'Ganhou ' + emp[0].nome + '!');
    diz('Mantenham-se nos vossos lugares, porque em seguida teremos o próximo jogo, que será…'); // a tabela fica 5 segundos e a prova seguinte abre sozinha, sem ninguém carregar em nada
    pausa(ENTRE)
      .then(function () { if (!vivo()) return; tb.f = 'logo'; tb.t0 = agora(); $('rel').className = 'rel';  $('rel').style.visibility = 'hidden'; S.logo(); return pausa(2.1); })
      .then(function () { if (!vivo()) return; tb.f = 'nome'; tb.t0 = agora(); $('rel').className = 'rel marca'; $('rel').style.visibility = ''; S.vai(); return diz(ordem() + G.def[E.jogo].nome + '.'); })
      .then(function () { return pausa(.5); }).then(function () { if (vivo()) { tb = null; arranca(true, true); } });
  }
  /* com muitas provas a tabela mostra as últimas cinco e junta as anteriores numa só coluna */
  function colunas(h) { if (h.length < 7) return h.slice(); var a = { t: 'Antes', p: {} }; h.slice(0, -5).forEach(function (x) { for (var k in x.p) a.p[k] = (a.p[k] || 0) + x.p[k]; }); return [a].concat(h.slice(-5)); }
  function letra(p, z) { c.font = p + ' ' + Math.round(z) + 'px "Segoe UI",system-ui,Roboto,Arial,sans-serif'; }
  function cabe(x, w, p, z) { letra(p, z); var m = c.measureText(x).width; if (m > w) letra(p, z * w / m); c.fillText(x, 0, 0); }
  function escreve(x, px, py, w, p, z) { c.save(); c.translate(px, py); cabe(x, w, p, z); c.restore(); }
  /* o logotipo à frente: cresce do centro em "ent" segundos, fica até "ate" e desaparece em "sai" */
  function pintaLogo(q, ent, ate, sai, n, cx, cy, esc) {
    var e = Math.min(1, q / ent), k = e < 1 ? 1 - Math.pow(1 - e, 3) * Math.cos(e * 5) : 1, f = Math.min(1, Math.max(0, (q - ate) / sai)), i, L = LOGO, lw, lh; if (f >= 1) return; k *= (1 + .03 * Math.sin(q * 3)) * (1 + f * f * 1.6);
    c.save(); c.globalAlpha = Math.min(1, e * 1.6) * (1 - f); c.fillStyle = '#12060c'; c.fillRect(0, 0, W, H); c.translate(cx || W / 2, cy || H / 2); for (i = 0; i < 14; i++) { c.save(); c.rotate(i / 14 * 6.2832 + q * .35); c.fillStyle = i % 2 ? 'rgba(255,79,147,.3)' : 'rgba(255,212,0,.25)'; C.poli(c, [[0, 0], [W * k, -W * .11 * k], [W * k, W * .11 * k]]); c.restore(); }
    if (L.width) { lw = Math.min(W * .74, H * .74 * L.width / L.height) * Math.max(0, k) * (esc || 1); lh = lw * L.height / L.width; c.drawImage(L, -lw / 2, -lh / 2, lw, lh); } c.restore();
  }
  /* mudança de cenário: guarda a imagem do que estava no ecrã, passa o logotipo à frente e só depois mostra o cenário novo.
     A meio de um jogo não se pára a imagem: só o fundo espera que o logotipo tape o ecrã */
  var vi = null, nVi = 0, CP = document.createElement('canvas');
  function mudaCena(t, vivo) { vi = { t0: t, vivo: vivo, n: nVi++, a: vivo ? .35 : .55, b: vivo ? .6 : 1.15, c: vivo ? .35 : .55 }; if (!vivo) { CP.width = W; CP.height = H; CP.getContext('2d').drawImage(c.canvas, 0, 0); } S.passa(); }
  function pintaTabela(t) {
    var q = t - tb.t0, i, k, e, N = tb.l.length, x0 = W * .27, larg = W * .69, y0 = H * .115, hc = H * .075, hl = Math.min(H * .112, H * .6 / N), m = tb.h.length, xT = x0 + larg - W * .07, cw = Math.min(W * .1, W * .4 / m), CU = { 'Bolas e alvos': 'Bolas', 'Matemática': 'Contas', 'Força e corrida': 'Força' }, xP = xT - W * .055 - cw * m; c.textBaseline = 'middle';
    c.fillStyle = 'rgba(18,6,12,.55)'; c.fillRect(0, 0, W, H);
    if (tb.f === 'tabela') {
      c.textAlign = 'left'; c.fillStyle = '#FFD400'; escreve('Pontuação', x0, y0 - H * .035, W * .3, '900', H * .068); c.textAlign = 'right'; c.fillStyle = '#ff9ac2'; escreve('Prova ' + (tb.n + 1) + ' de ' + nProvas() + ' terminada · a próxima abre em 5 segundos', x0 + larg, y0 - H * .03, W * .47, '700', H * .032); k = y0 + H * .035 + hc + hl * N; c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x0, k, larg, H * .014); c.fillStyle = '#ff4f93'; c.fillRect(x0, k, larg * Math.min(1, q / ENTRE), H * .014);
      c.fillStyle = 'rgba(18,6,12,.92)'; c.fillRect(x0, y0 + H * .02, larg, hc + hl * N + H * .015); c.fillStyle = '#ff4f93'; c.fillRect(x0, y0 + H * .02, larg, hc); c.fillStyle = '#1a0a10'; var yc = y0 + H * .02 + hc / 2; c.textAlign = 'left'; escreve('Concorrente', x0 + W * .055, yc, W * .2, '800', H * .032); c.textAlign = 'center'; for (k = 0; k < m; k++) escreve(m > 3 ? CU[tb.h[k].t] || tb.h[k].t : tb.h[k].t, xP + cw * (k + .5), yc, cw * .94, '800', H * (m > 5 ? .023 : .028)); escreve('Total', xT, yc, W * .1, '900', H * .036);
      for (i = 0; i < N; i++) {
        var r = tb.l[i], y = y0 + H * .02 + hc + hl * (i + .5); e = Math.min(1, Math.max(0, (q - .25 - (N - 1 - i) * .22) * 3)); e = 1 - Math.pow(1 - e, 3); if (!e) continue; c.save(); c.globalAlpha = e; c.translate(W * .08 * (1 - e), 0);
        if (i % 2) { c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(x0, y - hl / 2, larg, hl); } if (r.lug === 1 && r.tot) { c.fillStyle = 'rgba(255,212,0,.16)'; c.fillRect(x0, y - hl / 2, larg, hl); }
        c.fillStyle = r.cor; C.circ(c, x0 + W * .028, y, Math.min(hl * .36, H * .036)); c.fillStyle = '#000'; c.textAlign = 'center'; escreve(String(r.lug), x0 + W * .028, y + H * .002, W * .03, '900', Math.min(hl * .42, H * .042)); c.fillStyle = '#fff'; c.textAlign = 'left'; escreve(r.nome, x0 + W * .055, y, xP - x0 - W * .065, '800', H * .044);
        c.textAlign = 'center'; for (k = 0; k < m; k++) { c.fillStyle = k === m - 1 ? '#FFD400' : '#d9c3cd'; escreve((k === m - 1 && tb.h[k].p[r.n] ? '+' : '') + (tb.h[k].p[r.n] || 0), xP + cw * (k + .5), y, cw * .9, k === m - 1 ? '800' : '600', H * .038); }
        c.fillStyle = '#fff'; escreve(String(Math.round(r.tot - r.mais * (1 - Math.min(1, Math.max(0, (q - 1.4) / 1.2))))), xT, y, W * .09, '900', H * .056); c.restore();
      }
      ffPe(W * .125, H * .97, H * .66, t); balao(W * .27, H * .965, t, W * .5, false, .034);
    } else if (tb.f === 'logo') { pintaLogo(q, .7, 1.55, .5, tb.n); // nasce no centro, enche o ecrã e desaparece
    } else {
      e = Math.min(1, q * 2.4); e = 1 - Math.pow(1 - e, 3); c.save(); c.globalAlpha = e; c.translate(W * .62, H * .45); c.scale(.6 + .4 * e, .6 + .4 * e); c.fillStyle = 'rgba(18,6,12,.9)'; c.fillRect(-W * .33, -H * .22, W * .66, H * .44); c.fillStyle = '#ff4f93'; c.fillRect(-W * .33, -H * .22, W * .66, H * .016); c.textAlign = 'center';
      c.fillStyle = '#ff9ac2'; escreve('Próximo jogo · prova ' + (E.camp.i + 1) + ' de ' + nProvas(), 0, -H * .125, W * .58, '700', H * .042); c.fillStyle = '#FFD400'; escreve(G.def[E.jogo].nome, 0, H * .005, W * .6, '900', H * .13); c.fillStyle = '#fff'; escreve(G.cats[E.cat].t, 0, H * .135, W * .58, '700', H * .045); c.restore(); ffPe(W * .14, H * .97, H * .78, t);
    }
  }
  /* depois da abertura: registo de corpos (se faltar) e logo a primeira prova */
  function fimAbertura() { ab = null; S.calar(); S.parar(); if (camCon && !demo && !perfil.some(Boolean) && !E.saltou) { E.segue = true; comecaRegisto(); } else primeiraProva(); }
  function primeiraProva() { E.segue = false; novoCamp(); arranca(true); }
  /* cartão da história: fotografia do que ele está a dizer, título, frase e autor da fotografia */
  function foto(o, x, y, w, h, zm, pan) {
    var im = o.im, k, sw, sh; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); zm = zm || 1;
    function cobre(z) { k = Math.max(w / im.width, h / im.height) * z * (o.z || 1); sw = im.width * k; sh = im.height * k; c.drawImage(im, x - (sw - w) * o.x, y - (sh - h) * Math.min(1, Math.max(0, o.y + (pan || 0))), sw, sh); }
    cobre(zm); c.restore();
  }
  /* a fotografia do que ele está a dizer aparece numa tela à parte, montada no local do lado contrário ao FF; o cenário fica sempre à vista.
     Com várias fotografias, passam uma a uma */
  function telaFoto(f, q, t, dir, e) {
    var l = Fotos.de(ab.l, ab.n), dur = Math.max(3, f[0].length * .07) + (Math.abs(ab.x - ab.de) > .3 ? .4 : 0), o = l.length ? l[Math.min(l.length - 1, Math.floor(q / dur * l.length))] : null, a, w = W * .46, h = H * .5, x = dir ? W * .09 : W * .45, y = H * .05, b = H * .014, cr, m;
    if (o !== ab.fo) { ab.fa = ab.fo; ab.fo = o; ab.ft = t; } if (!o || e <= 0) return; a = Math.min(1, (t - (ab.ft || 0)) / .45);
    function uma(o, al) { if (!o) return; var im = o.im, z = t - ab.ti, k, pw; c.save(); c.globalAlpha = al * e; c.beginPath(); c.rect(x, y, w, h); c.clip(); foto(o, x, y, w, h, 1.05 + .03 * Math.sin(z * .31), Math.sin(z * .4) * .22); if (im.width / im.height < 1.1) { c.fillStyle = 'rgba(18,6,12,.68)'; c.fillRect(x, y, w, h); k = h * .96 / im.height; pw = im.width * k; c.drawImage(im, x + (w - pw) / 2, y + h * .02, pw, h * .96); } c.restore(); }
    c.save(); c.globalAlpha = e; c.translate(0, (1 - e) * -H * .08); c.strokeStyle = '#2b2f36'; c.lineWidth = H * .016; c.lineCap = 'round'; [.14, .86].forEach(function (u) { c.beginPath(); c.moveTo(x + w * u, y + h); c.lineTo(x + w * u, H * .85); c.stroke(); c.beginPath(); c.moveTo(x + w * u - H * .04, H * .855); c.lineTo(x + w * u + H * .04, H * .855); c.stroke(); });
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x - b + H * .012, y - b + H * .014, w + b * 2, h + b * 2); c.fillStyle = '#17171d'; c.fillRect(x - b, y - b, w + b * 2, h + b * 2); c.strokeStyle = '#ff4f93'; c.lineWidth = H * .004; c.strokeRect(x - b, y - b, w + b * 2, h + b * 2); c.fillStyle = '#000'; c.fillRect(x, y, w, h);
    if (a < 1) uma(ab.fa, 1); uma(o, a); c.globalAlpha = e; c.textBaseline = 'middle';
    cr = 'Foto: ' + o.a + ' · ' + o.l; letra('600', H * .02); m = c.measureText(cr).width + H * .02; c.fillStyle = 'rgba(18,6,12,.72)'; c.fillRect(x + w - m, y + h - H * .032, m, H * .032); c.fillStyle = '#fff'; c.textAlign = 'right'; c.fillText(cr, x + w - H * .01, y + h - H * .0155);
    if (o.v) { c.fillStyle = '#7a4a1c'; c.fillRect(x, y, H * .21, H * .044); c.fillStyle = '#fff'; c.textAlign = 'left'; escreve('Imagem antiga', x + H * .012, y + H * .023, H * .19, '800', H * .025); } c.restore();
  }
  /* título e frase, do lado contrário ao FF, por baixo da tela */
  function cartao(x, y, w, f, e, dir, N) {
    var i, tam = H * .041, lt, lh, topo = H * .092; c.save(); c.globalAlpha = e; c.translate((dir ? -1 : 1) * W * .06 * (1 - e), 0); lt = linhas(f[0], w - H * .06, tam).slice(0, 3); lh = lt.length * tam * 1.26 + tam * .8; y -= topo + lh; // y é o fundo do cartão: em baixo, para não tapar as caras de quem passa
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x + H * .01, y + H * .012, w, topo + lh); c.fillStyle = '#12060c'; c.fillRect(x, y, w, topo); c.fillStyle = '#ff4f93'; c.fillRect(x, y, w, H * .01); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#FFD400'; escreve(f[1], x + H * .03, y + topo * .56, w - H * .06 - N * H * .026, '900', H * .054);
    for (i = 0; i < N; i++) { c.fillStyle = i === ab.n ? '#FFD400' : i < ab.n ? '#fff' : 'rgba(255,255,255,.35)'; C.circ(c, x + w - H * .025 - (N - 1 - i) * H * .024, y + topo * .56, H * (i === ab.n ? .009 : .006)); }
    c.fillStyle = '#fff'; c.fillRect(x, y + topo, w, lh); C.poli(c, dir ? [[x + w - 1, y + topo + lh * .25], [x + w + H * .04, y + topo + lh * .6], [x + w - 1, y + topo + lh * .65]] : [[x + 1, y + topo + lh * .25], [x - H * .04, y + topo + lh * .6], [x + 1, y + topo + lh * .65]]);
    c.fillStyle = '#1a0a10'; c.textBaseline = 'top'; letra('700', tam); lt.forEach(function (z, i) { c.fillText(z, x + H * .03, y + topo + tam * .5 + i * tam * 1.26); });
    c.restore();
  }
  /* o Pálankis em tamanho grande, com os pés no chão do lugar; vai mudando de gesto enquanto fala */
  function heroi(x, t, dir, gs) { Palankis.gesto(c, W * x, H * .885, H * .74, t, { fala: falando(t), g: gs[Math.floor(t / 2.5) % gs.length], anda: dir }); }
  /* balão ao lado do herói, com o bico virado para a cabeça dele */
  function balaoP(x, t) {
    if (!falando(t)) return; var tam = H * .046, l = linhas(fala.t, W * .4, tam), w = 0, h = l.length * tam * 1.28 + tam, X, y = H * .2, d = x > .5 ? -1 : 1;
    l.forEach(function (z) { w = Math.max(w, c.measureText(z).width); }); w += tam * 1.4; X = d > 0 ? W * x + H * .2 : W * x - H * .2 - w; c.fillStyle = '#fff'; c.fillRect(X, y, w, h);
    C.poli(c, d > 0 ? [[X + 1, y + tam * .7], [X - tam, y + tam * 1.5], [X + 1, y + tam * 1.9]] : [[X + w - 1, y + tam * .7], [X + w + tam, y + tam * 1.5], [X + w - 1, y + tam * 1.9]]);
    c.fillStyle = '#1a0a10'; c.textAlign = 'left'; c.textBaseline = 'top'; l.forEach(function (z, i) { c.fillText(z, X + tam * .7, y + tam * .55 + i * tam * 1.28); });
  }
  function pintaAbertura(t) {
    var d = Lugares.def[ab.l], q = t - ab.t0, i, x, s, P, e, F2; function ff(x, y, h, g, pe, ar) { Apresentador.desenha(c, x, y, h, t, { busto: !pe, ar: ar, fala: false, texto: '', em: 0, gesto: g, ri: g === 'saudacao' }); }
    if (ab.f === 'lugar') { var z = 1.16 - .16 * Math.min(1, q / 3.4); c.drawImage(C.fundo(ab.l, W, H), -W * (z - 1) / 2, -H * (z - 1) / 2, W * z, H * z); }
    if (ab.f === 'lugar' || ab.f === 'chega') { e = ab.f === 'lugar' ? Math.min(1, Math.max(0, (q - 1.4) * 2.2)) : Math.max(0, 1 - q * 1.2); if (e > 0) { c.globalAlpha = e; c.textAlign = 'center'; c.fillStyle = 'rgba(18,6,12,.72)'; c.fillRect(0, H * .36, W, H * .27); c.fillStyle = '#FFD400'; c.textBaseline = 'middle'; c.font = '900 ' + Math.round(H * .115) + 'px "Segoe UI",system-ui,Roboto,Arial,sans-serif'; c.fillText(d.t, W / 2, H * .465); c.fillStyle = '#fff'; c.font = '700 ' + Math.round(H * .046) + 'px "Segoe UI",system-ui,Roboto,Arial,sans-serif'; c.fillText('Província ' + ({ Malanje: 'de ', Luanda: 'de ', Namibe: 'do ' }[d.p] || 'da ') + d.p, W / 2, H * .57); c.globalAlpha = 1; } }
    if (ab.f === 'chega') Lugares.chegada(c, W, H, ab.ch, q, t, ff, function (x, y, h, g, ar) { var k = h / (1 + Apresentador.PE); ff(x, y - k * Apresentador.PE, k, g, true, ar); }, { ajudante: ab.aj });
    if (ab.f === 'info') { // a história do lugar: o fundo passeia devagar e cada facto tem o seu título
      var u = t - ab.ti, zz = 1.13 + .05 * Math.sin(u * .23), tx = W * .06 * Math.sin(u * .19), ty = H * .045 * Math.sin(u * .27), N = d.i.length; c.drawImage(C.fundo(ab.l, W, H), W / 2 - W * zz / 2 + tx, H / 2 - H * zz / 2 + ty, W * zz, H * zz);
      if (Passam.antigo(ab.l, ab.n)) { ab.sep = Math.min(1, (ab.sep || 0) + .03); } else ab.sep = Math.max(0, (ab.sep || 0) - .03); if (ab.sep) { c.fillStyle = 'rgba(112,66,20,' + .38 * ab.sep + ')'; c.fillRect(0, 0, W, H); }
      var A = anda(ab.de, ab.x, q, Math.abs(ab.x - ab.de) * 3.7), dir = ab.x > .5, muda = Math.abs(ab.x - ab.de) > .3; e = Math.min(1, Math.max(0, q - (muda ? 1.5 : 0)) * 2.6); e = 1 - Math.pow(1 - e, 3); telaFoto(d.i[ab.n], q, t, dir, e); ab.pas = Passam.pinta(c, W, H, ab.pas, t);
      heroi(A[0], t, A[1], dir ? ['esquerda', 'abre', 'explica', 'conta'] : ['mostra', 'ali', 'aponta', 'explica']); if (e > 0) cartao(dir ? W * .05 : W * .41, dir ? H * .945 : H * .865, W * .54, d.i[ab.n], e, dir, N); if ($('rel').style.visibility !== 'hidden') $('rel').style.visibility = 'hidden';
    } else { x = /^(entra|voo|pousa|pal|adeus|parte)$/.test(ab.f) ? 'hidden' : ''; if ($('rel').style.visibility !== x) $('rel').style.visibility = x; } // sem logotipo enquanto o Pálankis apresenta: tapava os nomes dos sítios
    if (ab.f === 'voo' || ab.f === 'entra') { var FI = ab.f === 'voo' ? Palankis : Entrada; e = Math.min(.25, t - ab.tu); ab.tu = t; ab.u += e; x = S.tempo(FI.musica.k); if (x > .2 && Math.abs(x - ab.u) > .12) ab.u = x > ab.u ? x : Math.max(x, ab.u - e * .5); if (FI === Palankis) Palankis.filme(c, W, H, ab.u, t); else Entrada.entra(c, W, H, ab.u, t); if (ab.u >= FI.fim && ab.acaba) { x = ab.acaba; ab.acaba = null; x(); } return; }
    if (ab.f === 'pousa') { // chega a voar; o FF recebe-o e sai do ecrã
      F2 = q < 1.6 ? [.31, 0] : anda(.31, -.2, q - 1.6, 1.8); if (F2[0] > -.19) ffPe(W * F2[0], H * .885, H * .71, t, F2[1] ? null : 'entusiasmado', F2[1]);
      if (Palankis.chega(c, W * .62, H * .885, H * .74, W, H, q - .45, t)) heroi(.62, t, 0, ['forca']); Palankis.passa(c, W, H, q / .9 + .5);
    }
    if (ab.f === 'pal' || ab.f === 'adeus') { if (ab.pas.length) ab.pas = Passam.pinta(c, W, H, ab.pas, t); heroi(ab.x, t, 0, ab.f === 'pal' ? (q < 4 ? ['aceno'] : ['mostra', 'abre']) : q < 3 ? ['forca'] : q < 5.4 ? ['coracao'] : ['aceno']); balaoP(ab.x, t); }
    if (ab.f === 'parte') Palankis.parte(c, W * ab.x, H * .885, H * .74, W, H, q, t);
    if (ab.f === 'fala') { // já está no sítio onde o deixaram; no fim da história volta ao meio e a câmara aproxima-se
      var vem = ab.vem, F = anda(ab.de, .31, q, Math.abs(ab.de - .31) * 3.4), zm = vem ? 0 : Math.min(1, Math.max(0, (q - 1.9) / .9)), al; zm = zm * zm * (3 - 2 * zm); al = H * (.75 + .51 * zm);
      if (ab.pas.length) ab.pas = Passam.pinta(c, W, H, ab.pas, t); ffPe(W * F[0], H * .885 + H * .495 * zm, al, t, null, F[1]); if (!F[1]) balao(W * .55, H * .5, t, W * .4, false, .052);
    }
    if (ab.f === 'conc' || ab.f === 'todos') {
      for (i = 0; i <= (ab.f === 'todos' ? E.max - 1 : ab.i); i++) {
        var meio = ab.f === 'conc' && i === ab.i; e = meio ? Math.min(1, q * 1.7) : 1; e = 1 - Math.pow(1 - e, 3); s = meio ? H * .15 : H * .1; x = meio ? W * (1.2 - .44 * e) : ab.f === 'conc' ? W * (.27 + .32 * (i + .5) / Math.max(1, E.max - 1)) : W * (ESQ + LARG * (i + .5) / E.max); var y = meio ? H * .9 : H * .8;
        if (meio) { c.fillStyle = 'rgba(255,240,190,.3)'; C.poli(c, [[x - 14, 0], [x + 14, 0], [x + H * .3, H * .95], [x - H * .3, H * .95]]); }
        P = Mimo(meio ? (q < .7 ? 'corre' : ab.cima ? 'cima' : q % 4 < 2.1 ? ['danca2', 'danca3', 'roda', 'palmas', 'danca3', 'danca2'][i % 6] : ['roda', 'salta', 'danca2', 'danca3', 'perna', 'danca'][i % 6]) : ab.f === 'todos' ? 'cima' : 'parado', t + i * .3, 1, { i: i }).map(function (p) { return [x + p[0] * s, y + (p[1] - 1.4) * s]; }); sombraChao(x, y, s); C.boneco(c, P, s, { estilo: E.estilo === 'sombra' || E.estilo === 'risco' ? 'fantasia' : E.estilo, cor: CORES[i], n: i, veste: veste(i, null), fato: fatos[i], t: t, feliz: .8 }); c.globalAlpha = 1;
        if (!meio) etiqueta(nome(i), x, y + H * .055, H * .028, '#000', CORES[i]);
      }
      if (ab.f === 'conc' && ab.i >= 0) { etiqueta(nome(ab.i), W * .76, H * .13, H * .085, '#000', CORES[ab.i]); etiqueta(Fatos.def[fatos[ab.i]].t, W * .76, H * .225, H * .038, '#fff', 'rgba(18,6,12,.85)'); }
      var fl = falando(t), en = ab.f === 'conc' && ab.i < 0 ? anda(-.16, .1, q, 1.1) : [.1, 0]; if (en[1]) ffPe(W * en[0], H * .95, H * .6, t, null, en[1]); else Apresentador.desenha(c, W * .1, H * .95 - H * .6 / (1 + Apresentador.PE) * Apresentador.PE, H * .6 / (1 + Apresentador.PE), t, { fala: fl, texto: fala.t, em: fala.em, gesto: fl ? (ab.f === 'todos' ? 'entusiasmado' : 'convidando') : ['ri', 'gargalhada', 'ri_barriga', 'ri_aponta', 'ri_joelho', 'risinho'][(Math.max(0, ab.i) + Math.floor(q / 1.5)) % 6] }); balao(W * .025, H * .325, t, W * .36, false, .036);
    }
  }

  /* ---------- registo de corpos: um de cada vez em frente à câmara ---------- */
  var perfil = [null, null, null, null, null, null], reg = null;
  var PASSOS_REG = [['Levante os dois braços', 'cima', function (c) { return c.braco(0) && c.braco(1); }], ['Agora só o braço esquerdo', 'esq', function (c) { return c.braco(0) && !c.braco(1); }], ['Agora só o braço direito', 'dir', function (c) { return c.braco(1) && !c.braco(0); }]];
  /* depois da contagem chama um de cada vez; quando o último acaba, o jogo abre sozinho */
  function comecaRegisto() { S.calar(); acabaSom(); mt = null; E.saltou = false; E.regOk = false; perfil = [null, null, null, null, null, null]; reg = { n: -1, p: 0, seg: 0, v: null, pausa: 0, cd: 4, prox: agora() + 3.4 }; fase('registo'); $('gN').style.fontSize = '17vmin'; $('rel').className = 'rel'; $('rel').textContent = '3'; $('pts').innerHTML = ''; $('bSalta').style.display = ''; $('bSalta').textContent = 'Saltar a contagem'; $('gM').textContent = 'Preparem-se: vou chamar um de cada vez'; S.falar('Vai começar o registo. Preparem-se!'); }
  function proximoReg() {
    reg.n++; reg.p = 0; reg.seg = 0; reg.v = null; reg.foto = null; reg.pausa = 0; reg.cd = null; $('gN').textContent = ''; $('bSalta').textContent = 'Saltar esta pessoa';
    if (reg.n >= E.max) { var eu = reg, ha = perfil.some(Boolean), abre = function () { if (reg !== eu) return; reg = null; if (E.segue) primeiraProva(); else abertura(); }; E.saltou = !ha; E.regOk = true; reg.fim = true; reg.ve = null; $('bSalta').style.display = 'none'; $('rel').textContent = ''; $('rel').className = 'rel marca'; $('gM').textContent = 'O jogo vai abrir…'; enviar(); S.falar(ha ? 'Estão preparados? Podemos começar!' : 'O jogo vai começar!').then(abre); return; }
    $('rel').textContent = (reg.n + 1) + '/' + E.max; S.falar((reg.n ? 'Agora é a vez de ' : 'Vamos registar os corpos, um de cada vez. Primeiro, ') + nome(reg.n) + '! Venha para a frente da câmara e levante os dois braços.'); enviar();
  }
  function passoReg(t, dt) {
    var l = [], k, v, c0, i; if (!reg || reg.fim) return; if (reg.cd != null) { if (t < reg.prox) return; reg.prox = t + 1; reg.cd--; if (reg.cd < 0) { proximoReg(); return; } $('gN').textContent = $('rel').textContent = reg.cd; S.conta(); S.falar(String(reg.cd)); return; } if (reg.pausa) { if (t > reg.pausa) proximoReg(); return; }
    for (k in vivos) { v = vivos[k]; if (t - v.t < .5 && !perfil.some(function (p) { return p && p.rasto === v.id; })) l.push(v); }
    v = reg.v && t - reg.v.t < 1.2 ? reg.v : null; if (!v) { if (reg.p) { reg.p = 0; reg.seg = 0; } l.sort(function (a, b) { return b.corpo.tor - a.corpo.tor; }); /* quem está mais perto; se houver vários, quem levantar os braços */ for (i = 0; i < l.length; i++) if (l[i].corpo.bracosNoAr()) { v = l[i]; break; } if (v) reg.v = v; else reg.v = null; }
    c0 = v || l[0]; reg.ve = c0 || null; reg.o = c0 && reg.p === 0 ? orienta(c0, .5, .2) : null;
    if (reg.p >= 3) { if (reg.v && reg.v.nova > reg.pedi || t - reg.pediu > 4) { perfil[reg.n] = { rasto: v ? v.id : -1, veste: v && v.cara, cores: v && v.cara ? v.cara.r : [], tor: v ? v.corpo.tor : 0 }; if (v) v.n = reg.n; S.bom(); S.falar(nome(reg.n) + ', registo feito!'); $('gN').textContent = '✓'; $('gM').textContent = nome(reg.n) + ' já está no jogo'; reg.pausa = t + 2.6; enviar(); } return; }
    $('gN').textContent = ''; $('gM').textContent = !c0 ? nome(reg.n) + ', venha para a frente da câmara' : reg.o ? nome(reg.n) + ', ' + reg.o.t : nome(reg.n) + ': ' + PASSOS_REG[reg.p][0].toLowerCase();
    if (reg.o) { dizOri(reg.n, reg.o, t); if (reg.p === 0) return; }
    if (v && PASSOS_REG[reg.p][2](v.corpo)) { reg.seg += dt; if (reg.seg > .7) { reg.seg = 0; reg.p++; S.conta(); if (reg.p === 3) { reg.pedi = v.nova || 0; reg.pediu = t; pedeCaras(); $('gM').textContent = 'A guardar o corpo…'; } else S.falar(PASSOS_REG[reg.p][0] + '.'); } } else reg.seg = Math.max(0, reg.seg - dt);
  }
  function rgb(h) { return h ? [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)] : null; }
  function difRoupa(a, b) { var P = [2.5, 1, .6, 1.8, 1, .4], s = 0, w = 0, i, x, y; for (i = 0; i < 6; i++) { x = rgb(a[i]); y = rgb(b[i]); if (!x || !y) continue; s += P[i] * Math.sqrt(Math.pow(x[0] - y[0], 2) + Math.pow(x[1] - y[1], 2) + Math.pow(x[2] - y[2], 2)); w += P[i]; } return w > 1.5 ? s / w : 90; }
  /* dá a cada pessoa vista o seu número de jogador: pelo registo (rasto ou roupa) ou, sem registo, da esquerda para a direita */
  function numera(l) {
    var ha = perfil.some(Boolean), livre = [0, 1, 2, 3, 4, 5].slice(0, E.max), resta = [], pares = []; if (!ha) { l.forEach(function (v, i) { v.n = i; }); return l; }
    function tira(v, n) { v.n = n; livre.splice(livre.indexOf(n), 1); }
    l.forEach(function (v) { var f = -1; perfil.forEach(function (p, n) { if (p && p.rasto === v.id) f = n; }); if (f >= 0 && livre.indexOf(f) >= 0) tira(v, f); else resta.push(v); });
    resta.forEach(function (v) { livre.forEach(function (n) { if (perfil[n]) pares.push([v.cara ? difRoupa(perfil[n].cores, v.cara.r) : 200, v, n]); }); });
    pares.sort(function (a, b) { return a[0] - b[0]; }); pares.forEach(function (p) { if (resta.indexOf(p[1]) < 0 || livre.indexOf(p[2]) < 0) return; tira(p[1], p[2]); resta.splice(resta.indexOf(p[1]), 1); if (p[1].cara && p[0] < 200) perfil[p[2]].rasto = p[1].id; });
    resta.forEach(function (v) { if (livre.length) tira(v, livre[0]); }); return l.sort(function (a, b) { return a.n - b.n; });
  }
  /* boneco de quem já se registou mas não está em frente à câmara: fica no ecrã à espera */
  function espera(n, x, y, s, t, tx) { var P = Mimo('parado', t).map(function (p) { return [x + p[0] * s, y + (p[1] - 1.4) * s]; }); sombraChao(x, y, s); c.globalAlpha = tx ? .55 : 1; C.boneco(c, P, s, { estilo: E.real ? 'risco' : E.estilo, cor: CORES[n], n: n, veste: veste(n, perfil[n].veste), fato: fatos[n], t: t, feliz: .4 }); c.globalAlpha = 1; etiqueta(nome(n) + (tx || ''), x, y - s * (E.estilo === 'fantasia' ? 4.55 : 3.95), H * .024, '#000', CORES[n]); }
  function pintaReg(t, dt) {
    passoReg(t, dt); if (!reg) return; var i, s = H * .085, y = H * .7, x; for (i = 0; i < E.max; i++) {
      x = W * (ESQ + LARG * (i + .5) / E.max); if (perfil[i]) espera(i, x, y, s, t); else if (i === reg.n) {
        c.fillStyle = 'rgba(255,240,190,.22)'; C.poli(c, [[x - 8, 0], [x + 8, 0], [x + H * .15, y + H * .03], [x - H * .15, y + H * .03]]); var v = reg.ve; if (v) { Z = s / v.corpo.tor; var r = pontos(v, dt, 1, y), dx = x - r.x; sombraChao(x, y, s); C.boneco(c, r.P.map(function (p) { return [p[0] + dx, p[1]]; }), r.s, { estilo: E.estilo, cor: CORES[i], n: i, veste: veste(i, v.cara), fato: fatos[i], t: t, feliz: .5 }); if (reg.o) seta(reg.o.d, x + (reg.o.d === 'dir' ? 1 : reg.o.d === 'esq' ? -1 : 0) * s * 1.9, reg.o.d === 'dir' || reg.o.d === 'esq' ? y - s * 2 : y - s * 1.1, H * .06, t); } etiqueta(nome(i), x, y - s * 4.75, H * .03, '#000', CORES[i]);
      } else { c.setLineDash([H * .014, H * .012]); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = H * .005; c.beginPath(); c.ellipse(x, y, s, s * .3, 0, 0, 7); c.stroke(); c.setLineDash([]); etiqueta(nome(i), x, y - H * .06, H * .024, '#fff'); }
    }
    if (reg.p < 3 && !reg.pausa && reg.cd == null && !reg.fim) { x = W * .93; s = H * .055; y = H * .93; c.fillStyle = 'rgba(255,212,0,.9)'; c.beginPath(); c.ellipse(W * .5, H * .2, 0, 0, 0, 0, 7); c.fill(); var bx = W * .1, by = H * .405; c.fillStyle = 'rgba(18,6,12,.86)'; c.fillRect(bx - H * .11, H * .17, H * .22, H * .25); C.boneco(c, Mimo(PASSOS_REG[reg.p][1], t).map(function (p) { return [bx + p[0] * s, by + (p[1] - 1.4) * s]; }), s, { estilo: 'risco', cor: '#FFD400' }); c.fillStyle = '#FFD400'; c.fillRect(bx - H * .11, H * .415, H * .22 * Math.min(1, reg.seg / .7), H * .01); }
    ffPe(W * .095, H * .97, H * .48, t, reg.cd != null ? 'contando' : 'ouvindo'); balao(W * .02, H * .47, t);
  }

  /* ---------- contagem e posição ---------- */
  /* ---------- série individual: o mesmo jogo, um concorrente de cada vez ---------- */
  var serie = null;
  function seguinteSerie(j) {
    if (j) serie.res.push(j); serie.i++;
    if (serie.i < E.max) { S.falar('Agora é a vez de ' + nome(serie.i) + '!'); entraFoco('jogo', true); return; }
    var l = serie.res; serie = null; if (!l.length) { acabaSom(); if (E.camp && !ultima()) { E.camp.i++; E.jogo = E.camp.js[E.camp.i]; E.cat = G.catDe(E.jogo); arranca(); } else { E.camp = null; menu(); } return; } if (K) { jogs = l; K.jogs = l; } else { jogs = l; K = { jogs: l, dur: 1, t0: agora(), visto: function () { return false; } }; }
    foco = null; if (E.fase !== 'jogo') fase('jogo'); fecha();
  }
  /* para onde deve ir a pessoa: alvo = sítio certo na imagem (0 a 1, da esquerda para a direita do ecrã) */
  function orienta(v, alvo, folga) {
    var x = v.corpo.anca[0] / camA, T = v.corpo.tor;
    if (T > .3) return { d: 'tras', t: 'afaste-se da câmara', f: 'Afaste-se da câmara.' };
    if (x < alvo - folga) return { d: 'dir', t: 'dê um passo para a direita', f: 'Um passo para a direita.' };
    if (x > alvo + folga) return { d: 'esq', t: 'dê um passo para a esquerda', f: 'Um passo para a esquerda.' };
    if (!v.corpo.pes) return { d: 'tras', t: 'afaste-se até se verem os pés', f: 'Afaste-se da câmara.' };
    if (T < .075) return { d: 'frente', t: 'aproxime-se um pouco', f: 'Aproxime-se da câmara.' };
    return null;
  }
  function seta(d, x, y, s, t) { var m = Math.sin(t * 7) * s * .12, a = { dir: 0, tras: -Math.PI / 2, esq: Math.PI, frente: Math.PI / 2 }[d]; c.save(); c.translate(x, y); c.rotate(a); c.translate(m, 0); c.fillStyle = '#12060c'; C.poli(c, [[-s * .72, -s * .34], [s * .02, -s * .34], [s * .02, -s * .72], [s * .86, 0], [s * .02, s * .72], [s * .02, s * .34], [-s * .72, s * .34]]); c.fillStyle = '#FFD400'; C.poli(c, [[-s * .6, -s * .22], [s * .14, -s * .22], [s * .14, -s * .5], [s * .7, 0], [s * .14, s * .5], [s * .14, s * .22], [-s * .6, s * .22]]); c.restore(); }
  var tOri = 0;
  function dizOri(n, o, t) { if (t - tOri > 4.5 && !S.aFalar) { tOri = t; S.falar(nome(n) + '! ' + o.f); } }
  function entraFoco(alvo, junta) { var de = 3; /* conta sempre 3, 2, 1, 0 */ acabaSom(); foco = { alvo: alvo, um: alvo === 'jogo' && serie ? serie.i : null, mal: 0, de: de, n: 0, prox: agora() + 1.2, assim: false, t0: agora() }; $('rel').textContent = de; $('rel').className = 'rel'; $('pts').innerHTML = ''; fase('foco'); if (alvo === 'jogo') $('gR').textContent = ocupados() && !perfil.some(Boolean) ? 'Da esquerda para a direita: ' + [0, 1, 2, 3, 4, 5].slice(0, E.max).map(nome).join(', ') : G.def[E.jogo].regra; if (foco.um != null) { $('gR').textContent = 'Vez de ' + nome(foco.um) + ' (' + (foco.um + 1) + ' de ' + E.max + '). Os outros ficam fora da imagem.'; if (!junta) S.falar('Primeiro, ' + nome(foco.um) + '! Venha para a frente da câmara.'); } else if (!junta) S.falar('Mantenham-se nos vossos lugares!'); if (de > 3) foco.prox += 2; }
  /* na série individual só conta a pessoa que está mais perto */
  function soUm(n) { var t = agora(), m = null, k, v; for (k in vivos) { v = vivos[k]; if (t - v.t < 1 && (!m || v.corpo.tor > m.corpo.tor)) m = v; } if (demo) m = vivos[n + 1] || m; if (!m) return []; m.n = n; return [m]; }
  function passoFoco(t) {
    var um = foco.um; if (um != null && foco.assim) { seguinteSerie(null); return; }
    var l = um != null ? soUm(um) : gente(), n = l.length, semPes = l.filter(function (v) { return !v.corpo.pes; }).length, perto = l.filter(function (v) { return v.corpo.tor > .36; }).length, msg, precisa = G.def[E.jogo].corpo || foco.alvo === 'sala';
    var alvoN = um != null ? 1 : E.max, falta = alvoN - n, seg = !!E.camp && E.camp.i > 0, ok, ori = null, orN = 0;
    /* o jogo nunca fica à espera de alguém carregar: na 1.ª prova dá até 12 segundos para se arrumarem; nas seguintes conta logo */
    if (n > 0 && falta > 0 && foco.alvo === 'jogo' && t - foco.t0 > (seg ? 2 : 12)) foco.assim = true; ok = n > 0 && (falta <= 0 || foco.assim);
    // cada um no seu lugar: jogador 1 à esquerda, o último à direita
    if (ok) { if (!foco.t1) foco.t1 = t; l.forEach(function (v, i) { var o = orienta(v, (i + .5) / n, um != null ? .2 : .42 / n + .03); v.ori = o; if (o && !ori) { ori = o; orN = v.n; } }); } else { foco.t1 = 0; l.forEach(function (v) { v.ori = null; }); }
    if (ori && foco.n < 1 && !seg && t - foco.t1 < 10) { ok = false; dizOri(orN, ori, t); } else if (foco.n > 0) l.forEach(function (v) { v.ori = null; });
    msg = um != null && !n ? nome(um) + ', venha para a frente da câmara' : ori && !ok ? nome(orN) + ', ' + ori.t : !n ? 'Não vejo ninguém. Fiquem à frente da câmara' : falta > 0 && !foco.assim && camA < 1 ? 'Vejo ' + n + ' de ' + E.max + '. Ponham o telefone deitado, para caberem todos' : falta > 0 && !foco.assim ? 'Vejo ' + n + ' de ' + E.max + '. ' + (falta === 1 ? 'Falta 1 pessoa' : 'Faltam ' + falta + ' pessoas') : perto ? 'Estão muito perto. Afastem-se um pouco' : semPes && precisa ? 'Afastem-se até se verem os pés' : n + (n === 1 ? ' pessoa no lugar' : ' pessoas no lugar') + '. Fiquem quietos!';
    $('gM').textContent = msg; $('bAssim').style.display = um != null || (n && falta > 0 && !foco.assim) ? '' : 'none'; $('bAssim').textContent = um != null ? 'Saltar ' + nome(um) : n === 1 ? 'Jogar só com 1' : 'Jogar com ' + n;
    if (t < foco.prox) return;
    foco.prox = t + 1;
    if (!ok) return;
    foco.n++; var cn = foco.de + 1 - foco.n; $('gN').textContent = cn < 0 ? '' : cn; $('rel').textContent = Math.max(0, cn);
    if (cn >= 0) { S.conta(); S.falar(String(cn)); if (foco.n === 1) pedeCaras(); return; }
    l.forEach(function (v) { v.corpo.firme(); }); posicionado = true; S.vai(); var alvo = foco.alvo; foco = null;
        if (alvo === 'sala') { fase('sala'); pintaSala(); S.falar('Está tudo pronto!'); aviso('Posição certa! ' + n + (n === 1 ? ' pessoa' : ' pessoas') + '. Agora escolham o jogo.', 5); } else comeca(l);
  }
  function comeca(l) {
    var d = G.def[E.jogo], t = agora();
    jogs = l.map(function (v) { var i = v.n; return { v: v, n: i, nome: nome(i), cor: CORES[i], fato: fatos[i], rasto: v.id, corpo: v.corpo, cara: v.cara || (perfil[i] && perfil[i].veste), pontos: 0, x: v.corpo.anca[0], tSalto: -9, _ts: v.corpo.tSalto, escala: 1, seg: 0, P: null, s: 10 }; });
    K = {
      jogs: jogs, dur: serie ? Math.min(d.tempo ? E.dur : d.dur, d.tempo ? 60 : d.conta ? 60 : 40) : d.tempo ? E.dur : d.dur, t0: t, t: t, get W() { return W; }, get H() { return H; },
      visto: function (j) { var v = vivos[j.rasto]; return !!v && agora() - v.t < .7; },
      pos: function (j) { return { x: j.sx || W / 2, y: j.sy || H * C.CHAO, s: j.s || H * .1 }; },
      salta: function (j, tx, cor) { efeitos.push({ tx: semPontos(tx, cor !== '#ff9a9a'), x: j.P ? j.P[0][0] : W / 2, y: (j.P ? j.P[0][1] : H / 2) - j.s * .7, t: agora(), cor: cor }); },
      ganha: function (j, n, tx) { j.pontos += n; j.feliz = 1; S.bom(); this.salta(j, tx, '#8ff29b'); }, perde: function (j, n, tx) { j.pontos = Math.max(0, j.pontos - n); j.feliz = 0; S.mau(); if (Math.random() < .5) setTimeout(function () { S.risada('todos'); }, 350); this.salta(j, tx, '#ff9a9a'); },
      lat: camCon && camCon.relevo ? .18 : 0, nivel: E.nivel, etq: etiqueta, fala: function (x) { S.falar(x); },
      diz: function (tx, voz, sub) { $('gN').textContent = tx; $('gM').textContent = sub && sub !== ' ' ? sub : ''; $('gM').style.order = -1; $('gN').style.fontSize = tx.length > 14 ? '9.5vmin' : tx.length > 6 ? '12vmin' : '18vmin'; if (voz) S.falar(voz); }
    };
    E.nCena = 0; fase('jogo'); jogo = d.cria(K); if (E.jogos1) proxMus(false); E.jogos1 = true; tocaMus(); pintaPts(); S.falar('Comecem o desafio!'); E.dez = E.viva = false; E.lider = null;
  }
  /* durante o jogo só aparecem os nomes: a pontuação é surpresa e mostra-se no fim de todas as séries */
  function pintaPts() {
    var p = $('pts'), i, e; while (p.children.length > jogs.length) p.removeChild(p.lastChild);
    for (i = 0; i < jogs.length; i++) { e = p.children[i]; if (!e) { e = document.createElement('div'); e.className = 'pj'; e.appendChild(document.createElement('span')); p.appendChild(e); } e.style.borderColor = jogs[i].cor; e.firstChild.textContent = serie ? jogs[i].nome + ' (' + (serie.i + 1) + ' de ' + E.max + ')' : jogs[i].nome; }
  }
  function semPontos(tx, bom) { tx = String(tx).replace(/\s*[+\u2212-]\d+/g, '').trim(); return !tx || /^\d+$/.test(tx) ? (bom ? 'Boa!' : 'Ui!') : tx; }
  function acabaJogo() { if (serie) { var j = jogs[0]; S.parar(); jogo = null; S.bom(); seguinteSerie(j); return; } fecha(); }
  function fecha() { var meio = E.camp && !ultima(); S.parar(); $('gN').textContent = ''; $('gM').textContent = meio ? 'Prova ' + (E.camp.i + 1) + ' de ' + nProvas() + ' terminada' : 'E quem ganhou foi…'; E.fase = 'rufo'; fimT = agora() + (meio ? 1.4 : 2.4); if (!meio) S.rufo(); else S.falar(['Uau, que espectáculo!', 'Palmas para todos eles!', 'Vocês são incríveis!', 'Quero ouvir essa plateia!'][E.camp.i % 4]); jogo = null; enviar(); }
  function juntaN(l) { var n = l.map(function (j) { return j.nome; }); return n.length < 2 ? n[0] : n.slice(0, -1).join(', ') + ' e ' + n[n.length - 1]; }
  function mostraFim() {
    var o = jogs.slice().sort(function (a, b) { return b.pontos - a.pontos; }), topo = o[0].pontos, emp = o.filter(function (j) { return j.pontos === topo; }), d = G.def[E.jogo], l = $('fL'), lug = 0, ant = -1; resultado = o;
    o.forEach(function (j, i) { if (j.pontos !== ant) { lug = i + 1; ant = j.pontos; } j.lugar = lug; });
    $('fT').textContent = !topo ? 'Ninguém pontuou. Outra vez?' : emp.length > 1 ? 'Empate: ' + juntaN(emp) : (E.jogo === 'danca' ? 'A melhor dança é de ' : 'Ganhou ') + o[0].nome + '!';
    // campeonato: guarda os pontos em segredo e passa à prova seguinte; no fim mostra tudo. Quem estava fora da imagem fica com zero, mas não sai da tabela
    if (E.camp) {
      insc.forEach(function (x, i) { if (x && i < E.max && !o.some(function (j) { return j.n === i; })) { o.push({ n: i, nome: nome(i), cor: CORES[i], fato: fatos[i], corpo: {}, pontos: 0, lugar: o.length + 1 }); } });
      var hp = {}; o.forEach(function (j) { hp[j.n] = j.pontos ? [0, 10, 7, 5, 3, 2, 1][j.lugar] : 0; E.camp.p[j.n] += hp[j.n]; }); E.camp.h = (E.camp.h || []).concat([{ t: G.cats[E.cat].t, p: hp }]);
      if (!ultima()) { mostraTabela(o, hp, topo, emp); return; } var cp = E.camp.p; o.sort(function (a, b) { return cp[b.n] - cp[a.n]; }); lug = 0; ant = -1; o.forEach(function (j, i) { if (cp[j.n] !== ant) { lug = i + 1; ant = cp[j.n]; } j.lugar = lug; j.pt = null; j.pontos = cp[j.n]; }); topo = o[0].pontos; }
    l.innerHTML = ''; o.forEach(function (j) { var r = document.createElement('div'), i = document.createElement('i'), m = document.createElement('div'), b = document.createElement('b'), sm; r.className = 'rl'; i.textContent = j.lugar; i.style.background = j.cor; m.textContent = j.nome; if (E.camp) { sm = document.createElement('small'); sm.textContent = G.cats.map(function (x) { var l = E.camp.h.filter(function (h) { return h.t === x.t; }); return l.length ? x.t + ' ' + l.reduce(function (a, h) { return a + (h.p[j.n] || 0); }, 0) : ''; }).filter(Boolean).join(' · '); m.appendChild(sm); } else if (j.pt) { var n = j.pt.notas(); sm = document.createElement('small'); sm.textContent = 'Energia ' + n.energia + ' · Ritmo ' + n.ritmo + ' · Variedade ' + n.variedade; m.appendChild(sm); } b.textContent = j.pontos; r.appendChild(i); r.appendChild(m); r.appendChild(b); l.appendChild(r); });
    if (topo) noite.push({ jogo: E.camp ? 'Campeonato' : d.nome, nome: juntaN(o.filter(function (j) { return j.lugar === 1; })), p: topo });
    var q = $('fQ'), frase; q.innerHTML = '';
    if (E.camp) { $('fT').textContent = topo ? 'Grande campeão: ' + juntaN(o.filter(function (j) { return j.lugar === 1; })) + '!' : 'Ninguém pontuou. Outra vez?'; frase = (o.filter(function (j) { return j.lugar === 1; }).length > 1 ? 'Empate entre ' : 'Ganhou ') + juntaN(o.filter(function (j) { return j.lugar === 1; })) + '! Muitos parabéns! Palmas para todos eles!'; }
    else if (noite.length > 1) { var tt = document.createElement('b'); tt.textContent = 'Vencedores de hoje'; q.appendChild(tt); noite.slice(-4).reverse().forEach(function (x) { var e = document.createElement('div'); e.textContent = x.jogo + ': ' + x.nome + ' (' + x.p + ')'; q.appendChild(e); }); }
    if (!topo) S.falar('Ninguém pontuou desta vez!');
    if (topo) { S.vitoria(); S.falar(frase || (emp.length > 1 ? 'Empate entre ' + juntaN(emp) + '!' : 'Ganhou ' + o[0].nome + '! Muitos parabéns!')); S.falar('Mantenham-se nos vossos lugares!', true); for (var i = 0; i < 90; i++) conf.push({ x: Math.random() * W * .58, y: -Math.random() * H * .8, v: H * (.2 + Math.random() * .3), a: Math.random() * 6, cor: CORES[i % 6], r: H * (.008 + Math.random() * .008) }); }
    $('bOutra').textContent = E.camp ? 'Jogar outra vez' : 'Outra vez'; $('bSala').textContent = E.tel ? 'Preparar outro jogo' : 'Outro jogo'; fimT = t0f(); fase('fim');
  }
  function t0f() { return agora(); }
  /* ---------- comandos com o corpo: o telefone fica quieto e quem manda é o 1.º concorrente ---------- */
  var ges = new Gestos(), gesF = '', gesT = 0, gesH = false, MIMOG = { saltos: 'salta', cabeca: { pose: [130, 246, 130, 246] }, bracos: 'cima' };
  function regras() {
    var f = E.fase, um = nome(0), sai = { k: 'cabeca', seg: 5, a: 'sair', tx: 'mãos na cabeça', faz: 'sair do jogo', ja: 'A sair do jogo' }, para = { k: 'cabeca', seg: 3, a: 'parar', tx: 'mãos na cabeça', faz: 'parar', ja: 'A parar o jogo' }, salta = { k: 'palmas', n: 3, a: 'saltar', tx: '3 palmas no ar', faz: 'saltar' };
    if (!E.gestos || demo || agora() - camOk > 3) return [];
    if (f === 'montar') return E.passo === 'contar' ? [{ k: 'bracos', seg: 2, a: 'registar', todos: 1, tx: 'braços no ar', faz: 'começar o registo', ja: 'Vai começar o registo' }] : E.passo === 'num' && E.regOk && ocupados() === E.max && totalP() ? [{ k: 'saltos', n: 3, a: 'comecar', tx: '3 saltos', faz: 'começar' }, sai] : [];
    if (f === 'sala') return [{ k: 'saltos', n: 3, a: 'comecar', tx: '3 saltos', faz: 'começar' }, sai];
    if (f === 'fim') return agora() - fimT < 6 ? [] : [{ k: 'saltos', n: 3, a: 'comecar', tx: '3 saltos', faz: 'jogar outra vez' }, { k: 'cabeca', seg: 3, a: 'sala', tx: 'mãos na cabeça', faz: 'outro jogo', ja: 'Vamos preparar outro jogo' }];
    if (f === 'abertura' || f === 'explica' || f === 'tabela') return [salta, para];
    if (f === 'registo') return reg && reg.n > 0 && !reg.fim ? [para] : [];
    return f === 'foco' || f === 'jogo' ? [para] : [];
  }
  /* o corpo de quem manda: o 1.º concorrente; quando joga um de cada vez, quem está a jogar */
  function comandante(todos) {
    var t = agora(), v, i, k, l, j = E.fase === 'jogo' || E.fase === 'fim' ? jogs.filter(function (q) { return q.n === 0; })[0] || (serie && jogs[0]) : null; function ok(q) { return q && t - q.t < .7; }
    if (todos) { for (k in vivos) if (ok(vivos[k]) && vivos[k].corpo.bracosNoAr()) return vivos[k]; }
    if (j && ok(vivos[j.rasto])) return vivos[j.rasto]; if (perfil[0] && ok(vivos[perfil[0].rasto])) return vivos[perfil[0].rasto]; if (E.fase === 'registo') return null;
    l = gente(); for (i = 0; i < l.length; i++) if (l[i].n === 0 && ok(l[i])) return l[i]; return null;
  }
  function passoGestos(t, dt) {
    var l = regras(), f = E.fase + (E.fase === 'montar' ? E.passo : ''), i, r, q, v, h = null; if (gesH && (gesH = false, 1)) $('vJogo').style.opacity = $('vFim').style.opacity = ''; if (f !== gesF) { gesF = f; gesT = t; ges.limpa(true); } if (!l.length) return;
    v = comandante(l[0].todos); ges.ver(v ? v.id : null, v && v.corpo, t, dt);
    for (i = 0; i < l.length; i++) { r = l[i]; q = r.q = ges.quanto(r.k); if (r.seg && q > .5) h = r; if (r.n && q > (ges['u' + r.k] || 0)) S.conta(); if (r.n) ges['u' + r.k] = q; if (q >= (r.n || r.seg)) { ges.limpa(true); S.bom(); cmd({ a: r.a }); if (r.a === 'parar') return; } }
    dicas(l, t); if (h) { gesH = true; $('vJogo').style.opacity = $('vFim').style.opacity = .12; segura(h); }
  }
  function mimoG(k, t) { if (k === 'palmas') { var a = Math.max(0, Math.sin(t * 6)); return { pose: [150 + 12 * a, 150 + 72 * a, 150 + 12 * a, 150 + 72 * a] }; } return MIMOG[k]; }
  /* as dicas no ecrã; durante a prova só aparecem nos primeiros segundos */
  function dicas(l, t) {
    var f = E.fase, z = H * (f === 'fim' || f === 'montar' || f === 'sala' ? .034 : .027), pe = false, al = f === 'jogo' ? Math.min(1, 7 - (t - gesT)) : 1, y = f === 'fim' ? H * .957 : f === 'sala' ? H * .56 : f === 'montar' ? H * .095 : f === 'jogo' ? H * .2 : H * .06, tot = 0, um = l[0].todos ? '' : (serie && jogs[0] && f === 'jogo' ? jogs[0].nome : nome(0)) + ': ', x, w = [], i; if (al <= 0) return;
    function tx(r, i) { return (i && !pe ? '' : um) + r.tx + ' = ' + r.faz; }
    function mede() { letra('800', z); tot = 0; l.forEach(function (r, i) { w[i] = c.measureText(tx(r, i)).width + z * (3.7 + (r.n ? r.n * .75 : 0)); tot = pe ? Math.max(tot, w[i]) : tot + w[i] + (i ? z * .5 : 0); }); }
    var lim = f === 'fim' ? W * .55 : f === 'montar' ? W * .68 : W * .56; mede(); if (tot > lim) { z *= lim / tot; mede(); }
    x = f === 'fim' ? W * .015 : f === 'montar' ? W * .6275 - tot / 2 : W * .98 - tot; c.save(); c.globalAlpha = al;
    l.forEach(function (r, i) { var b = z * 2.6, s = z * .62, k, X = x + z * 2.8, q = r.q || 0; c.fillStyle = 'rgba(18,6,12,.9)'; barra(x, y - b / 2, w[i], b); if (r.seg && q > .1) { c.save(); barra(x, y - b / 2, w[i], b, true); c.fillStyle = '#ff4f93'; c.fillRect(x, y - b / 2, w[i] * Math.min(1, q / r.seg), b); c.restore(); }
      C.boneco(c, Mimo(mimoG(r.k, t), t).map(function (p) { return [x + z * 1.5 + p[0] * s, y + z * 1.05 + (p[1] - 1.4) * s * .95]; }), s, { estilo: 'risco', cor: i ? '#ff9ac2' : '#FFD400', n: 0, t: t });
      letra('800', z); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(tx(r, i), X, y + z * .05); if (r.n) for (k = 0; k < r.n; k++) { c.fillStyle = k < q ? '#53d06a' : 'rgba(255,255,255,.28)'; C.circ(c, x + w[i] - z * (.85 + (r.n - 1 - k) * .75), y, z * .27); }
      if (pe) y += b + z * .35; else x += w[i] + z * .5; });
    c.restore();
  }
  function barra(x, y, w, h, corta) { var r = h / 2; c.beginPath(); c.arc(x + r, y + r, r, Math.PI / 2, Math.PI * 1.5); c.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2); c.closePath(); if (corta) c.clip(); else c.fill(); }
  /* a segurar uma posição: aviso grande com a contagem, para dar tempo de largar */
  function segura(r) {
    var u = Math.min(1, r.q / r.seg), x = W / 2, y = H * .42, R = H * .13; c.save(); c.fillStyle = 'rgba(18,6,12,.97)'; barra(x - H * .5, y - H * .19, H, H * .38); c.lineWidth = H * .022; c.strokeStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.arc(x - H * .3, y, R, 0, 7); c.stroke(); c.strokeStyle = '#FFD400'; c.beginPath(); c.arc(x - H * .3, y, R, -Math.PI / 2, -Math.PI / 2 + u * Math.PI * 2); c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; escreve(String(Math.max(1, Math.ceil(r.seg - r.q))), x - H * .3, y + H * .008, R * 1.4, '900', H * .14); c.fillStyle = '#FFD400'; escreve(r.ja, x + H * .13, y - H * .035, H * .56, '900', H * .052); c.fillStyle = '#fff'; escreve(r.a === 'registar' ? 'Segurem os braços no ar' : 'Baixe os braços para continuar a jogar', x + H * .13, y + H * .045, H * .54, '700', H * .032); c.restore();
  }

  /* ---------- desenho ---------- */
  function cenaAgora(t) { if (E.cena !== 'auto') return E.cena; if (E.fase === 'montar') return 'palco'; if (E.fase === 'registo' && !E.local) return 'palco'; if (E.fase === 'tabela' && tb && tb.f === 'tabela' && tb.cena) return tb.cena; if (E.local && E.fase !== 'sala') return E.local; if (E.fase === 'jogo' || E.fase === 'rufo') { var d = G.def[E.jogo]; if (d.tempo) return ['palco', 'praia', 'rua', 'espaco'][Math.floor((t - K.t0) / 25) % 4]; return d.cena; } if (E.fase === 'fim') return 'palco'; return G.def[E.jogo].cena; }
  function pontos(v, dt, escala, chaoY) { // passa o corpo da câmara para o ecrã
    var co = v.corpo, k = co.k, d = v.d, f = Math.min(1, dt * 22), i, P = [], z = Z * (escala || 1), ax, sx;
    for (i = 0; i < 15; i++) { d[i][0] += (k[i][0] - d[i][0]) * f; d[i][1] += (k[i][1] - d[i][1]) * f; }
    ax = (d[9][0] + d[10][0]) / 2;
    if (E.real) { var e = Math.max(W / camA, H), ox = (camA * e - W) / 2, oy = (e - H) / 2; for (i = 0; i < 15; i++) P.push([d[i][0] * e - ox, d[i][1] * e - oy]); return { P: P, s: co.tor * e, x: ax * e - ox, y: co.chao * e - oy }; }
    sx = W * ESQ + ax / camA * W * LARG;
    for (i = 0; i < 15; i++) P.push([sx + (d[i][0] - ax) * z, chaoY - (co.chao - d[i][1]) * z]);
    return { P: P, s: co.tor * z, x: sx, y: chaoY };
  }
  function etiqueta(tx, x, y, tam, cor, fundo) { c.font = '800 ' + Math.round(tam) + 'px "Segoe UI",system-ui,Roboto,Arial,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; var w = c.measureText(tx).width + tam; if (fundo) { c.fillStyle = fundo; c.beginPath(); c.arc(x - w / 2 + tam * .35, y, tam * .75, Math.PI / 2, Math.PI * 1.5); c.arc(x + w / 2 - tam * .35, y, tam * .75, -Math.PI / 2, Math.PI / 2); c.fill(); } c.fillStyle = cor; c.fillText(tx, x, y + tam * .04); }
  function sombraChao(x, y, s) { c.fillStyle = 'rgba(0,0,0,.32)'; c.beginPath(); c.ellipse(x, y + s * .12, s * .75, s * .16, 0, 0, 7); c.fill(); }
  function medirZ(l, dt) { var m = 0; l.forEach(function (v) { m = Math.max(m, v.corpo.tor); }); if (!m) return; var alvo = M.lim(H * (E.fase === 'sala' ? .07 : E.fase === 'foco' ? .108 : G.def[E.jogo].zoom || .13) / m, H * .3, H * 3.2); Z = Z ? Z + (alvo - Z) * Math.min(1, dt * 1.5) : alvo; }
  function pintaFim(t, dt) {
    var alt = [.27, .21, .17], xs = [.345, .205, .485], i; for (i = 2; i >= 0; i--) {
      var j = resultado[i]; if (!j) continue; var x = W * xs[i], y = H * (C.CHAO + .06 - alt[i]), w = W * .135, s = H * (i ? .1 : .125);
      c.fillStyle = ['#FFD400', '#d9d4e0', '#e08a4b'][j.lugar - 1] || '#777'; c.fillRect(x - w / 2, y, w, H - y); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x - w / 2, y, w, H * .014); etiqueta(j.lugar + '.º', x, y + H * .075, H * .06, '#1a0a10');
      var v = vivos[j.rasto], co = j.corpo; if (!co.k) continue; var d = (v && v.corpo === co) ? v.d : co.k, f = Math.min(1, dt * 22), z = s / co.tor; if (v && v.corpo === co) for (var q = 0; q < 15; q++) { d[q][0] += (co.k[q][0] - d[q][0]) * f; d[q][1] += (co.k[q][1] - d[q][1]) * f; }
      var ax = (d[9][0] + d[10][0]) / 2, P = d.map(function (p) { return [x + M.lim((p[0] - ax) * z, -W * .1, W * .1), y - s * .1 - (co.chao - p[1]) * z]; });
      P = C.boneco(c, P, s, { estilo: E.estilo, cor: j.cor, n: j.n, veste: veste(j.n, j.cara), fato: j.fato, t: t, feliz: i ? .3 : 1 }) || P;
      if (j.lugar === 1) C.coroa(c, (P[1][0] + P[2][0]) / 2, (P[1][1] + P[2][1]) / 2 - s * .5, s * .28); etiqueta(j.nome, x, y + H * .135, H * .026, '#1a0a10');
    }
  }
  /* comentários durante o jogo, só quando o FF está calado */
  var ANIMA = [], nAn = 0; function anima() { if (!ANIMA.length) ANIMA = ['Vamos lá!', 'Quero sentir essa energia!', 'Que energia maravilhosa!', 'Quem está feliz faz barulho!', 'Isto é que é diversão!'].sort(function () { return Math.random() - .5; }); return E.jogo === 'danca' && nAn++ % 2 === 0 ? 'Dancem sem parar!' : ANIMA.pop(); }
  function comenta(t) { var f = K.t0 + K.dur - t, l; if (S.aFalar || G.def[E.jogo].conta || E.jogo === 'chefe' || E.jogo === 'buraco' || E.jogo === 'anoes' || E.jogo === 'solo' || E.jogo === 'semaforo') return; if (t - K.t0 > 9 && f > 14 && (!E.tC || t - E.tC > 12)) { l = jogs.slice().sort(function (a, b) { return b.pontos - a.pontos; }); if (jogs.length > 1 && E.lider == null && t - K.t0 > 16) { E.lider = 1; E.tC = t; S.falar(anima()); } else if (!E.viva && !l[0].pontos) { E.viva = true; E.tC = t; S.falar(anima()); } } }
  var tA = agora(), tPts = 0, tCara = 0, velho = '', trans = 0, antes = '';
  /* página de abertura: a cena do quebra-cabeças (quebra.js), até o telefone do ADM ligar */
  var qc = null, qF = '', qE = 0;
  var ex = null, exOn = false, exT = 0, exK = 0, exA = 0;
  function pintaEntrada(t) {
    var alto = W / H < 1, A = alto ? { x: 0, y: H * .075, w: W, h: H * .455, alto: true } : { x: 0, y: 0, w: W - Math.max(W * .3, Math.min(W, H) * .48), h: H }, real = falando(t) && fala.t !== qF, cheio;
    if (!qc) { qc = new Quebra(true); ex = new Exemplo(); } if (qc.cheio && !guia.on) guia(); if (vi && vi.novo && t - vi.t0 > vi.a) { vi.novo = false; qc.novo(A, t); }
    /* "para jogar é muito simples": as personagens largam o quebra-cabeças e mostram na tela cada passo que o FF explica */
    var k = guia.on && guia.k || 0; if (vi && vi.ex != null && t - vi.t0 > vi.a) { exOn = vi.ex; vi.ex = null; if (exOn) { ex.novo(); exT = t; } else qc.novo(A, t); } if (!vi && !!k !== exOn) vi = { t0: t, vivo: true, ex: !!k, n: nVi++, a: .35, b: .6, c: .4 };
    var FFx = { ff: function (x, y, h, o) {
      if (o.fala && !real) { if (qF !== o.fala || !qE) { qF = o.fala; qE = t; } } else if (!o.fala) qE = 0; var tx = real ? fala.t : o.fala, em = real ? fala.em : qE, k = h / (1 + Apresentador.PE), l, tam, w = 0, X; if (real && (o.anda || !qc.cheio)) { x = A.x + A.w * .82; o.anda = 0; }
      Apresentador.desenha(c, x, y - k * Apresentador.PE, k, t, { fala: !!tx && (real || t - em < tx.length * .07 + .4), texto: tx, em: em, anda: o.anda, passo: x / (k * .785) * 6.2832, gesto: tx ? null : o.gesto, calado: 'falar' }); if (!tx || o.anda) return;
      tam = Math.max(12, A.h * .032); l = linhas(tx, A.w * .3, tam); l.forEach(function (z) { w = Math.max(w, c.measureText(z).width); }); w += tam * 1.4; h = l.length * tam * 1.28 + tam; X = Math.min(A.x + A.w - w - tam * .4, x - w * .5); y -= k * 1.52 + tam; c.fillStyle = '#fff'; c.fillRect(X, y - h, w, h); C.poli(c, [[x - tam * .4, y - 1], [x + tam * .8, y - 1], [x, y + tam * .9]]); c.fillStyle = '#1a0a10'; c.textAlign = 'left'; c.textBaseline = 'top'; l.forEach(function (z, i) { c.fillText(z, X + tam * .7, y - h + tam * .55 + i * tam * 1.28); });
    } };
    if (exOn && qc.g) {
      c.drawImage(C.fundo(qc.fundo, W, H), 0, 0, W, H); c.fillStyle = 'rgba(18,6,12,.42)'; c.fillRect(0, 0, W, H); var ft = A.h * (A.alto ? .52 : .5); Quebra.tripe(c, A.x + A.w * .95, qc.g.gy, ft * .8, true); if (k) exK = k; ex.pinta(c, A, exK || 1, t - Math.max(exT, guia.t0 || 0), t, Math.min(.1, t - (exA || t)), { qr: $('qr1'), fundo: function (n) { return C.fundo(n, 480, 270); } }); exA = t; FFx.ff(A.x + A.w * .82, qc.g.gy + qc.g.S * .3, ft, { anda: 0, gesto: k === 8 ? 'entusiasmado' : 'convidando' });
    } else cheio = qc.pinta(c, A, t, W, H, FFx);
    if (cheio && !vi) { vi = { t0: t, vivo: true, novo: true, n: nVi++, a: .5, b: 1, c: .5 }; }
    if (vi) { pintaLogo(t - vi.t0, vi.a, vi.b, vi.c, vi.n, A.x + A.w / 2, A.y + A.h / 2, alto ? 1 : A.w / W * .95); if (t - vi.t0 > vi.b + vi.c) vi = null; }
  }
  function quadro() {
    requestAnimationFrame(quadro);
    var t = agora(), dt = Math.min(.1, t - tA); tA = t; if (demo) demo.passo(t);
    if (E.fase === 'ligar') { pintaEntrada(t); return; }
    // cenário novo: passa sempre o logotipo à frente (no menu dos jogos só há uma passagem suave; entre provas a tabela já tem o seu)
    var ce = cenaAgora(t), jg = E.fase === 'jogo' || E.fase === 'rufo'; if (ce !== velho) { if (velho && E.fase !== 'sala' && E.fase !== 'tabela') { if (!vi) mudaCena(t, jg); } else { antes = velho; trans = t; } if (!vi || !vi.vivo || !jg || t - vi.t0 > vi.a) velho = ce; else ce = velho; }
    if (vi && !vi.vivo && t - vi.t0 < vi.a) c.drawImage(CP, 0, 0, W, H); else pintaCena(t, dt, ce);
    if (vi) { pintaLogo(t - vi.t0, vi.a, vi.b, vi.c, vi.n); if (t - vi.t0 > vi.b + vi.c) vi = null; }
    if (!vi) passoGestos(t, dt);
  }
  function pintaCena(t, dt, ce) {
    var pul = S.pulso(t), l, i;
    if (E.real && E.fase !== 'fim') { c.clearRect(0, 0, W, H); if (E.fase !== 'sala') { c.fillStyle = 'rgba(18,6,12,.25)'; c.fillRect(0, 0, W, H); } }
    else { c.drawImage(C.fundo(ce, W, H), 0, 0); if (antes && t - trans < .8) { c.globalAlpha = 1 - (t - trans) / .8; c.drawImage(C.fundo(antes, W, H), 0, 0); c.globalAlpha = 1; } C.anima(c, ce, W, H, t, pul); }
    if (E.fase === 'fim') { pintaFim(t, dt); if (falando(t)) ffPe(W * .08, H * .97, H * .5, t, 'agradecimento'); else Apresentador.danca(c, W * .08, H * .97, H * .5, t, {}); balao(W * .015, H * .45, t); }
    else if (E.fase === 'tabela') { if (tb) pintaTabela(t); }
    else if (E.fase === 'abertura') { if (ab) pintaAbertura(t); }
    else if (E.fase === 'registo') { pintaReg(t, dt); }
    else if (E.fase === 'montar') { pintaMontar(t); }
    else if (E.fase === 'explica') { pintaExplica(t); if (exp.fim) { S.calar(); entraFoco('jogo'); } }
    else if (E.fase === 'sala' || E.fase === 'foco') {
      l = E.fase === 'foco' && foco.um != null ? soUm(foco.um) : gente(); medirZ(l, dt); if ((E.estilo === 'rosto' || E.estilo === 'fantasia' || perfil.some(Boolean)) && t - tCara > 2.5 && l.some(function (v) { return !v.cara && t - v.desde > 1; })) { tCara = t; pedeCaras(); } var chao = E.fase === 'sala' ? H * .5 : H * CF;
      var aq = {}, xo = l.map(function (v) { return W * ESQ + (v.corpo.anca[0] / camA) * W * LARG; }); l.forEach(function (v) { aq[v.n] = 1; });
      function vago() { var m = -1, b = W / 2, q, x, d; for (q = 0; q <= 12; q++) { x = W * (ESQ + .03 + (LARG - .04) * q / 12); d = 1e9; xo.forEach(function (z) { d = Math.min(d, Math.abs(z - x)); }); if (d > m) { m = d; b = x; } } xo.push(b); return b; }
      var solo1 = E.fase === 'foco' && foco.um != null; if (!solo1) for (i = 0; i < E.max; i++) if (perfil[i] && !aq[i]) { espera(i, vago(), chao, H * (E.fase === 'sala' ? .065 : .1), t, E.fase === 'foco' ? ', venha!' : ''); aq[i] = 1; }
      if (E.fase === 'foco' && !E.real) { if (!solo1) for (i = 0; i < E.max; i++) { var lx = W * (ESQ + LARG * (i + .5) / E.max); c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.ellipse(lx, H * CF + H * .012, H * .1, H * .03, 0, 0, 7); c.fill(); etiqueta(String(i + 1), lx, H * CF + H * .06, H * .03, '#fff'); }
        if (!solo1) for (i = 0; i < E.max && !foco.assim; i++) { if (aq[i]) continue; var fx = l.length || perfil.some(Boolean) ? vago() : W * (ESQ + LARG * (i + .5) / E.max); c.setLineDash([H * .014, H * .012]); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = H * .005; c.beginPath(); c.ellipse(fx, H * CF, H * .1, H * .03, 0, 0, 7); c.stroke(); c.setLineDash([]); etiqueta('?', fx, H * (CF - .06), H * .05, '#fff'); } }
      l.forEach(function (v) { var n = v.n;
        var r = pontos(v, dt, 1, chao); if (!E.real) { sombraChao(r.x, r.y, r.s); }
        if (E.fase === 'foco') { c.strokeStyle = CORES[n]; c.lineWidth = H * .007; c.beginPath(); c.ellipse(r.x, r.y + r.s * .1, r.s * 1.1, r.s * .32, 0, 0, 7); c.stroke(); }
        r.P = C.boneco(c, r.P, r.s, { estilo: E.real ? 'risco' : E.estilo, cor: CORES[n], n: n, veste: veste(n, v.cara), fato: fatos[n], t: t, feliz: .3 }) || r.P; if (E.fase === 'foco' && v.ori) seta(v.ori.d, r.x + (v.ori.d === 'dir' ? 1 : v.ori.d === 'esq' ? -1 : 0) * r.s * 1.75, v.ori.d === 'dir' || v.ori.d === 'esq' ? r.y - r.s * 2 : r.y - r.s * 1.1, H * .06, t);
        etiqueta(E.fase === 'foco' ? (v.corpo.pes ? nome(n) : nome(n) + ': não vejo os pés') : nome(n), r.x, r.P[1][1] - r.s * .85, H * .026, '#000', CORES[n]);
      });
      if (E.fase === 'foco') { ffFoco(t, dt); } else { apresentador(W * .09, H * .635, H * .33, t); balao(W * .02, H * .295, t, W * .19); }
      if (E.fase === 'foco') passoFoco(t); else { var tx = (ocupados() ? 'Inscritos ' + ocupados() + ' de ' + E.max + '. ' : '') + (t - camOk > 3 ? 'Sem imagem da câmara' : !l.length ? 'À procura de pessoas…' : 'Vejo ' + l.length + (l.length === 1 ? ' pessoa' : ' pessoas')); if ($('vejo').textContent !== tx) $('vejo').textContent = tx; }
    } else if (K) {
      K.t = t; if (E.fase === 'jogo') { if (E.mus.bpm && E.lista.length > 1 && t - E.tM > 90) proxMus(true); S.batida(); jogo.passo(dt, t); }
      medirZ(jogs.map(function (j) { return { corpo: j.corpo }; }), dt); if (jogo && jogo.tras) jogo.tras(c);
      jogs.forEach(function (j) {
        var v = vivos[j.rasto] || j.v; if (!v || v.corpo !== j.corpo) v = j.v; if (!v || !v.d) return; if (v.corpo === j.corpo) j.v = v; var r = pontos(v, dt, j.escala, H * C.CHAO); j.P = r.P; j.s = r.s; j.sx = r.x; j.sy = r.y;
        c.globalAlpha = t - v.t > 1.5 ? .45 : 1; if (jogo && jogo.antes) jogo.antes(c, j); else if (!E.real) sombraChao(r.x, r.y, r.s);
        j.P = C.boneco(c, r.P, r.s, { estilo: E.real ? 'risco' : E.estilo, cor: j.cor, n: j.n, veste: veste(j.n, j.cara), fato: j.fato, t: t, feliz: j.feliz || 0 }) || r.P; if (jogo && jogo.depois) jogo.depois(c, j); c.globalAlpha = 1;
      });
      jogs.forEach(function (j) { if (j.P) etiqueta(K.visto(j) ? j.nome : j.nome + ', volta!', j.sx, Math.min(H * .965, j.sy + j.s * .45), H * .024, '#000', j.cor); });
      if (jogo && jogo.frente) jogo.frente(c); var con = G.def[E.jogo].conta; espreita(t, dt, con && jogo && jogo.p ? 'ouvindo' : 'convidando');
      if (E.fase === 'jogo') comenta(t);
      if (E.fase === 'jogo') { var falta = Math.max(0, Math.ceil(K.t0 + K.dur - t)), rl = Math.floor(falta / 60) + ':' + ('0' + falta % 60).slice(-2); if ($('rel').textContent !== rl) { $('rel').textContent = rl; $('rel').className = 'rel' + (falta <= 10 ? ' fim' : ''); if (falta <= 5 && falta) S.conta(); } if (t - tPts > .25) { tPts = t; pintaPts(); } if (t >= K.t0 + K.dur) acabaJogo(); }
      else if (t >= fimT) mostraFim();
    }
    for (i = efeitos.length - 1; i >= 0; i--) { var e = efeitos[i], q = (t - e.t) / 1.1; if (q > 1) { efeitos.splice(i, 1); continue; } c.globalAlpha = Math.min(1, 2 - q * 2); etiqueta(e.tx, M.lim(e.x, W * .08, W * .92), Math.max(H * .2, e.y) - q * H * .07, H * .034, '#000', e.cor); c.globalAlpha = 1; }
    for (i = conf.length - 1; i >= 0; i--) { var o = conf[i]; o.y += o.v * dt; o.a += dt * 4; if (o.y > H) { conf.splice(i, 1); continue; } c.save(); c.translate(o.x + Math.sin(o.a) * 9, o.y); c.rotate(o.a); c.fillStyle = o.cor; c.fillRect(-o.r, -o.r / 2, o.r * 2, o.r); c.restore(); }
    if ((E.fase === 'jogo') && t - camOk > 4) aviso('A câmara deixou de enviar. Vejam o telefone.', 2);
  }
  function vista() { $('cam').style.visibility = E.real ? 'visible' : 'hidden'; if (camCon) manda(camCon, { t: 'video', v: E.real }); }

  /* ---------- ligação aos telefones ---------- */
  var ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', codigo = '', par = null, ligs = [], camCon = null, local = null, demo = null, ultEstado = '';
  function ola() { if (E.ola) return; E.ola = true; S.falar('Olá! Eu sou o FF, o vosso novo amigo!'); }
  function novoCodigo() { var s = '', a = new Uint32Array(6), i; crypto.getRandomValues(a); for (i = 0; i < 6; i++) s += ABC[a[i] % 32]; return s; }
  function opcoes() { var s = /^(localhost|127\.0\.0\.1):(\d+)$/.exec(param('servidor')); return s ? { host: s[1], port: +s[2], path: '/', secure: false, debug: 0 } : { debug: 0 }; } // "servidor" só serve para testes no próprio computador
  function manda(x, m) { try { if (x && x.open) x.send(m); } catch (e) { } }
  function desenhaQR(cv, tx) { var q = qrcode(0, 'M'), n, s, r, k, x; q.addData(tx); q.make(); n = q.getModuleCount(); s = Math.max(3, Math.floor(420 / n)); cv.width = cv.height = n * s; x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, n * s, n * s); x.fillStyle = '#000'; for (r = 0; r < n; r++) for (k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect(k * s, r * s, s, s); }
  /* dois caminhos ao mesmo tempo: ligação directa (PeerJS) e, para qualquer rede, a base Firebase */
  var temRtc = !!(window.Peer && (window.RTCPeerConnection || window.webkitRTCPeerConnection)), relevoTv = null;
  function mostraCodigo() {
    var u = location.href.replace(/[?#].*$/, '').replace(/[^\/]*$/, '') + 'telefone.html', sv = param('servidor'), bd = param('bd'), q = u + '?c=' + codigo + (sv ? '&servidor=' + encodeURIComponent(sv) : '') + (bd ? '&bd=' + encodeURIComponent(bd) : '');
    try { sessionStorage.setItem('ffcod', codigo); } catch (e) { } $('erL').textContent = ''; desenhaQR($('qr1'), q); desenhaQR($('qr2'), q); $('cod1').textContent = $('cod2').textContent = codigo; $('end1').textContent = u.replace(/^https?:\/\//, ''); window.__cod = codigo;
  }
  function ligacao(x) {
    x.on('open', function () { ligs.push(x); ultEstado = ''; enviar(); });
    x.on('data', function (m) { if (!m || typeof m !== 'object') return; if (m.t === 'p') { if (x === camCon) aoPoses(m); } else if (m.t === 'f') { if (x === camCon) aoCara(m); } else if (m.t === 'camara') { camCon = x; E.tel = true; if (x.relevo) E.real = false; vivos = {}; posicionado = false; perfil.forEach(function (p) { if (p) p.rasto = -1; }); if (E.fase === 'ligar') monta('camara', 0); if (m.max >= 2 && m.max <= 6) cmd({ a: 'max', v: m.max }); vista(); enviar(); } else if (m.t === 'adm') { if (adm && adm !== x && adm.open && adm.uid !== String(m.uid)) { manda(x, { t: 'naoadm' }); return; } x.uid = String(m.uid).slice(0, 40); adm = x; E.tel = true; ultEstado = ''; if (E.fase === 'ligar') monta('num', 0); enviar(); } else if (m.t === 'insc') { if (x === adm) inscreve(m); } else if (m.t === 'somnome') { var sa = x === adm && insc[m.i] && typeof m.som === 'string' && m.som.length < 16000 && /^data:audio\/[^,]{1,60};base64,([A-Za-z0-9+\/=]+)$/.exec(m.som); if (sa) try { S.gravarNome(insc[m.i].nome, b64(sa[1])); } catch (e) { } } else if (m.t === 'mus0' || m.t === 'mus1') { if (x === adm || (x === camCon && !adm)) recebeMusica(x, m); } else if (m.t === 'cmd') { if (x === adm || (x === camCon && (!adm || /^(posicionar|registar)$/.test(m.a)))) cmd(m); } });
    function foi() { ligs = ligs.filter(function (y) { return y !== x; }); if (x === adm) adm = null; if (x === camCon) { camCon = null; aviso('O telefone-câmara desligou-se. À espera que volte…', 6); } enviar(); }
    x.on('close', foi); x.on('error', foi);
  }
  function ligar() {
    codigo = codigo || (function () { try { return /^[A-Z2-9]{6}$/.test(sessionStorage.getItem('ffcod') || '') ? sessionStorage.getItem('ffcod') : ''; } catch (e) { return ''; } })() || novoCodigo();
    if (window.Relevo && !relevoTv) relevoTv = Relevo.tv(codigo, ligacao, function (ok) { if (ok) mostraCodigo(); else if (!temRtc) { $('erL').textContent = 'Esta TV não consegue ligar ao telefone. Abra esta página num computador ou numa Android TV ligada ao ecrã.'; $('cod1').textContent = '—'; } });
    if (!temRtc) return;
    par = new Peer('ffkjogos-' + codigo, opcoes());
    par.on('open', mostraCodigo);
    par.on('connection', ligacao);
    par.on('call', function (ch) { if (!camCon || ch.peer !== camCon.peer) { ch.close(); return; } ch.answer(); ch.on('stream', function (s) { if (!local) { $('cam').srcObject = s; var p = $('cam').play(); if (p && p.catch) p.catch(function () { }); } }); });
    par.on('disconnected', function () { setTimeout(function () { if (par && !par.destroyed) try { par.reconnect(); } catch (e) { } }, 2500); });
    par.on('error', function (e) { if (e.type === 'unavailable-id') { par.destroy(); if (window.__cod) { setTimeout(ligar, 5000); return; } if (relevoTv) { relevoTv(); relevoTv = null; } codigo = novoCodigo(); try { sessionStorage.removeItem('ffcod'); } catch (z) { } setTimeout(ligar, 400); } else if (e.type !== 'peer-unavailable' && E.fase === 'ligar' && !window.__cod) { $('erL').textContent = 'Sem ligação à Internet para criar o código. A tentar outra vez…'; if (!par.open) { par.destroy(); setTimeout(ligar, 4000); } } else if (!par.open && !par.disconnected && e.type !== 'peer-unavailable') { par.destroy(); setTimeout(ligar, 8000); } });
  }
  /* ---------- música guardada no telefone do ADM: chega aos bocados ---------- */
  function recebeMusica(x, m) {
    var r = x.mus, b;
    if (m.t === 'mus0') { x.mus = null; if (!(m.tam > 0 && m.tam <= 26e6) || !(m.n > 0 && m.n < 4000)) return; x.mus = { nome: String(m.nome || 'Música').replace(/[\u0000-\u001f]/g, '').slice(0, 60), tipo: /^(audio\/[\w.+-]+|video\/mp4)$/.test(m.tipo) ? m.tipo : 'audio/mpeg', tam: m.tam, n: m.n, id: m.id, i: 0, l: [], c: 0 }; return; }
    if (!r || m.id !== r.id || m.i !== r.i || typeof m.b !== 'string' || m.b.length > 60000) return;
    try { b = b64(m.b); } catch (e) { x.mus = null; return; } r.l.push(b); r.c += b.byteLength; r.i++; if (r.c > r.tam) { x.mus = null; return; }
    if (r.i === r.n) { x.mus = null; if (r.c !== r.tam) { manda(x, { t: 'musfim', ok: false }); return; } var k = { k: 'tel' + Date.now(), t: r.nome, a: 'do telefone', u: URL.createObjectURL(new Blob(r.l, { type: r.tipo })), local: true }; Musicas.junta(k); E.minha = true; E.mus = k; manda(x, { t: 'musfim', ok: true }); aviso('Música recebida: ' + k.t, 4); if (E.fase === 'sala') pintaSala(); enviar(); }
  }
  /* ---------- inscrições ---------- */
  function b64(s) { var b = atob(s), a = new Uint8Array(b.length), i; for (i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; }
  /* o ADM fotografa e escreve o nome de cada um no telefone dele. m.r = volta a enviar depois de uma falha de ligação: não se fala outra vez */
  /* o concorrente escolhe a personagem; quem ainda não se registou e a tinha sorteada fica com outra */
  function escolhe(i, k) { var j = fatos.indexOf(k); if (j < 0 || !(i >= 0 && i < 6) || i !== Math.floor(i) || j === i || (j < E.max && insc[j])) return; fatos[j] = fatos[i]; fatos[i] = k; ultEstado = ''; }
  function inscreve(m) {
    var nm = String(m.nome || '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, 14), i = Number(m.i), o, novo; if (!nm || !(i >= 0 && i < E.max) || i !== Math.floor(i)) return;
    if (typeof m.f === 'string') escolhe(i, m.f);
    novo = !insc[i] && !m.r; o = { nome: nm, foto: insc[i] && insc[i].foto, j: String(m.j || (insc[i] && insc[i].j) || '') }; if (!insc[i] || (o.j !== insc[i].j && !m.r)) { perfil[i] = null; E.regOk = false; } insc[i] = o;
    if (typeof m.j === 'string' && m.j.length < 40000 && /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(m.j)) { var im = new Image(); im.onload = function () { o.foto = { j: im, b: null, r: ['', '', '', '', '', pele(im)] }; }; im.src = m.j; }
    if (novo) { S.palmas(); if (mt) mt.novo = { n: i, t: agora() }; }
    avisaInsc();
  }
  function pele(im) { try { var v = document.createElement('canvas'), x, d, R = [], Gg = [], B = [], i; v.width = v.height = 40; x = v.getContext('2d'); x.drawImage(im, 0, 0, 40, 40); d = x.getImageData(12, 18, 16, 8).data; for (i = 0; i < d.length; i += 4) { R.push(d[i]); Gg.push(d[i + 1]); B.push(d[i + 2]); } function m(l) { return l.sort(function (a, b) { return a - b; })[l.length >> 1]; } R = m(R); Gg = m(Gg); B = m(B); return R > B + 6 && R > 40 ? '#' + [R, Gg, B].map(function (n) { return ('0' + n.toString(16)).slice(-2); }).join('') : ''; } catch (e) { return ''; } }
  function avisaInsc() { ultEstado = ''; enviar(); }
  function enviar() {
    var m = { t: 'st', fase: E.fase, voo: !!(ab && /^(voo|entra)$/.test(ab.f)), jogo: E.jogo, estilo: E.estilo, cena: E.real ? 'camara' : E.cena, dur: E.dur, max: E.max, mus: nomeMus(), pl: E.lista.map(function (q) { return q.t; }), pi: E.li, mt: Musicas.doTelefone().map(function (q) { return [q.k, q.t]; }), nomes: [0, 1, 2, 3, 4, 5].map(function (i) { return insc[i] ? insc[i].nome : E.nomes[i]; }), insc: insc.map(function (o) { return o ? 1 : 0; }), cat: E.cat, nivel: E.nivel, expl: E.expl, gestos: E.gestos, reg: reg ? reg.n + 1 : 0, passo: E.passo, quem: E.quem, fatos: fatos.slice(0, 6), plano: E.plano, quais: E.quais, nc: nProvas(), pronto: E.regOk && ocupados() === E.max, camp: E.camp ? E.camp.i + 1 : 0, modo: E.modo, vez: foco && foco.um != null ? nome(foco.um) : '', adm: !!(adm && adm.open), n: jogs.length, cam: !!(camCon || local || demo), falta: !!foco && $('bAssim').style.display !== 'none', rank: E.fase === 'fim' && resultado ? resultado.map(function (j) { return [j.nome, j.pontos]; }) : null }, s = JSON.stringify(m);
    if (s === ultEstado) return; ultEstado = s; ligs.forEach(function (x) { manda(x, m); });
  }
  setInterval(enviar, 500);

  /* câmara do próprio computador (ou webcam ligada à TV) */
  $('bLocal').onclick = function () {
    var er = $('erL'), b = this; b.disabled = true; er.textContent = 'A ligar a câmara…';
    var s = document.createElement('script'); s.type = 'module'; s.src = 'detetor.js?v=59'; s.onerror = function () { falha('mod'); };
    function falha(e) { b.disabled = false; er.textContent = e && e.name === 'NotAllowedError' ? 'A câmara está bloqueada. Autorize-a no navegador e tente de novo.' : e && (e.name === 'NotFoundError' || e.message === 'sem-camara') ? 'Este aparelho não tem câmara. Use o telefone.' : 'Não foi possível usar a câmara aqui. Use o telefone.'; }
    function segue() { FFDet.abrirCamara('user').then(function (st) { var v = $('cam'); v.srcObject = st; return v.play().then(function () { er.textContent = 'A carregar o reconhecimento de pessoas… (só demora na primeira vez)'; return FFDet.criar({ video: v, max: E.max, motor: param('motor') || undefined, aoVer: aoPoses }); }); }).then(function (d) { local = d; window.__det = d; fase('sala'); pintaSala(); ola(); }).catch(falha); }
    if (window.FFDet) segue(); else { addEventListener('ffdet', segue, { once: true }); document.head.appendChild(s); }
  };

  var ORDEM = { esq: 1, dir: 1, cima: 1, agacha: 1 };
  /* demonstração sem câmara: dançarinos inventados que também obedecem aos jogos */
  $('bDemo').onclick = function () { demo = novaDemo(E.max < 4 ? 4 : E.max); E.max = demo.n; fase('sala'); pintaSala(); ola(); aviso('Demonstração: estes bonecos são inventados. Para jogar a sério, ligue uma câmara.', 6); };
  function novaDemo(n) {
    var ult = 0, jeito = [1, .55, .8, .3, .9, .65], est = {};
    return {
      n: n, passo: function (t) {
        if (t - ult < .05) return; ult = t; var ps = [], i, a = 1.78, ts = .165;
        for (i = 0; i < this.n; i++) {
          var h = jeito[i], e = est[i] || (est[i] = { s: -9, c: 0, b: 0, bo: null }), j = jogs[i], o = jogo && jogo.o, cm = jogo && jogo.cmd, tok = 'parado', op = { i: i, per: 60 / (E.mus.bpm || 120) * 2, seguro: true }, d;
          if (E.fase === 'fim') tok = 'danca'; else if (E.fase === 'jogo' && jogo && j) {
            if (jogo.dica) { tok = jogo.dica(j); op.seguro = E.jogo !== 'agacha'; if (typeof tok === 'string' && ORDEM[tok] && Math.random() > .25 + h) tok = e.tok || 'parado'; } else if (E.jogo === 'danca' || (E.jogo === 'estatua' && (!jogo.quieto || i === 3))) tok = 'danca';
            if (o && e.bo !== o && t > o.chega - .22) { e.bo = o; if (Math.random() < .35 + h * .65) { if (o.tipo === 'pedra') e.s = t; else e.c = t + .75; } }
            if (E.jogo === 'buraco' && cm && j.dentro !== (cm === 'dentro') && t - e.s > .9 && Math.random() < h * .12) e.s = t;
            if (E.jogo === 'anoes' && cm && Math.random() < h * .2) { e.c = cm === 'anao' ? t + 1.1 : 0; e.b = cm === 'gigante' ? t + 1.2 : 0; }
            if (tok === 'salta' && E.jogo !== 'saltos') { if (t - e.s > .95) e.s = t; tok = 'parado'; } if (e.c > t) tok = 'agacha'; else if (e.b > t) tok = 'cima';
          }
          e.tok = tok; if (t - e.s < .5) op.salto = (t - e.s) / .5; var cx = a * (i + .5) / this.n + (jogo && jogo.bs ? alvoBola(i, a, this.n) : 0), kk = [];
          Mimo(tok, t, tok === 'danca' ? h : 1, op).forEach(function (p) { kk.push(Math.round((1 - (cx + p[0] * ts) / a) * 5000 + (Math.random() - .5) * 8), Math.round((.7 + p[1] * ts) * 5000 + (Math.random() - .5) * 8), 9); }); ps.push({ i: i + 1, k: kk });
        }
        aoPoses({ t: 'p', a: a, ms: t * 1000, ps: ps });
      }
    };
    function alvoBola(i, a, n) { var j = jogs[i]; if (!j) return 0; var m = null; jogo.bs.forEach(function (b) { if (!b.fora && b.tipo !== 'pedra' && Math.abs(b.x - W * (i + .5) / n) < W * .1 && b.y > H * .1 && (!m || b.y > m.y)) m = b; }); j.dx = (j.dx || 0) + ((m ? (m.x / W - (i + .5) / n) * a : 0) - (j.dx || 0)) * .12 * jeito[i]; return j.dx; }
  }

  /* ---------- músicas ---------- */
  var mT = 0;
  function listaMus() { var q = $('mq').value; Musicas.procurar(q).then(function (l) { if (q !== $('mq').value) return; var o = $('lm'); o.innerHTML = ''; if (!l.length) o.textContent = 'Nada encontrado. Tente só uma parte do nome.'; l.forEach(function (m) { var d = document.createElement('div'), ja = E.lista.some(function (y) { return y.k === m.k; }); d.className = 'lmu'; d.appendChild(bt([m.t + ' ', ['small', m.a || '']], function () { cmd({ a: 'mus', v: m.k }); fechaMus(); })); if (m.k !== 'ffroda') d.appendChild(bt([ja ? 'Tirar' : '+ Playlist'], function () { var b = this, i = -1; E.lista.forEach(function (y, q) { if (y.k === m.k) i = q; }); if (i >= 0) { cmd({ a: 'plmenos', v: i }); b.textContent = '+ Playlist'; } else { cmd({ a: 'plmais', v: m.k }); b.textContent = 'Tirar'; } }, 'mais')); o.appendChild(d); }); }); }
  function abreMus() { $('vMus').className = 'v on'; $('mq').value = ''; listaMus(); setTimeout(function () { $('mq').focus(); }, 50); }
  function fechaMus() { $('vMus').className = 'v'; pintaSala(); var b = document.querySelector('[data-f=mus]'); if (b) b.focus(); enviar(); }
  $('mq').oninput = function () { clearTimeout(mT); mT = setTimeout(listaMus, 250); }; $('bFecha').onclick = fechaMus; $('bFich').onclick = function () { $('fich').click(); };
  $('fich').onchange = function () { var f = this.files && this.files[0]; if (f) { E.minha = true; E.mus = { k: 'tel' + Date.now(), a: 'deste aparelho', t: f.name.replace(/\.\w+$/, '').slice(0, 60), u: URL.createObjectURL(f), local: true }; Musicas.junta(E.mus); fechaMus(); } };

  $('bSair').onclick = $('bSair2').onclick = function () { maisUma(this, sair); }; $('bParar').onclick = function () { cmd({ a: 'parar' }); }; $('bSalta').onclick = function () { cmd({ a: 'saltar' }); }; $('bAssim').onclick = function () { cmd({ a: 'assim' }); }; $('bConta').onclick = function () { cmd({ a: 'registar' }); }; $('bOutra').onclick = function () { cmd({ a: 'comecar' }); }; $('bSala').onclick = function () { cmd({ a: 'sala' }); };

  /* comando da TV: setas saltam para o botão mais próximo nessa direcção; Voltar pára */
  addEventListener('keydown', function (e) {
    S.desperta(); var k = e.keyCode, d = { 37: [-1, 0], 38: [0, -1], 39: [1, 0], 40: [0, 1] }[k], a = document.activeElement, txt = a && a.id === 'mq';
    if (k === 10009 || k === 461 || k === 27) { e.preventDefault(); if ($('vMus').className === 'v on') fechaMus(); else if (E.fase === 'ligar') location.href = 'index.html'; else if (E.fase !== 'sala') cmd({ a: 'sala' }); return; }
    if (!d || (txt && d[0])) return; e.preventDefault();
    var raiz = $('vMus').className === 'v on' ? $('vMus') : document.querySelector('.v.on'), l = raiz.querySelectorAll('button,a,input:not([type=file])'), r = a && raiz.contains(a) ? a.getBoundingClientRect() : null, m = 1e9, b = null, i, q, dx, dy, s;
    for (i = 0; i < l.length; i++) { if (l[i] === a) continue; q = l[i].getBoundingClientRect(); if (!q.width) continue; if (!r) { b = l[i]; break; } dx = q.left + q.width / 2 - r.left - r.width / 2; dy = q.top + q.height / 2 - r.top - r.height / 2; s = d[0] ? dx * d[0] : dy * d[1]; if (s < 6) continue; if (d[0] && Math.abs(dy) > (q.height + r.height) / 2) continue; s += Math.abs(d[0] ? dy : dx) * (d[0] ? 2 : .5); if (s < m) { m = s; b = l[i]; } }
    if (b) { b.focus(); if (b.scrollIntoView && raiz.id === 'vMus') b.scrollIntoView({ block: 'nearest' }); }
  });
  addEventListener('click', S.desperta); S.aoLigar = function () { if (E.fase === 'ligar' && guia.on) guia(); };
  S.aoAcabar = function () { if (K) proxMus(true); }; S.aoFalar = function (t) { fala.t = t; fala.em = agora();  }; S.preparar($('mus')); S.aoBloquear = function (v) { aviso(v ? 'Carreguem em OK no comando da TV para ligar o som' : ''); }; S.aoErro = function () { if (E.fase === 'ligar') return; if (!E.minha && daCasa && S.eToca(daCasa.k)) { S.tocar(E.mus); return; } if (E.lista.length > 1 && (E.falhas = (E.falhas || 0) + 1) < 5) { aviso('Esta música não abriu. Passa à seguinte.', 3); proxMus(!!K); return; } aviso('Esta música não abriu. Fica a batida FF.', 4); E.mus = { k: 'ffbatida', t: 'Batida FF (rápida)', bpm: 132 }; if (K) S.tocar(E.mus); };
  function acordada() { try { if (navigator.wakeLock && document.visibilityState === 'visible') navigator.wakeLock.request('screen').catch(function () { }); } catch (e) { } } acordada(); document.addEventListener('visibilitychange', acordada);
  if (/^localhost$|^127\./.test(location.hostname)) window.__ff = { E: E, cmd: cmd, poses: aoPoses, cara: aoCara, get perfil() { return perfil; }, get reg() { return reg; }, entra: function () { fase('sala'); pintaSala(); }, get jogs() { return jogs; }, get K() { return K; }, get jogo() { return jogo; }, insc: insc, get fatos() { return fatos; }, gente: gente };
  ligar(); quadro(); S.tocar(Musicas.abertura);
})();
