/* Botão «Actualizar»: vê se há versão nova do site (versao.txt) ou do programa instalado (programas.json) e abre-a.
   Põe-se com <button data-act> na página, ou FFActualiza.botao(classe) nas páginas que se desenham sozinhas. */
(function (G) {
  'use strict';
  var V = +(/[?&]v=(\d+)/.exec(document.currentScript && document.currentScript.src || '') || [0, 0])[1], bs = [], nova = 0, prog = '', ocup = false, t = 0;
  function le(f) { return fetch(f + '?' + Date.now(), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.text(); }); }
  function menor(a, b) { a = String(a).split('.'); b = String(b).split('.'); for (var i = 0; i < 3; i++) if ((+a[i] || 0) !== (+b[i] || 0)) return (+a[i] || 0) < (+b[i] || 0); return false; }
  /* página de instalação, se o programa instalado neste aparelho for mais antigo do que o publicado */
  function velho(p) { var m = /FFJogosPC\/([\d.]+)/.exec(navigator.userAgent), A = G.AppFF, k; if (m) return menor(m[1], p.pc) ? 'instalar-pc.html' : ''; if (!A) return ''; k = /\/fight-/.test(location.pathname) ? 'fight' : 'directo'; return (A.versao ? +A.versao() : A.guardaAbre ? 2 : 1) < p[k] ? k + '-app.html' : ''; }
  function procura() { return Promise.all([le('versao.txt'), le('programas.json').then(JSON.parse).then(velho).catch(function () { return ''; })]).then(function (r) { var n = +r[0].trim(); nova = n > V ? n : 0; prog = r[1]; pinta(); }); }
  function pinta() { bs = bs.filter(function (b) { return !b.ffv || document.documentElement.contains(b); }); bs.forEach(function (b) { if (document.documentElement.contains(b)) b.ffv = 1; if (ocup) return; var ha = nova || prog; b.textContent = nova ? 'Há novidades: actualizar' : prog ? 'Instalar o programa novo' : 'Actualizar'; b.style.background = ha ? '#FFD400' : ''; b.style.color = ha ? '#12060c' : ''; }); }
  function diz(x, s) { ocup = true; bs.forEach(function (b) { b.textContent = x; }); clearTimeout(t); if (s) t = setTimeout(function () { ocup = false; pinta(); }, s * 1000); }
  function carrega() {
    if (ocup) return; diz('A procurar…'); procura().then(function () {
      if (nova) { diz('A actualizar…', 15); var q = location.search.replace(/[?&]nv=\d+/, ''); location.replace(location.pathname + (q ? q.replace(/^&/, '?') + '&' : '?') + 'nv=' + nova + location.hash); }
      else if (prog) location.href = prog; else diz('Já tens a versão mais recente', 3.5);
    }, function () { diz('Sem Internet. Tenta outra vez.', 3.5); });
  }
  function junta(b) { b.type = 'button'; b.addEventListener('click', function (e) { e.stopPropagation(); carrega(); }); bs.push(b); pinta(); return b; }
  G.FFActualiza = { botao: function (c) { var b = document.createElement('button'); if (c) b.className = c; return junta(b); } };
  [].forEach.call(document.querySelectorAll('[data-act]'), junta);
  function vigia() { if (document.visibilityState !== 'hidden' && !ocup) procura().catch(function () { }); } setTimeout(vigia, 1500); setInterval(vigia, 180000); document.addEventListener('visibilitychange', vigia);
})(window);
