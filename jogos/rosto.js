/* FF JOGOS · encontra a cara na selfie e recorta só o rosto (da testa ao queixo, de orelha a orelha), direito.
   Modelo BlazeFace (Google, Apache 2.0). Corre no telefone de quem se inscreve; a foto não sai para mais lado nenhum. */
import * as tf from './lib/tf/tf.mjs';
const BASE = new URL('./lib/', import.meta.url).href, L = 128;
let modelo = null, anc = [];
for (const [passo, n] of [[8, 2], [16, 6]]) for (let y = 0; y < L / passo; y++) for (let x = 0; x < L / passo; x++) for (let k = 0; k < n; k++) anc.push([(x + .5) * passo, (y + .5) * passo]);
async function preparar() {
  if (modelo) return modelo; tf.setWasmPaths(BASE + 'tf/');
  if (!tf.getBackend()) { let ok = false; try { ok = await tf.setBackend('webgl'); } catch (e) { } if (!ok) await tf.setBackend('wasm'); } await tf.ready();
  modelo = await tf.loadGraphModel(BASE + 'rosto/blazeface-front.json'); return modelo;
}
/* fonte: canvas. Devolve os olhos em píxeis da fonte, ou null */
async function procurar(fonte) {
  const m = await preparar(), W = fonte.width, H = fonte.height, l = Math.max(W, H), e = L / l, ox = (L - W * e) / 2, oy = (L - H * e) / 2, c = document.createElement('canvas'); c.width = c.height = L;
  const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#000'; x.fillRect(0, 0, L, L); x.drawImage(fonte, ox, oy, W * e, H * e);
  const ts = tf.tidy(() => { const r = m.execute(tf.expandDims(tf.sub(tf.div(tf.cast(tf.browser.fromPixels(c), 'float32'), 127.5), 1), 0)); return Array.isArray(r) ? r : [r]; });
  const d = {}; for (const t of ts) { const s = t.shape.filter(n => n > 1); d[(s[0] === 384 || s[0] === 512 ? s[0] : '?') + (s.length > 1 ? 'r' : 'c')] = await t.data(); t.dispose(); }
  let mel = null; const v = (n, i0) => { const c1 = d[n + 'c'], r = d[n + 'r']; if (!c1 || !r) return; for (let i = 0; i < n; i++) { const p = 1 / (1 + Math.exp(-c1[i])), tam = r[i * 16 + 2]; if (p > .6 && (!mel || p * Math.sqrt(tam) > mel.n)) { const a = anc[i0 + i], q = j => [(a[0] + r[i * 16 + 4 + j * 2] - ox) / e, (a[1] + r[i * 16 + 5 + j * 2] - oy) / e]; mel = { n: p * Math.sqrt(tam), p, a: q(0), b: q(1), boca: q(3) }; } } };
  v(512, 0); v(384, 512); return mel;
}
/* devolve um canvas 200x200 em que o rosto enche a moldura oval, ou null se não houver cara */
async function recortar(fonte) {
  const f = await procurar(fonte); if (!f) return null;
  const [e, d] = f.a[0] < f.b[0] ? [f.a, f.b] : [f.b, f.a], dist = Math.hypot(d[0] - e[0], d[1] - e[1]), alt = Math.hypot(f.boca[0] - (e[0] + d[0]) / 2, f.boca[1] - (e[1] + d[1]) / 2);
  const u = Math.max(dist, alt * .92); if (u < 14) return null; // cara longe demais
  const ang = Math.atan2(d[1] - e[1], d[0] - e[0]), cx = (e[0] + d[0]) / 2 - Math.sin(ang) * u * .42, cy = (e[1] + d[1]) / 2 + Math.cos(ang) * u * .42;
  const o = document.createElement('canvas'); o.width = o.height = 200; const x = o.getContext('2d'); x.fillStyle = '#6d3d24'; x.fillRect(0, 0, 200, 200);
  x.imageSmoothingQuality = 'high'; x.translate(100, 100); x.scale(84 / (u * 1.04), 96 / (u * 1.36)); x.rotate(-ang); x.translate(-cx, -cy); x.drawImage(fonte, 0, 0); return o;
}
window.FFRosto = { preparar, recortar }; window.dispatchEvent(new Event('ffrosto'));
