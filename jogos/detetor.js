/* FF JOGOS · detetor de pessoas (corre no telefone ou no computador que tem a câmara).
   Modelo: MoveNet MultiPose (Google, Apache 2.0), até 6 pessoas ao mesmo tempo.
   O modelo corre dentro do aparelho: para a TV só seguem os 15 pontos do corpo de cada pessoa,
   a cara recortada (se o boneco for "Rosto") e o vídeo (só se for ligado). */
import * as tf from './lib/tf/tf.mjs';

const BASE = new URL('./lib/', import.meta.url).href;
/* 15 pontos: 0 nariz, 1-2 orelhas, 3-4 ombros, 5-6 cotovelos, 7-8 pulsos, 9-10 ancas, 11-12 joelhos, 13-14 tornozelos */
const IDX = [0, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
const LIG = [[3, 4], [3, 5], [5, 7], [4, 6], [6, 8], [3, 9], [4, 10], [9, 10], [9, 11], [11, 13], [10, 12], [12, 14]];
const LADO = 256;

async function abrirCamara(lado, deviceId) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('sem-camara');
  // pede a imagem inteira da lente, sem o navegador a cortar para caber noutro formato
  const alto = innerHeight > innerWidth, v = { width: { ideal: alto ? 540 : 960 }, height: { ideal: alto ? 960 : 540 }, frameRate: { ideal: 30 }, resizeMode: { ideal: 'none' } };
  if (deviceId) v.deviceId = { exact: deviceId }; else v.facingMode = { ideal: lado || 'environment' };
  let st; for (let i = 0; ; i++) try { st = await navigator.mediaDevices.getUserMedia({ video: v, audio: false }); break; } catch (e) { // a câmara antiga pode demorar a ser largada
    if (i > 2 || !/NotReadable|Abort|TrackStart/.test(e.name)) throw e; await new Promise(r => setTimeout(r, 350 + i * 350)); }
  try { // afasta o zoom ao máximo, para caber mais gente
    const f = st.getVideoTracks()[0], z = f.getCapabilities && f.getCapabilities().zoom, s = f.getSettings();
    if (z && s.zoom > z.min) await f.applyConstraints({ advanced: [{ zoom: z.min }] });
  } catch (e) { }
  return st;
}
/* lentes de trás do telefone (a grande angular apanha mais pessoas) */
async function lentes() {
  try { const l = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput' && /back|rear|tr[aá]s|traseir|ultra|environment/i.test(d.label)); return l.sort((a, b) => /ultra/i.test(b.label) - /ultra/i.test(a.label)); } catch (e) { return []; }
}

async function criar(op) {
  const video = op.video, aoVer = op.aoVer;
  let max = op.max || 4, vivo = true, ocupado = false, ultimo = -1, tMs = 0;
  tf.setWasmPaths(BASE + 'tf/');
  let motor = '';
  async function usar(m) { if (await tf.setBackend(m)) { await tf.ready(); motor = m; return true; } return false; }
  if (op.motor) await usar(op.motor);
  else { try { await usar('webgl'); } catch (e) { } if (!motor) await usar('wasm'); }
  const modelo = await tf.loadGraphModel(BASE + 'movenet/movenet-multipose.json');
  const quadro = document.createElement('canvas'); quadro.width = quadro.height = LADO;
  const qx = quadro.getContext('2d', { willReadFrequently: true });

  /* giro: se o telefone está deitado mas o ecrã ficou preso ao alto, a imagem chega de lado e roda-se aqui (90 ou 270) */
  let giro = 0, semGente = 0, prova = -1, notas = [], ladoA = '';
  const larg = () => giro ? video.videoHeight : video.videoWidth, alt = () => giro ? video.videoWidth : video.videoHeight;
  function pintar(c, x, y, w, h) {
    if (!giro) { c.drawImage(video, x, y, w, h); return; }
    c.save(); if (giro === 90) { c.translate(x + w, y); c.rotate(Math.PI / 2); } else { c.translate(x, y + h); c.rotate(-Math.PI / 2); } c.drawImage(video, 0, 0, h, w); c.restore();
  }
  const emPe = ps => ps.reduce((s, p) => s + (p[5].y + p[6].y < p[11].y + p[12].y && Math.abs(p[5].y + p[6].y - p[11].y - p[12].y) * alt() > Math.abs(p[5].x + p[6].x - p[11].x - p[12].x) * larg() ? p.nota : 0), 0);
  function girar(g) { if (g === giro) return; giro = g; rastos = []; if (op.aoGirar) op.aoGirar(g); }
  /* imagem ao alto sem ninguém de pé: experimenta de lado e fica com a posição em que vê melhor as pessoas */
  function acertarGiro(ps) {
    const l = video.videoWidth + 'x' + video.videoHeight; if (l !== ladoA) { ladoA = l; prova = -1; semGente = 0; if (video.videoWidth >= video.videoHeight) girar(0); }
    if (video.videoWidth >= video.videoHeight) return true;
    const n = emPe(ps);
    if (prova < 0) { if (n > .3) { semGente = 0; return true; } if (++semGente < 12) return true; prova = 0; notas = [0, 0, 0]; girar(0); return false; }
    notas[Math.floor(prova / 3)] += n; prova++;
    if (prova < 9) { girar([0, 90, 270][Math.floor(prova / 3)]); return false; }
    const m = Math.max(...notas); girar(m > .6 ? [0, 90, 270][notas.indexOf(m)] : 0); prova = -1; semGente = 0; return false;
  }

  async function inferir() {
    const W = larg(), H = alt(), e = LADO / Math.max(W, H), w = W * e, h = H * e, ox = (LADO - w) / 2, oy = (LADO - h) / 2;
    qx.fillStyle = '#000'; qx.fillRect(0, 0, LADO, LADO); pintar(qx, ox, oy, w, h);
    const saida = tf.tidy(() => modelo.execute(tf.expandDims(tf.cast(tf.browser.fromPixels(quadro), 'int32'), 0)));
    const d = await saida.data(); saida.dispose();
    const poses = [];
    for (let i = 0; i < 6; i++) {
      const o = i * 56; if (d[o + 55] < .18) continue;
      const p = []; let boas = 0;
      for (let j = 0; j < 17; j++) { const s = d[o + j * 3 + 2]; if (s > .25) boas++; p.push({ x: (d[o + j * 3 + 1] * LADO - ox) / w, y: (d[o + j * 3] * LADO - oy) / h, visibility: Math.min(1, s * 1.4) }); }
      if (boas >= 6) { p.nota = d[o + 55]; poses.push(p); }
    }
    return poses.sort((x, y) => y.nota - x.nota).slice(0, max);
  }
  await tf.tidy(() => modelo.execute(tf.zeros([1, LADO, LADO, 3], 'int32'))).data(); // aquecer

  let rastos = [], proxId = 1, fps = 0, tFps = 0;

  function seguir(poses, a, t) {
    // a = largura/altura; junta cada corpo visto ao rasto mais próximo, para cada pessoa manter o mesmo número
    const vistos = [];
    for (const p of poses) {
      const k = IDX.map(i => [p[i].x, p[i].y, p[i].visibility == null ? 1 : p[i].visibility]);
      const cx = (k[3][0] + k[4][0] + k[9][0] + k[10][0]) / 4 * a, cy = (k[3][1] + k[4][1] + k[9][1] + k[10][1]) / 4;
      const tor = Math.max(.03, Math.hypot(((k[3][0] + k[4][0]) - (k[9][0] + k[10][0])) / 2 * a, ((k[3][1] + k[4][1]) - (k[9][1] + k[10][1])) / 2));
      if (vistos.some(o => Math.hypot(o.cx - cx, o.cy - cy) < .35 * Math.max(tor, o.tor))) continue; // a mesma pessoa vista duas vezes
      vistos.push({ k, cx, cy, tor });
    }
    const pares = [];
    vistos.forEach((v, i) => rastos.forEach((r, j) => {
      const d = Math.hypot(v.cx - r.cx, v.cy - r.cy) / Math.max(v.tor, r.tor);
      if (d < 1.6 + (t - r.t) / 500) pares.push([d, i, j]);
    }));
    pares.sort((x, y) => x[0] - y[0]);
    const usadoV = {}, usadoR = {};
    for (const [, i, j] of pares) {
      if (usadoV[i] || usadoR[j]) continue;
      usadoV[i] = usadoR[j] = 1;
      const v = vistos[i], r = rastos[j], dt = Math.max(1, t - r.t);
      for (let n = 0; n < v.k.length; n++) { // alisa o tremor quando está parado, segue logo quando mexe
        const vel = Math.hypot((v.k[n][0] - r.k[n][0]) * a, v.k[n][1] - r.k[n][1]) / v.tor / dt * 1000;
        const f = Math.min(1, .25 + vel * .3);
        r.k[n][0] += (v.k[n][0] - r.k[n][0]) * f; r.k[n][1] += (v.k[n][1] - r.k[n][1]) * f;
        r.k[n][2] += (v.k[n][2] - r.k[n][2]) * .4;
      }
      r.cru = v.k; r.cx = v.cx; r.cy = v.cy; r.tor = v.tor; r.t = t; r.n++;
    }
    vistos.forEach((v, i) => { if (!usadoV[i]) rastos.push({ id: proxId++, k: v.k.map(q => q.slice()), cru: v.k, cx: v.cx, cy: v.cy, tor: v.tor, t, n: 1 }); });
    rastos = rastos.filter(r => t - r.t < 900);
    return rastos.filter(r => r.t === t && r.n >= 3);
  }

  /* usa a mesma imagem em que os corpos foram reconhecidos, para a cara não fugir quando alguém salta */
  let pedido = null; const foto = document.createElement('canvas');
  function recortar(t) {
    const W = foto.width, H = foto.height, out = [];
    const e = Math.min(1, 480 / W), aw = Math.round(W * e), ah = Math.round(H * e);
    am.width = aw; am.height = ah; const ax = am.getContext('2d', { willReadFrequently: true }); ax.drawImage(foto, 0, 0, aw, ah);
    const px = ax.getImageData(0, 0, aw, ah).data;
    const cor = (x, y, r) => { // cor mediana à volta de um ponto: ignora riscos e brilhos
      const R = [], G = [], B = []; x = Math.round(x * aw); y = Math.round(y * ah); r = Math.max(1, Math.round(r * ah));
      for (let j = y - r; j <= y + r; j++) for (let i = x - r; i <= x + r; i++) { if (i < 0 || j < 0 || i >= aw || j >= ah) continue; const o = (j * aw + i) * 4; R.push(px[o]); G.push(px[o + 1]); B.push(px[o + 2]); }
      if (R.length < 4) return ''; const m = l => l.sort((p, q) => p - q)[l.length >> 1];
      return '#' + [m(R), m(G), m(B)].map(v => v.toString(16).padStart(2, '0')).join('');
    };
    for (const r of rastos) {
      if (r.t !== t) continue;
      const k = r.cru, mix = (p, q, f) => [k[p][0] + (k[q][0] - k[p][0]) * f, k[p][1] + (k[q][1] - k[p][1]) * f];
      const lado = (p, q, f, tam) => { const v1 = Math.min(k[p][2], k[q][2]), v2 = Math.min(k[p + 1][2], k[q + 1][2]), n = v2 > v1 ? 1 : 0; if (Math.max(v1, v2) < .28) return ''; const c = mix(p + n, q + n, f); return cor(c[0], c[1], tam * r.tor); };
      const pele = k[0][2] > .45 ? cor(...mix(0, k[1][2] > k[2][2] ? 1 : 2, .4), .05 * r.tor).replace(/^#(..)..(..)$/, (h, a, b) => parseInt(a, 16) > parseInt(b, 16) + 6 && parseInt(a, 16) > 40 ? h : '') : ''; // pele tem sempre mais vermelho do que azul
      const roupa = [cor((k[3][0] + k[4][0] + k[9][0] + k[10][0]) / 4, (k[3][1] + k[4][1] + k[9][1] + k[10][1]) / 4, .16 * r.tor), lado(3, 5, .45, .05), lado(5, 7, .55, .045), lado(9, 11, .5, .07), lado(11, 13, .55, .05), pele];
      // cara
      const om = Math.hypot((k[3][0] - k[4][0]) * W, (k[3][1] - k[4][1]) * H), or = Math.hypot((k[1][0] - k[2][0]) * W, (k[1][1] - k[2][1]) * H);
      const raio = Math.max(or * .62, om * .26, H * .012), ra = raio * 1.16, x = (k[1][0] + k[2][0]) / 2 * W, y = (k[1][1] + k[2][1]) / 2 * H + raio * .14;
      cv.width = cv.height = 128;
      const c = cv.getContext('2d'); c.fillStyle = pele || '#7a4a2e'; c.fillRect(0, 0, 128, 128);
      c.drawImage(foto, x - raio, y - ra, raio * 2, ra * 2, 0, 0, 128, 128);
      // de costas, de lado ou cortada pela borda: segue sem fotografia e a TV desenha uma cara com a cor da pele
      const boa = k[0][2] > .45 && Math.max(k[1][2], k[2][2]) > .4 && or > r.tor * H * .12 && x - raio * .7 > 0 && x + raio * .7 < W && y - raio * .7 > 0 && y + raio * .7 < H;
      const j = boa ? cv.toDataURL('image/jpeg', .74) : '';
      // camisola: o pedaço entre os ombros e a anca, endireitado para um retrato de 96x120
      let b = ''; const o4 = [k[4][0] * W, k[4][1] * H], o3 = [k[3][0] * W, k[3][1] * H], an = [(k[9][0] + k[10][0]) / 2 * W, (k[9][1] + k[10][1]) / 2 * H];
      const ux = (o3[0] - o4[0]) / 64, uy = (o3[1] - o4[1]) / 64, mx = (o3[0] + o4[0]) / 2, my = (o3[1] + o4[1]) / 2, vx = (an[0] - mx) / 84, vy = (an[1] - my) / 84, det = ux * vy - uy * vx;
      if (Math.abs(det) > 1e-4 && om > r.tor * H * .3) {
        cv.width = 96; cv.height = 120; const q = cv.getContext('2d'); q.fillStyle = roupa[0] || '#888'; q.fillRect(0, 0, 96, 120);
        const A = vy / det, B = -uy / det, C = -vx / det, D = ux / det; q.setTransform(A, B, C, D, 48 - (A * mx + C * my), 12 - (B * mx + D * my)); q.drawImage(foto, 0, 0); b = cv.toDataURL('image/jpeg', .72);
      }
      if (j.length + b.length < 15000) out.push({ t: 'f', i: r.id, j, b, r: roupa });
    }
    return out;
  }

  let saidaTv = null;
  let feitos = 0, custo = 0;
  async function passo() {
    if (!vivo) return;
    requestAnimationFrame(passo);
    if (ocupado || !video.videoWidth || video.readyState < 2 || video.currentTime === ultimo) return;
    ocupado = true; ultimo = video.currentTime;
    const t = Math.max(tMs + 1, Math.round(performance.now())); tMs = t;
    let poses; const tirar = pedido;
    if (tirar) { foto.width = larg(); foto.height = alt(); pintar(foto.getContext('2d'), 0, 0, foto.width, foto.height); }
    if (saidaTv) { if (saidaTv.width !== larg()) { saidaTv.width = larg(); saidaTv.height = alt(); } pintar(saidaTv.getContext('2d'), 0, 0, larg(), alt()); }
    try {
      poses = await inferir(); custo += performance.now() - t;
      // placa gráfica fraca: se for lenta demais, passa para o processador
      if (++feitos === 10 && motor === 'webgl' && custo / feitos > 200 && !op.motor) await usar('wasm');
    } catch (e) { if (op.aoErro) op.aoErro(e); ocupado = false; return; }
    ocupado = false; if (!vivo) return;
    if (!acertarGiro(poses)) return;
    const a = larg() / alt(), ps = seguir(poses, a, t);
    if (tirar) { pedido = null; try { tirar(recortar(t)); } catch (e) { if (op.aoErro) op.aoErro(e); } }
    if (tFps) fps += (1000 / Math.max(1, t - tFps) - fps) * .1; tFps = t;
    aoVer({
      t: 'p', a: Math.round(a * 1000) / 1000, ms: t,
      ps: ps.map(r => ({ i: r.id, k: [].concat(...r.k.map(q => [Math.round(q[0] * 5000), Math.round(q[1] * 5000), Math.round(Math.min(1, Math.max(0, q[2])) * 9)])) }))
    });
  }
  requestAnimationFrame(passo);

  const cv = document.createElement('canvas'), am = document.createElement('canvas');
  return {
    get motor() { return motor; }, get fps() { return fps; },
    get giro() { return giro; },
    /* imagem já direita, para «Câmara real» na TV */
    fluxoDireito() { if (!saidaTv) { saidaTv = document.createElement('canvas'); saidaTv.width = larg(); saidaTv.height = alt(); } return saidaTv.captureStream(20); },
    maximo(n) { max = Math.max(1, Math.min(6, n)); },
    /* tira a cara, a camisola e as cores da roupa de cada pessoa, para vestir o boneco */
    caras(entrega) { pedido = entrega; },
    parar() { vivo = false; try { modelo.dispose(); } catch (e) { } }
  };
}
window.FFDet = { abrirCamara, lentes, criar, LIG };
window.dispatchEvent(new Event('ffdet'));
