/* TV DIRECTO · gravar: junta a imagem, o som, o logótipo e as legendas num vídeo e guarda-o no aparelho. Nada sai do aparelho sozinho. */
(function (G) {
  'use strict';
  var TIPOS = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1.42E01F,opus', 'video/webm;codecs=h264,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'], MAXSEG = 1800;
  function tipos() { return G.MediaRecorder && HTMLCanvasElement.prototype.captureStream ? TIPOS.filter(function (t) { try { return MediaRecorder.isTypeSupported(t); } catch (e) { return false; } }) : []; }
  function relogio(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function nomeFich(t) { var d = new Date(), z = function (n) { return ('0' + n).slice(-2); }; return 'TV-Directo-' + d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + '-' + z(d.getHours()) + 'h' + z(d.getMinutes()) + (/mp4/.test(t) ? '.mp4' : '.webm'); }

  /* canvas de tamanho fixo + faixa de som → {para(), seg}. aoFim({blob, nome, seg}) ou aoFim(null) se não houver nada */
  function grava(cv, som, aoFim) {
    var l = tipos(), s = cv.captureStream(30), o = { seg: 0 }, ini = 0, r = null, pd = [], fim = false, iv; if (som) s.addTrack(som);
    function acaba() { if (fim) return; fim = true; clearInterval(iv); s.getTracks().forEach(function (t) { t.stop(); }); var b = new Blob(pd, { type: (r && r.mimeType || l[0] || 'video/webm').split(';')[0] }); pd = []; aoFim(b.size > 1000 ? { blob: b, nome: nomeFich(b.type), seg: o.seg } : null); }
    function tenta() { // se o aparelho disser que sabe um formato e afinal falhar logo, passa ao seguinte
      var t = l.shift(), eu; if (!t) { acaba(); return; } try { eu = r = new MediaRecorder(s, { mimeType: t, videoBitsPerSecond: 3000000, audioBitsPerSecond: 128000 }); } catch (e) { tenta(); return; } ini = Date.now();
      eu.ondataavailable = function (e) { if (r === eu && e.data && e.data.size) pd.push(e.data); }; eu.onstop = function () { if (r === eu) acaba(); };
      eu.onerror = function () { if (r !== eu) return; if (!pd.length && l.length) { r = null; tenta(); } else if (eu.state !== 'inactive') eu.stop(); else acaba(); };
      try { eu.start(1000); } catch (e) { r = null; tenta(); }
    }
    o.para = function () { clearInterval(iv); o.seg = (Date.now() - ini) / 1000; if (r && r.state !== 'inactive') r.stop(); else acaba(); }; iv = setInterval(function () { o.seg = (Date.now() - ini) / 1000; if (o.seg > MAXSEG) o.para(); }, 250); tenta(); return o;
  }

  /* ---------- desenho, com as mesmas medidas da TV (u = 1% do lado menor) ---------- */
  function letra(c, p, n, it) { c.font = (it ? 'italic ' : '') + n + ' ' + p.toFixed(1) + 'px "Segoe UI",system-ui,Roboto,Arial,sans-serif'; }
  function cabe(c, t, p, n, w) { letra(c, p, n); var m = c.measureText(t).width; if (m > w) letra(c, p * w / m, n); }
  function logo(c, x, y, p) { c.save(); c.textBaseline = 'middle'; c.textAlign = 'left'; letra(c, p, 900, true); var a = c.measureText('TV').width; c.fillStyle = '#e3122d'; c.fillRect(x, y, a + p * .6, p * 1.24); c.fillStyle = '#fff'; c.fillText('TV', x + p * .28, y + p * .66); c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = p * .15; c.fillText('DIRECTO', x + a + p * .78, y + p * .66); c.restore(); return a + p * .78; }
  /* e = {tema, rod, nomes: [{x, w, nome, sub}]} ; t em segundos */
  function legendas(c, W, H, e, t) {
    var u = Math.min(W, H) / 100, base = H, a, p, i, n, y, w, x; c.save(); c.textBaseline = 'middle'; c.textAlign = 'left'; logo(c, 4 * u, 4 * u, 5.4 * u);
    if (e.rod) { base -= 8.4 * u; c.fillStyle = '#e3122d'; c.fillRect(0, base, W, 8.4 * u); letra(c, 4.2 * u, 800); c.fillStyle = '#fff'; a = c.measureText(e.rod).width; c.fillText(e.rod, W - (t * 24 * u) % (W + a), base + 4.4 * u); }
    if (e.tema) { base -= 9.6 * u; c.fillStyle = '#fff'; c.fillRect(0, base, W, 9.6 * u); letra(c, 3.6 * u, 900); w = c.measureText('NOTÍCIA').width + 6 * u; c.fillStyle = '#0b1030'; c.fillRect(0, base, w, 9.6 * u); c.fillStyle = '#FFD400'; c.fillText('NOTÍCIA', 3 * u, base + 5 * u); c.fillStyle = '#0b1030'; x = w + 3 * u; w = W - x - 3 * u; letra(c, 4.4 * u, 900);
      if (c.measureText(e.tema).width <= w * 1.25) { cabe(c, e.tema, 4.4 * u, 900, w); c.fillText(e.tema, x, base + 5 * u); } else { p = e.tema.split(' '); a = ''; while (p.length && (!a || (a + ' ' + p[0]).length <= e.tema.length / 2 + 2)) a = a ? a + ' ' + p.shift() : p.shift(); p = p.join(' '); cabe(c, a, 3.7 * u, 900, w); c.fillText(a, x, base + 2.9 * u); cabe(c, p, 3.7 * u, 900, w); c.fillText(p, x, base + 7 * u); } }
    for (i = 0; i < (e.nomes || []).length; i++) { n = e.nomes[i]; if (!n.nome) continue; x = n.x + 4 * u; w = n.w - 8 * u; y = base - 3.5 * u; if (n.sub) { y -= 6 * u; letra(c, 3.4 * u, 700); cabe(c, n.sub, 3.4 * u, 700, w - 6 * u); a = c.measureText(n.sub).width; c.fillStyle = '#0b1030'; c.fillRect(x, y, a + 6 * u, 6 * u); c.fillStyle = '#fff'; c.fillText(n.sub, x + 3 * u, y + 3.1 * u); } y -= 8 * u; letra(c, 5.4 * u, 900); cabe(c, n.nome, 5.4 * u, 900, w - 6 * u); a = c.measureText(n.nome).width; c.fillStyle = '#FFD400'; c.fillRect(x, y, a + 6 * u, 8 * u); c.fillStyle = '#0b1030'; c.fillText(n.nome, x + 3 * u, y + 4.2 * u); }
    c.restore();
  }

  /* ---------- folha para ver e guardar ---------- */
  function el(t, s, x) { var e = document.createElement(t); if (s) e.style.cssText = s; if (x != null) e.textContent = x; return e; }
  function folha(g) {
    var B = 'font:inherit;font-weight:800;font-size:18px;border:0;border-radius:14px;min-height:52px;padding:8px 18px;flex:1 1 170px;cursor:pointer;', u = URL.createObjectURL(g.blob), f = new File([g.blob], g.nome, { type: g.blob.type }), A = G.AppFF, app = A && A.guardaAbre, guardado = false, ocup = false;
    var d = el('div', 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:50;background:#0b1030;color:#fff;display:flex;flex-direction:column;align-items:center;padding:calc(12px + env(safe-area-inset-top)) 14px calc(14px + env(safe-area-inset-bottom));font-size:17px'), v = el('video', 'flex:1;min-height:0;width:100%;max-width:900px;background:#000;border-radius:14px'), m = el('div', 'font-weight:700;text-align:center;margin:10px 0;min-height:24px', 'Vídeo de ' + relogio(g.seg) + ' (' + Math.max(1, Math.round(g.blob.size / 1e6)) + ' MB). Ainda não está guardado.'), l = el('div', 'display:flex;flex-wrap:wrap;gap:10px;width:100%;max-width:700px');
    var b1 = el('button', B + 'background:#FFD400;color:#0b1030', 'Guardar o vídeo'), b2 = el('button', B + 'background:#fff;color:#0b1030', 'Partilhar'), b3 = el('button', B + 'background:#1f2a5c;color:#fff', 'Apagar'); d.className = 'folha'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Vídeo gravado'); v.src = u; v.controls = true; v.setAttribute('playsinline', ''); m.setAttribute('role', 'status');
    function feito(t) { guardado = true; m.textContent = t; b3.textContent = 'Fechar'; }
    function sair(e) { if (!guardado) { e.preventDefault(); e.returnValue = ''; } } addEventListener('beforeunload', sair);
    b1.onclick = function () {
      if (ocup) return; if (!app) { var a = el('a'); a.href = u; a.download = g.nome; document.body.appendChild(a); a.click(); a.remove(); feito('O vídeo foi para as Transferências: ' + g.nome); return; }
      var r = A.guardaAbre(g.nome, g.blob.type), p = 0, N = 393216; if (r === 'licenca') { m.textContent = 'Autoriza o armazenamento e carrega outra vez em Guardar.'; return; } if (r) { m.textContent = r; return; } ocup = true;
      (function parte() { if (p >= g.blob.size) { var e = A.guardaFecha(); ocup = false; if (e) m.textContent = e; else { feito('Guardado na Galeria, em «TV Directo».'); b2.style.display = ''; } return; } var x = new FileReader(); x.onerror = function () { ocup = false; A.guardaCancela(); m.textContent = 'Não consegui ler o vídeo.'; }; x.onload = function () { var q = String(x.result); if (!A.guardaParte(q.slice(q.indexOf(',') + 1))) { ocup = false; A.guardaCancela(); m.textContent = 'Não consegui guardar. Vê se há espaço no telemóvel.'; return; } p += N; m.textContent = 'A guardar… ' + Math.min(99, Math.round(p / g.blob.size * 100)) + '%'; setTimeout(parte, 0); }; x.readAsDataURL(g.blob.slice(p, p + N)); })();
    };
    var pode = false; try { pode = !!(navigator.canShare && navigator.canShare({ files: [f] })); } catch (e) { } if (app || !pode) b2.style.display = 'none';
    b2.onclick = function () { if (app) { A.partilha(); return; } navigator.share({ files: [f] }).then(function () { feito('Partilhado.'); }).catch(function () { }); };
    b3.onclick = function () { if (ocup) return; if (!guardado && !b3.dataset.c) { b3.dataset.c = 1; b3.textContent = 'Apagar mesmo?'; setTimeout(function () { if (!guardado) { delete b3.dataset.c; b3.textContent = 'Apagar'; } }, 3000); return; } removeEventListener('beforeunload', sair); v.pause(); v.removeAttribute('src'); v.load(); d.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); };
    d.addEventListener('click', function (e) { e.stopPropagation(); }); d.addEventListener('keydown', function (e) { e.stopPropagation(); }); l.append(b1, b2, b3); d.append(v, m, l); document.body.appendChild(d); b1.focus();
  }
  G.GravaDirecto = { pode: function () { return tipos().length > 0; }, grava: grava, legendas: legendas, logo: logo, letra: letra, cabe: cabe, folha: folha, relogio: relogio };
})(window);
