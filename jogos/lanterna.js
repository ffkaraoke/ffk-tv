/* Lanterna do telemóvel. Só existe na câmara de trás, e cada navegador deixa ou não deixa.
   FFLanterna(faixa, ligar) → '' se correu bem, ou a frase a mostrar */
(function (G) {
  'use strict';
  G.FFLanterna = async function (f, liga) {
    if (!f || f.readyState !== 'live') return 'Abre a câmara primeiro.';
    const cap = () => { try { return f.getCapabilities ? f.getCapabilities() : {}; } catch (e) { return {}; } }, s = f.getSettings() || {}; let c = cap(); if (liga && (s.facingMode === 'user' || /front|frente|frontal/i.test(f.label))) return 'A lanterna só dá com a câmara de trás. Carrega em «Virar a câmara».';
    for (let i = 0; i < 4 && !c.torch; i++) { await new Promise(r => setTimeout(r, 250)); c = cap(); } // o Android demora um pouco a dizer que há luz
    const t = [{ torch: liga }]; if (c.zoom && s.zoom) t.unshift({ torch: liga, zoom: s.zoom });
    if (c.torch) for (const a of t) try { await f.applyConstraints({ advanced: [a] }); return ''; } catch (e) { }
    return liga ? 'Este telemóvel não deixa ligar a lanterna aqui. Experimenta no Chrome, ou com outra lente.' : 'Não consegui apagar a lanterna.';
  };
})(window);
