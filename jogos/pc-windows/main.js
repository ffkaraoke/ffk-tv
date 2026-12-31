/* FF JOGOS para PC: mostra a plataforma dos jogos e a TV Directo numa janela própria, sem navegador.
   Só abre páginas de ffkaraoke.github.io/ffk-tv/jogos; o resto vai para o navegador do computador. */
const { app, BrowserWindow, screen, session, shell, powerSaveBlocker } = require('electron');
const path = require('path');
const teste = process.env.FFJOGOS_TESTE || ''; // só para experimentar com um servidor neste computador
const BASE = /^http:\/\/localhost:\d+\/$/.test(teste) ? teste + 'jogos/' : 'https://ffkaraoke.github.io/ffk-tv/jogos/';
const ORIGEM = new URL(BASE).origin;
let jan = null, publico = null;

const nossa = u => { try { const x = new URL(u); return x.origin === ORIGEM && x.pathname.startsWith(new URL(BASE).pathname); } catch (e) { return false; } };
const pagina = args => BASE + (args.includes('--directo') ? 'directo.html' : 'index.html') + (teste ? '?servidor=localhost:9000' : '');
const fora = u => { if (/^https:\/\//.test(u)) shell.openExternal(u); };

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required'); // o som liga-se sozinho
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.commandLine.appendSwitch('disable-renderer-backgrounding'); // a janela principal continua a trabalhar por trás da do público
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', (e, args) => { if (!jan) return; if (jan.isMinimized()) jan.restore(); jan.focus(); if (args.includes('--directo')) jan.loadURL(pagina(args)); });
  app.whenReady().then(abre);
  app.on('window-all-closed', () => app.quit());
}

function prefs() { return { contextIsolation: true, sandbox: true, nodeIntegration: false, backgroundThrottling: false }; }
/* o ecrã onde a janela principal não está: o projector ou a TV do público */
function outroEcra() { const aqui = screen.getDisplayMatching(jan.getBounds()); return screen.getAllDisplays().find(d => d.id !== aqui.id); }

function abre() {
  const permitido = (p, u) => ['media', 'fullscreen'].includes(p) && nossa(u);
  session.defaultSession.setPermissionRequestHandler((wc, p, ok, d) => ok(permitido(p, d.requestingUrl || wc.getURL())));
  session.defaultSession.setPermissionCheckHandler((wc, p, origem) => ['media', 'fullscreen'].includes(p) && String(origem).replace(/\/$/, '') === ORIGEM);
  powerSaveBlocker.start('prevent-display-sleep');
  jan = new BrowserWindow({ width: 1280, height: 760, minWidth: 640, minHeight: 400, show: false, autoHideMenuBar: true, backgroundColor: '#12060c', title: 'FF JOGOS', icon: path.join(__dirname, 'recursos', 'icone.png'), webPreferences: prefs() });
  jan.webContents.setUserAgent(jan.webContents.getUserAgent() + ' FFJogosPC/' + app.getVersion());
  jan.once('ready-to-show', () => { jan.maximize(); jan.show(); });
  jan.on('closed', () => { jan = null; if (publico && !publico.isDestroyed()) publico.close(); });
  jan.webContents.setWindowOpenHandler(({ url }) => {
    if (!nossa(url)) { fora(url); return { action: 'deny' }; }
    if (!/\/directo\.html\?janela=1/.test(url)) { jan.loadURL(url); return { action: 'deny' }; }
    const e = outroEcra(), o = { autoHideMenuBar: true, backgroundColor: '#0b1030', title: 'TV Directo · Público', webPreferences: prefs() };
    return { action: 'allow', overrideBrowserWindowOptions: e ? Object.assign(o, { x: e.bounds.x, y: e.bounds.y, width: e.bounds.width, height: e.bounds.height, fullscreen: true }) : Object.assign(o, { width: 1000, height: 600 }) };
  });
  jan.webContents.on('did-create-window', w => { publico = w; prepara(w); const e = outroEcra(); if (e) { w.setBounds(e.bounds); w.setFullScreen(true); } jan.focus(); });
  jan.webContents.on('did-fail-load', (ev, cod, desc, u, principal) => { if (principal && cod !== -3) jan.loadFile(path.join(__dirname, 'erro.html'), { hash: encodeURIComponent(nossa(u) ? u : BASE) }); });
  prepara(jan);
  jan.loadURL(pagina(process.argv));
}
function prepara(w) {
  w.setMenu(null);
  w.webContents.on('will-navigate', (e, u) => { if (!nossa(u)) { e.preventDefault(); fora(u); } });
  w.webContents.on('before-input-event', (e, k) => {
    if (k.type !== 'keyDown') return;
    if (k.key === 'F11') { w.setFullScreen(!w.isFullScreen()); e.preventDefault(); }
    else if (k.key === 'F5') { w.webContents.reload(); e.preventDefault(); }
    else if (k.key === 'Escape' && (w === publico || w.isFullScreen())) { w.setFullScreen(false); e.preventDefault(); }
  });
}
