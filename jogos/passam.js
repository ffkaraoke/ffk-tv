/* FF JOGOS · quem passa no cenário enquanto o FF conta a história: pessoas, animais e gente do tempo antigo.
   Tudo desenhado de lado, virado para a direita, com os pés em y = 0 e altura 1 por pessoa. */
(function (G) {
  'use strict';
  var PI2 = Math.PI * 2, P1 = '#6b4226', P2 = '#4a2c18';
  function cor(c, x) { c.fillStyle = x; } function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, PI2); c.fill(); } function elip(c, x, y, a, b, r) { c.beginPath(); c.ellipse(x, y, a, b, r || 0, 0, PI2); c.fill(); }
  function lin(c, p, w, k) { c.strokeStyle = k; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); }
  function pol(c, p) { c.beginPath(); c.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); }
  /* perna com joelho: devolve o pé */
  function perna(c, x, y, l, f, amp, w, k, sap) { var a = Math.sin(f) * amp, b = Math.max(0, Math.cos(f)) * amp * 1.7, jx = x + Math.sin(a) * l * .5, jy = y + Math.cos(a) * l * .5, px = jx + Math.sin(a - b) * l * .5, py = jy + Math.cos(a - b) * l * .5; lin(c, [x, y, jx, jy, px, py], w, k); if (sap) lin(c, [px - .01, py, px + .055, py], w * .75, sap); return [px, py]; }
  function braco(c, x, y, a, b, l, w, k, pele) { var ex = x + Math.sin(a) * l * .5, ey = y + Math.cos(a) * l * .5, mx = ex + Math.sin(a + b) * l * .5, my = ey + Math.cos(a + b) * l * .5; lin(c, [x, y, ex, ey], w, k); lin(c, [ex, ey, mx, my], w * .85, pele); cor(c, pele); circ(c, mx, my, w * .55); return [mx, my]; }

  /* ---------- pessoas ---------- */
  function pessoa(c, o, f) {
    var pele = o.pele || P1, am = o.amp || .5, s = Math.sin(f), bob = -Math.abs(Math.sin(f)) * .012, m, i; c.save(); c.translate(0, bob);
    if (o.atras) o.atras(c, f);
    m = braco(c, -.005, -.77, o.b2 != null ? o.b2 : -s * am * .9, o.c2 != null ? o.c2 : .35, .36, .055, o.manga || o.cam || pele, pele); if (o.mao2) o.mao2(c, m, f);
    perna(c, -.005, -.47, .46, f + Math.PI, am, .075, o.saia ? pele : (o.cal2 || o.cal || '#2b3550'), o.sap || '#2a1a12'); perna(c, .005, -.47, .46, f, am, .08, o.saia ? pele : (o.cal || '#34406a'), o.sap || '#2a1a12');
    if (o.saia) { cor(c, o.saia); pol(c, [-.085, -.52, .085, -.52, .1 + Math.max(0, s) * .07 * (o.larga || 1), -o.bai || -.13, -.1 - Math.max(0, -s) * .07 * (o.larga || 1), -o.bai || -.13]); if (o.pad) { for (i = 0; i < 9; i++) { cor(c, o.pad[i % o.pad.length]); circ(c, -.065 + (i % 3) * .06, -.45 + Math.floor(i / 3) * .11, .016); } } }
    cor(c, o.cam || pele); c.beginPath(); c.moveTo(-.075, -.8); c.quadraticCurveTo(0, -.86, .078, -.8); c.lineTo(.085, -.5); c.lineTo(-.085, -.5); c.closePath(); c.fill(); if (o.tronco) o.tronco(c);
    cor(c, pele); c.fillRect(-.022, -.87, .05, .07); circ(c, .012, -.925, .068); elip(c, .078, -.918, .014, .012); circ(c, -.02, -.92, .017); cor(c, '#fff'); circ(c, .046, -.937, .012); cor(c, '#1a0e08'); circ(c, .05, -.937, .007);
    cor(c, o.cab || '#17100c'); c.beginPath(); c.arc(.006, -.938, .071, Math.PI * .86, Math.PI * 1.93); c.quadraticCurveTo(0, -.975, -.05, -.9); c.fill(); if (o.cabeca) o.cabeca(c, f);
    m = braco(c, .005, -.77, o.b1 != null ? o.b1 : s * am * .9, o.c1 != null ? o.c1 : .35, .36, .058, o.manga || o.cam || pele, pele); if (o.mao1) o.mao1(c, m, f); c.restore();
  }
  function lenco(k) { return function (c) { cor(c, k); c.beginPath(); c.arc(.004, -.945, .078, Math.PI * .9, Math.PI * 1.98); c.closePath(); c.fill(); circ(c, -.07, -.97, .03); }; }
  function bacia(k, fr) { return function (c) { lenco(k)(c); fr.forEach(function (q, i) { cor(c, q); circ(c, -.1 + i * .05, -1.105 - (i % 2) * .02, .038); }); cor(c, '#d8dde2'); c.beginPath(); c.moveTo(-.17, -1.1); c.lineTo(.18, -1.1); c.lineTo(.12, -1.015); c.lineTo(-.11, -1.015); c.closePath(); c.fill(); cor(c, '#1d8bd0'); c.fillRect(-.17, -1.105, .35, .016); }; }
  function bebe(c) { cor(c, P2); circ(c, -.12, -.77, .043); cor(c, '#FFD400'); elip(c, -.105, -.665, .06, .085, .15); }
  function lanca(c, m) { lin(c, [m[0], .02, m[0] + .015, -1.2], .018, '#7a5230'); cor(c, '#c9ced3'); pol(c, [m[0] + .015, -1.33, m[0] + .05, -1.22, m[0] - .02, -1.22]); }
  function escudo(c, m) { cor(c, '#8d5a2b'); elip(c, m[0] + .03, m[1] + .02, .085, .19); cor(c, '#f0e2c4'); elip(c, m[0] + .03, m[1] + .02, .05, .13); lin(c, [m[0] + .03, m[1] - .15, m[0] + .03, m[1] + .19], .012, '#5a3617'); }
  function contas(c) { for (var i = 0; i < 5; i++) { cor(c, i % 2 ? '#FFD400' : '#d3202f'); circ(c, -.045 + i * .024, -.805 + Math.sin(i / 4 * Math.PI) * .025, .012); } }
  var antigo = { saia: '#b5762f', bai: .3, larga: .8, sap: P2 };
  function j(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b) o[k] = b[k]; return o; }
  function mascara(c) { cor(c, '#17171d'); c.fillRect(-.03, -.955, .115, .035); cor(c, '#fff'); circ(c, .05, -.937, .011); cor(c, '#000'); circ(c, .054, -.937, .006); cor(c, '#2a2f3a'); c.beginPath(); c.arc(.004, -.955, .079, Math.PI * .95, Math.PI * 1.98); c.closePath(); c.fill(); }
  function riscas(c) { cor(c, '#f2f2f2'); for (var i = 0; i < 4; i++) c.fillRect(-.083, -.775 + i * .07, .166, .028); }
  var PES = {
    bandido: { cam: '#26262e', manga: '#26262e', cal: '#4a4f5c', cabeca: mascara, tronco: riscas, amp: .4, b1: 1.2, c1: .4 }, bandido2: { cam: '#7a1f28', manga: '#7a1f28', cal: '#2f3440', pele: P2, cabeca: mascara, tronco: riscas, amp: .4, b1: 1.3, c1: .3 },
    zungueira: { cam: '#ff4f93', saia: '#1f8a4c', pad: ['#FFD400', '#d3202f', '#fff'], cabeca: bacia('#FFD400', ['#ff9f1c', '#e63946', '#FFD400', '#ff9f1c', '#7cb342']), tronco: bebe, b1: .3, amp: .36 },
    zungueira2: { cam: '#3db8ff', saia: '#7a2f8f', pad: ['#fff', '#FFD400'], cabeca: bacia('#d3202f', ['#7cb342', '#FFD400', '#7cb342', '#e63946', '#FFD400']), b1: 2.5, c1: .4, amp: .36, pele: P2 },
    homem: { cam: '#ffffff', cal: '#2f3e63' }, mulher: { cam: '#ffb703', saia: '#d3202f', pad: ['#fff'], bai: .24, cabeca: lenco('#ffb703') },
    crianca: { cam: '#59d468', cal: '#1d4ed8', amp: .75, b1: 2.4 }, corredor: { cam: '#ff4f93', cal: '#17171d', amp: .95, c1: 1.7, c2: 1.7, sap: '#fff', manga: P1 },
    turista: { cam: '#c1121f', manga: '#c1121f', cal: '#555b66', cabeca: function (c) { cor(c, '#FFD400'); c.beginPath(); c.arc(.004, -.955, .078, Math.PI, 0); c.fill(); circ(c, .004, -1.045, .025); }, tronco: function (c) { cor(c, '#1f8a4c'); c.fillRect(-.16, -.8, .085, .25); cor(c, '#17171d'); c.fillRect(.07, -.7, .05, .04); circ(c, .125, -.68, .02); } },
    turista2: { cam: '#1d4ed8', cal: '#6b4f3a', pele: P2, cabeca: lenco('#ffffff'), b1: 1.9, c1: .8, mao1: function (c, m) { cor(c, '#17171d'); c.fillRect(m[0] - .02, m[1] - .07, .035, .075); } },
    pastor: j(antigo, { saia: '#c1121f', tronco: function (c) { cor(c, '#c1121f'); pol(c, [-.08, -.82, .03, -.83, .085, -.55, -.085, -.5]); }, b1: .9, c1: .2, mao1: function (c, m) { lin(c, [m[0] + .02, .02, m[0] - .01, -1.02], .017, '#7a5230'); } }),
    pescador: { cam: '#f4f1de', cal: '#8d99ae', cabeca: function (c) { cor(c, '#e9c46a'); elip(c, .01, -.97, .13, .022); c.beginPath(); c.arc(.005, -.975, .065, Math.PI, 0); c.fill(); }, b1: 2.2, c1: .5, mao1: function (c, m) { lin(c, [m[0] - .5, m[1] + .1, m[0] + .55, m[1] - .12], .018, '#7a5230'); c.strokeStyle = '#7fb7a4'; c.lineWidth = .008; for (var i = 0; i < 6; i++) { c.beginPath(); c.moveTo(m[0] - .46 + i * .05, m[1] + .1); c.lineTo(m[0] - .4 + i * .02, m[1] + .32); c.stroke(); } } },
    noivo: { cam: '#17171d', manga: '#17171d', cal: '#17171d', sap: '#000', tronco: function (c) { cor(c, '#fff'); pol(c, [.03, -.82, .078, -.8, .06, -.66]); }, b1: .9, c1: .6, amp: .35 },
    noiva: { cam: '#fff', saia: '#fff', bai: .02, larga: 2.4, pele: P2, amp: .3, atras: function (c, f) { cor(c, 'rgba(255,255,255,.75)'); pol(c, [-.01, -.98, -.07, -.9, -.3 + Math.sin(f) * .02, -.05, -.05, -.1]); }, mao1: function (c, m) { ['#ff4f93', '#fff', '#FFD400', '#ff4f93'].forEach(function (q, i) { cor(c, q); circ(c, m[0] + (i % 2) * .03, m[1] - .02 - Math.floor(i / 2) * .03, .024); }); }, b1: .8, c1: .7 },
    guerreiro: j(antigo, { tronco: contas, b1: 1, c1: .5, b2: .6, mao1: lanca, mao2: escudo, cabeca: function (c) { cor(c, '#d3202f'); c.fillRect(-.065, -.985, .14, .022); cor(c, '#f0e2c4'); pol(c, [-.03, -.98, -.075, -1.13, 0, -1]); } }),
    guerreira: j(antigo, { saia: '#d3202f', pele: P2, tronco: function (c) { cor(c, '#d3202f'); c.fillRect(-.078, -.78, .158, .11); contas(c); }, b1: 1, c1: .5, mao1: lanca, cabeca: function (c) { cor(c, '#FFD400'); c.fillRect(-.065, -.985, .14, .02); } }),
    tambor: j(antigo, { saia: '#1f8a4c', tronco: contas, b1: 1.1, c1: .5, mao1: function (c, m, f) { cor(c, '#7a4a22'); pol(c, [.08, -.66, .27, -.66, .24, -.36, .11, -.36]); cor(c, '#f0e2c4'); elip(c, .175, -.66, .098, .03); lin(c, [.09, -.6, .13, -.42, .17, -.6, .21, -.42, .25, -.6], .01, '#f0e2c4'); cor(c, P1); circ(c, .15 + Math.sin(f * 2) * .03, -.7 - Math.abs(Math.sin(f * 2)) * .05, .03); } }),
    rainha: { cam: '#c1121f', manga: '#c1121f', saia: '#1f7a45', bai: .02, larga: 1.6, pad: ['#FFD400'], pele: P2, amp: .28, tronco: function (c) { cor(c, '#FFD400'); pol(c, [-.08, -.8, .03, -.83, .085, -.52, .04, -.5]); contas(c); }, cabeca: function (c) { cor(c, '#c1121f'); c.fillRect(-.065, -1.02, .145, .05); cor(c, '#FFD400'); pol(c, [-.07, -1.01, -.075, -1.12, -.035, -1.06, .005, -1.14, .045, -1.06, .09, -1.12, .08, -1.01]); cor(c, '#3db8ff'); circ(c, .005, -1.045, .014); }, b1: .7, c1: .9, atras: function (c) { cor(c, 'rgba(193,18,31,.85)'); pol(c, [-.07, -.82, -.05, -.5, -.36, -.01, -.12, -.03]); } },
    sombrinha: j(antigo, { tronco: contas, b1: 2.3, c1: .4, mao1: function (c, m) { lin(c, [m[0], m[1] + .25, m[0] + .1, -1.5], .02, '#7a5230'); for (var i = 0; i < 6; i++) { cor(c, i % 2 ? '#FFD400' : '#c1121f'); pol(c, [m[0] + .1, -1.56, m[0] - .24 + i * .113, -1.36, m[0] - .24 + (i + 1) * .113, -1.36]); } } }),
    carregador: j(antigo, { saia: '#8a5a2b', b1: 2.6, c1: .3, cabeca: function (c) { cor(c, '#a9743c'); c.beginPath(); c.ellipse(0, -1.09, .15, .1, 0, 0, PI2); c.fill(); lin(c, [-.13, -1.1, .13, -1.1], .012, '#6f4a22'); lin(c, [-.1, -1.05, .1, -1.05], .012, '#6f4a22'); } })
  };
  function ciclista(c, f) {
    [-.3, .32].forEach(function (x) { c.save(); c.translate(x, -.2); c.strokeStyle = '#17171d'; c.lineWidth = .03; c.beginPath(); c.arc(0, 0, .185, 0, PI2); c.stroke(); c.rotate(f); c.strokeStyle = '#aab'; c.lineWidth = .008; for (var i = 0; i < 6; i++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(i * 1.047) * .17, Math.sin(i * 1.047) * .17); c.stroke(); } c.restore(); });
    lin(c, [-.3, -.2, -.12, -.52, .22, -.52, .02, -.2, -.3, -.2], .025, '#d3202f'); lin(c, [.02, -.2, -.13, -.58], .025, '#d3202f'); lin(c, [.32, -.2, .2, -.62, .27, -.64], .025, '#d3202f'); cor(c, '#17171d'); c.fillRect(-.2, -.61, .14, .03);
    [Math.PI, 0].forEach(function (d) { var px = .02 + Math.cos(f * .8 + d) * .08, py = -.2 + Math.sin(f * .8 + d) * .08, jx = (px - .12) / 2 + .13, jy = (py - .62) / 2 - .02; lin(c, [-.12, -.62, jx, jy, px, py], .07, d ? '#1b2440' : '#2f3e63'); lin(c, [px - .02, py + .01, px + .05, py + .01], .045, '#fff'); });
    lin(c, [-.11, -.66, .02, -.95], .14, '#3db8ff'); lin(c, [.02, -.95, .13, -.8, .25, -.66], .05, P1); cor(c, P1); circ(c, .08, -1.08, .068); cor(c, '#FFD400'); c.beginPath(); c.arc(.075, -1.095, .078, Math.PI * .95, 0); c.fill();
  }

  /* ---------- animais (altura do ombro perto de .55) ---------- */
  function quatro(c, o, f) {
    var i, k = o.k, b = o.b2 || k, pt = [[-.36, 0], [.3, Math.PI * .5], [-.31, Math.PI], [.35, Math.PI * 1.5]]; c.save(); c.translate(0, Math.sin(f * 2) * .006);
    pt.forEach(function (p, n) { perna(c, p[0], -.42, .42, f + p[1], .36, n < 2 ? .05 : .056, n < 2 ? b : (o.pern || k), o.casco || '#1c1512'); });
    lin(c, [-.44, -.6, -.52, -.5 + Math.sin(f) * .02, -.5, -.3], .025, o.cauda || k); cor(c, o.cauda || k); circ(c, -.5, -.29, .03);
    c.save(); c.beginPath(); c.moveTo(-.44, -.6); c.quadraticCurveTo(-.4, -.72, -.1, -.68); c.quadraticCurveTo(.2, -.66, .32, -.7); c.lineTo(.5, -.98); c.lineTo(.62, -.9); c.quadraticCurveTo(.5, -.62, .42, -.5); c.quadraticCurveTo(.2, -.32, -.1, -.36); c.quadraticCurveTo(-.4, -.34, -.45, -.46); c.closePath(); cor(c, k); c.fill(); c.clip();
    if (o.bar) { cor(c, o.bar); elip(c, 0, -.32, .5, .1); } if (o.faixa) { c.strokeStyle = o.faixa; c.lineWidth = .06; c.beginPath(); c.moveTo(-.4, -.42); c.quadraticCurveTo(0, -.46, .4, -.52); c.stroke(); }
    if (o.risca) for (i = 0; i < 17; i++) { c.strokeStyle = o.risca; c.lineWidth = .026; c.beginPath(); var x = -.46 + i * .054; c.moveTo(x, -1.05); if (i < 13) c.quadraticCurveTo(x + .035, -.6, x - .01, -.3); else c.lineTo(x - .16 + (i - 13) * .1, -.4); c.stroke(); }
    if (o.malha) { cor(c, o.malha); elip(c, -.2, -.6, .15, .1, .3); elip(c, .12, -.48, .12, .08); } c.restore();
    if (o.crina) lin(c, [.3, -.72, .48, -1], .05, o.crina);
    cor(c, k); c.save(); c.translate(.56, -.96); c.rotate(.55 + Math.sin(f) * .03); elip(c, .07, 0, .15, .072); cor(c, o.foc || '#1c1512'); elip(c, .185, .005, .045, .05); if (o.cara) { cor(c, o.cara); elip(c, .06, -.01, .09, .022); } if (o.risca) { c.strokeStyle = o.risca; c.lineWidth = .014; for (i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-.03 + i * .035, -.065); c.lineTo(-.01 + i * .035, .05); c.stroke(); } } cor(c, '#100a08'); circ(c, .02, -.02, .015); c.restore();
    cor(c, k); elip(c, .49, -1.05, .025, .06, -.5);
    if (o.chifre === 'palanca') [['#1d1512', 0], ['#46372e', .035]].forEach(function (z) { c.strokeStyle = z[0]; c.lineWidth = .034; c.lineCap = 'round'; c.beginPath(); c.moveTo(.53 + z[1], -1.03); c.bezierCurveTo(.5 + z[1], -1.42, .3 + z[1], -1.62, -.02 + z[1], -1.58); c.stroke(); }); if (o.chifre === 'longo') { lin(c, [.53, -1.03, .3, -1.6], .02, '#241b16'); lin(c, [.56, -1.03, .36, -1.62], .02, '#3a2d25'); } if (o.chifre === 'lira') { c.strokeStyle = '#241b16'; c.lineWidth = .025; c.beginPath(); c.moveTo(.54, -1.03); c.quadraticCurveTo(.42, -1.2, .55, -1.28); c.stroke(); } if (o.chifre === 'boi') { c.strokeStyle = '#e8dcc3'; c.lineWidth = .035; c.beginPath(); c.moveTo(.52, -1.02); c.quadraticCurveTo(.4, -1.2, .56, -1.33); c.moveTo(.58, -1.02); c.quadraticCurveTo(.74, -1.14, .72, -1.33); c.stroke(); } c.restore();
  }
  var ANI = {
    zebra: { k: '#f4f1ea', b2: '#cfcac0', risca: '#1b1a1c', crina: '#1b1a1c', cauda: '#1b1a1c' }, orix: { k: '#b8a690', b2: '#7a6a58', bar: '#f2ede4', faixa: '#231c18', pern: '#efe8dc', chifre: 'longo', cara: '#231c18', cauda: '#231c18' },
    palanca: { k: '#2b1d18', b2: '#1c120e', bar: '#f2ede4', pern: '#2b1d18', chifre: 'palanca', cara: '#f2ede4', crina: '#120b08', cauda: '#120b08' },
    bebe: { k: '#7d4a2b', b2: '#5e3520', bar: '#f2ede4', pern: '#6d4026', cara: '#f2ede4', crina: '#3a1f12', cauda: '#3a1f12' },
    cabra: { k: '#c98a4b', b2: '#a86f38', bar: '#fff', faixa: '#5a3115', pern: '#f0e0c8', chifre: 'lira', cara: '#fff', cauda: '#fff' }, boi: { k: '#8a4a26', b2: '#6a3618', malha: '#f0e6d4', chifre: 'boi' }
  };
  function avestruz(c, f) { var s = Math.sin(f), n = Math.sin(f * 2) * .02; perna(c, 0, -.62, .62, f + Math.PI, .5, .04, '#b98d78', '#8d6552'); perna(c, .02, -.62, .62, f, .5, .045, '#d6a690', '#a87a64'); cor(c, '#f4f1ea'); circ(c, -.33, -.83, .1); circ(c, -.27, -.75, .08); cor(c, '#17171d'); elip(c, -.02, -.8, .3, .2, -.12); cor(c, '#2c2c33'); elip(c, -.06, -.83, .2, .12, .1); c.strokeStyle = '#d6a690'; c.lineWidth = .05; c.lineCap = 'round'; c.beginPath(); c.moveTo(.22, -.88); c.quadraticCurveTo(.42 + n, -1.05, .32 + n, -1.4); c.stroke(); cor(c, '#d6a690'); elip(c, .355 + n, -1.43, .065, .045, .1); cor(c, '#e0b45a'); pol(c, [.4 + n, -1.45, .5 + n, -1.415, .4 + n, -1.405]); cor(c, '#100a08'); circ(c, .365 + n, -1.445, .014); }
  function aves(c, f, k) { for (var i = 0; i < 7; i++) { var a = Math.sin(f * 1.4 + i * .8) * .12, x = -Math.abs(i - 3) * .32, y = (i - 3) * .17; lin(c, [x - .16, y - a, x - .06, y - .03, x, y, x + .06, y - .03, x + .16, y - a], .035, k || '#2b2b33'); } }

  /* desenha uma figura: tipo, x e y dos pés, h = altura de uma pessoa, d = sentido, f = fase do passo */
  function figura(c, tipo, x, y, h, d, f) {
    if (tipo === 'aves' || tipo === 'gaivotas') { c.save(); c.translate(x, y); c.scale(h * d, h); aves(c, f, tipo === 'gaivotas' ? '#ffffff' : null); c.restore(); return; }
    var k = { crianca: .66, zebra: .86, orix: .66, cabra: .54, boi: .84, avestruz: .66, guerreiro: .93, guerreira: .9, sombrinha: .84, rainha: 1.02, zungueira: .93, zungueira2: .93 }[tipo] || 1; c.fillStyle = 'rgba(0,0,0,.22)'; elip(c, x, y, h * k * (ANI[tipo] ? .5 : .22), h * .025);
    if (tipo === 'candongueiro') { G.Lugares.carro(c, x, y, h * .98, f / 6, true, d); return; }
    c.save(); c.translate(x, y); c.scale(h * k * d, h * k); if (ANI[tipo]) quatro(c, ANI[tipo], f); else if (tipo === 'avestruz') avestruz(c, f); else if (tipo === 'ciclista') ciclista(c, f); else pessoa(c, PES[tipo], f); c.restore();
  }
  /* para cada lugar e facto: [tipo, sentido, atraso (s), fila (0 longe a 1 perto)] */
  var Q = {
    leba: [[['candongueiro', 1, 0, .1]], [['aves', 1, .3, 0], ['zungueira', -1, 1.6, .7]], [['ciclista', 1, .4, .8]], [['pastor', 1, .2, .4], ['cabra', 1, .9, .4], ['cabra', 1, 1.6, .5], ['cabra', 1, 2.3, .3]], [['turista2', -1, .3, .7], ['turista', -1, 1.2, .8]], [['candongueiro', -1, .4, .1], ['homem', 1, 1.5, .9]], [['mulher', 1, .2, .6], ['crianca', 1, .8, .7]]],
    kalandula: [[['aves', 1, .2, 0], ['homem', 1, 1.2, .7]], [['zungueira2', -1, .4, .6]], [['turista', 1, .3, .7], ['turista2', 1, 1.1, .8]], [['pescador', -1, .3, .6]], [['carregador', 1, .2, .6], ['carregador', 1, 1.2, .5], ['guerreira', 1, 2.2, .6]], [['mulher', -1, .3, .7], ['crianca', -1, .9, .8]], [['aves', -1, .1, 0], ['boi', 1, .8, .4]], [['crianca', 1, .3, .8], ['crianca', 1, 1, .6]]],
    pungo: [[['aves', 1, .2, 0], ['boi', -1, 1, .3]], [['crianca', 1, .3, .8], ['mulher', 1, 1, .7]], [['zungueira', 1, .3, .6], ['candongueiro', -1, 1.2, .1]], [['guerreiro', 1, 0, .6], ['guerreiro', 1, .9, .5], ['guerreiro', 1, 1.8, .6], ['guerreira', 1, 2.7, .5]], [['tambor', -1, 0, .5], ['carregador', -1, 1, .6]], [['guerreiro', 1, 0, .5], ['rainha', 1, 1.2, .7], ['sombrinha', 1, 1.75, .6], ['tambor', 1, 2.9, .5], ['guerreira', 1, 3.8, .6]], [['pastor', -1, .3, .6], ['boi', -1, 1.2, .5], ['boi', -1, 2.4, .4]]],
    tundavala: [[['candongueiro', 1, .2, .1]], [['aves', -1, .2, 0], ['pastor', 1, 1, .6]], [['turista', 1, .3, .7]], [['turista2', -1, .3, .7], ['turista', -1, 1.3, .8]], [['cabra', 1, .3, .4], ['cabra', 1, 1.1, .5]], [['aves', 1, .1, 0]], [['pastor', -1, .3, .6], ['boi', -1, 1.3, .5], ['boi', -1, 2.5, .4]], [['zungueira2', 1, .3, .7]], [['mulher', -1, .3, .8], ['crianca', -1, 1, .7]]],
    namibe: [[['pastor', 1, .2, .6], ['boi', 1, 1.1, .5], ['boi', 1, 2.3, .4]], [['gaivotas', -1, .2, 0], ['orix', 1, 1, .5]], [['avestruz', -1, .4, .6]], [['cabra', 1, .3, .5], ['cabra', 1, 1.1, .6], ['cabra', 1, 1.9, .4]], [['aves', 1, .2, 0], ['zungueira2', -1, 1, .7]], [['orix', -1, .3, .5], ['orix', -1, 1.6, .6]], [['zebra', 1, 0, .5], ['zebra', 1, 1.2, .7], ['avestruz', 1, 2.5, .5], ['cabra', 1, 3.6, .6], ['orix', 1, 4.8, .5]]],
    baia: [[['gaivotas', 1, .2, 0], ['zungueira', -1, 1, .6]], [['candongueiro', 1, .2, .1], ['corredor', 1, 1.5, .8]], [['mulher', -1, .3, .7], ['homem', -1, 1.1, .6]], [['ciclista', 1, .2, .7], ['corredor', 1, 1.2, .8], ['ciclista', 1, 2, .5]], [['pescador', -1, .3, .6], ['crianca', 1, 1, .8]], [['guerreiro', 1, .1, .5], ['carregador', 1, 1.2, .6], ['carregador', 1, 2.1, .5]], [['noivo', -1, .2, .7], ['noiva', -1, .75, .75], ['crianca', -1, 2, .6], ['mulher', -1, 2.8, .7]]]
  };
  var ANTIGO = { pungo: { 3: 1, 4: 1, 5: 1 }, kalandula: { 4: 1 }, baia: { 5: 1 } }, VEL = { corredor: .5, ciclista: .46, candongueiro: .5, crianca: .32, zebra: .27, avestruz: .32, orix: .25, cabra: .25, boi: .22, aves: .2, gaivotas: .22, rainha: .23, sombrinha: .23, tambor: .23, noivo: .23, noiva: .23 };
  function lote(lugar, n, t) { return ((Q[lugar] || [])[n] || []).map(function (q) { return { p: q[0], d: q[1], t0: t + q[2], y: q[3] }; }); }
  /* pinta os que ainda estão no ecrã; devolve a lista sem os que já saíram */
  function pinta(c, W, H, l, t) {
    var v = l.filter(function (p) { return (t - p.t0) * (VEL[p.p] || .26) < 1.75; }); v.slice().sort(function (a, b) { return a.y - b.y; }).forEach(function (p) { if (t < p.t0) return; var q = (t - p.t0) * (VEL[p.p] || .26) - .32, x = W * (p.d > 0 ? q : 1 - q), ceu = p.p === 'aves' || p.p === 'gaivotas', h = H * (ceu ? .13 : .655 + p.y * .02), r = { corredor: 2.1, crianca: 1.5, ciclista: 1.3 }[p.p] || 1; figura(c, p.p, x, ceu ? H * (.42 + Math.sin(t * .7) * .03) : H * (.852 + p.y * .03), h, p.d, (t - p.t0) * 5.2 * r); }); return v;
  }
  G.Passam = { lote: lote, pinta: pinta, figura: figura, antigo: function (l, n) { return !!(ANTIGO[l] && ANTIGO[l][n]); }, tipos: Object.keys(PES).concat(Object.keys(ANI), ['avestruz', 'ciclista', 'aves', 'gaivotas', 'candongueiro']) };
})(this);
