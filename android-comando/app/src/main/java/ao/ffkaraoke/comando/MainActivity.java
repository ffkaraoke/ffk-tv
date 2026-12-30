package ao.ffkaraoke.comando;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.DialogInterface;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.KeyEvent;
import android.view.WindowManager;
import android.webkit.JsResult;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import org.json.JSONObject;
import org.json.JSONTokener;

/**
 * FF Comando: o telefone que manda no programa FF KARAOKE do computador.
 * Mostra a página de comando do próprio computador. Se o computador estiver no mesmo Wi-Fi, fala directamente com ele;
 * se não estiver, vai pela internet. A mesma permissão (chave) serve para os dois caminhos.
 */
public class MainActivity extends Activity {
    static final String APP = "https://app.ffkaraoke.invalid/"; // páginas que vêm dentro do app
    static final String SITE = "https://ffkaraoke.github.io/ffk-tv/pc.html#c";
    static final String RX_WIFI = "http://(10|127|169\\.254|192\\.168|172\\.(1[6-9]|2\\d|3[01]))(\\.\\d{1,3}){2,3}:87(7[7-9]|8[0-6])/comando";
    static final int FICHEIRO = 71, CAMARA = 72;

    private WebView wv;
    private SharedPreferences pf;
    private final Handler h = new Handler(Looper.getMainLooper());
    private ValueCallback<Uri[]> escolha;
    private PermissionRequest pedCam;
    private String modo = ""; // "wifi", "net" ou "" (páginas do app)
    private int semChave, falhas;
    private long ultVol;
    private boolean visivel, aVer;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().setStatusBarColor(Color.BLACK);
        getWindow().setNavigationBarColor(Color.BLACK);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        pf = getSharedPreferences("comando", MODE_PRIVATE);
        wv = new WebView(this);
        wv.setBackgroundColor(Color.rgb(10, 7, 11));
        setContentView(wv);
        WebSettings s = wv.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        wv.setWebChromeClient(new Janela());
        wv.setWebViewClient(new Paginas());
        liga();
    }

    private String g(String k) { return pf.getString(k, ""); }

    static boolean ehWifi(String u) { return u != null && u.split("#")[0].matches(RX_WIFI); }

    static boolean ehNet(String u) { return u != null && u.startsWith(SITE); }

    private void app(String p) {
        modo = "";
        wv.loadUrl(APP + p);
    }

    /** O computador responde no Wi-Fi? Corre fora do ecrã principal. */
    static boolean responde(String wf) {
        if (!ehWifi(wf)) return false;
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new URL(wf.replace("/comando", "/p/ola")).openConnection();
            c.setConnectTimeout(1800);
            c.setReadTimeout(1800);
            c.setUseCaches(false);
            if (c.getResponseCode() != 200) return false;
            byte[] x = new byte[16];
            InputStream in = c.getInputStream();
            int n = 0, r;
            while (n < x.length && (r = in.read(x, n, x.length - n)) > 0) n += r;
            return new String(x, 0, n, "UTF-8").trim().equals("ffk-pc");
        } catch (Exception e) {
            return false;
        } finally {
            if (c != null) c.disconnect();
        }
    }

    /** Escolhe o melhor caminho: Wi-Fi do computador primeiro, internet depois. */
    private void liga() {
        if (g("k").isEmpty()) {
            app("inicio.html");
            return;
        }
        if (aVer) return;
        aVer = true;
        app("espera.html");
        final String wf = g("wf");
        new Thread(new Runnable() {
            public void run() {
                final boolean sim = responde(wf);
                h.post(new Runnable() {
                    public void run() {
                        aVer = false;
                        vai(sim);
                    }
                });
            }
        }).start();
    }

    private void vai(boolean wifi) {
        if (wv == null) return;
        String k = g("k");
        falhas = 0;
        semChave = 0;
        if (wifi) {
            modo = "wifi";
            wv.loadUrl(g("wf") + "#k" + k);
        } else if (ehNet(g("ic"))) {
            modo = "net";
            // o "?" obriga a abrir de novo, porque só o que vem depois do # é que muda
            wv.loadUrl(g("ic").replace("pc.html#", "pc.html?a" + System.currentTimeMillis() + "#") + ".k" + k);
        } else app("erro.html");
    }

    /** De tempos a tempos: guarda a chave e as moradas, e muda de caminho se o Wi-Fi aparecer ou desaparecer. */
    private final Runnable vigia = new Runnable() {
        public void run() {
            if (!visivel || wv == null) return;
            h.postDelayed(this, 5000);
            if (modo.isEmpty() || aVer) return;
            wv.evaluateJavascript("(function(){try{var a=document.activeElement;return JSON.stringify({k:typeof K==='string'?K:'',c:typeof conv==='string'?conv:'',wf:(S&&S.wf)||'',ic:(S&&S.ic)||'',o:!!X||!!(a&&/^(INPUT|TEXTAREA)$/.test(a.tagName)&&a.type!=='range')||document.querySelectorAll('video').length>0})}catch(e){return ''}})()", new ValueCallback<String>() {
                public void onReceiveValue(String v) { recebe(v); }
            });
        }
    };

    private void recebe(String v) {
        try {
            Object t = new JSONTokener(v).nextValue();
            if (!(t instanceof String) || ((String) t).isEmpty()) return;
            JSONObject j = new JSONObject((String) t);
            String k = j.optString("k");
            if (!k.matches("[a-z0-9]{40}")) {
                // o computador tirou a permissão a este telefone
                if (!g("k").isEmpty() && j.optString("c").isEmpty() && ++semChave > 1) {
                    pf.edit().clear().apply();
                    app("inicio.html#tirado");
                }
                return;
            }
            semChave = 0;
            SharedPreferences.Editor e = pf.edit().putString("k", k);
            if (ehWifi(j.optString("wf"))) e.putString("wf", j.optString("wf"));
            if (ehNet(j.optString("ic"))) e.putString("ic", j.optString("ic"));
            e.apply();
            if (j.optBoolean("o")) return; // a enviar um ficheiro, a escrever ou a ver um vídeo: não mexer
            final String m = modo, wf = g("wf");
            aVer = true;
            new Thread(new Runnable() {
                public void run() {
                    final boolean sim = responde(wf);
                    h.post(new Runnable() {
                        public void run() {
                            aVer = false;
                            if (wv == null || !m.equals(modo)) return;
                            if (sim) falhas = 0;
                            if (m.equals("net") && sim) vai(true);
                            else if (m.equals("wifi") && !sim && ++falhas > 1) vai(false);
                        }
                    });
                }
            }).start();
        } catch (Exception e) {
            // página ainda a abrir
        }
    }

    class Paginas extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            String u = r.getUrl().toString();
            if (!u.startsWith(APP)) return null;
            String n = r.getUrl().getLastPathSegment();
            if (n == null || !n.matches("[a-z0-9.-]+")) n = "erro.html";
            String t = n.endsWith(".html") ? "text/html" : n.endsWith(".js") ? "application/javascript" : n.endsWith(".png") ? "image/png" : "text/plain";
            try {
                return new WebResourceResponse(t, t.equals("image/png") ? null : "UTF-8", getAssets().open(n));
            } catch (Exception e) {
                return new WebResourceResponse("text/plain", "UTF-8", new ByteArrayInputStream(new byte[0]));
            }
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            String u = r.getUrl().toString();
            if (u.startsWith(APP)) {
                if (u.endsWith("/tentar")) { liga(); return true; }
                return false;
            }
            if (ehWifi(u)) { modo = "wifi"; semChave = 0; falhas = 0; return false; }
            if (ehNet(u.replaceFirst("pc\\.html\\?[a-z0-9]*#", "pc.html#"))) { modo = "net"; semChave = 0; falhas = 0; return false; }
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl()));
            } catch (Exception e) {
                // não há quem abra
            }
            return true;
        }

        @Override
        public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
            if (!r.isForMainFrame()) return;
            boolean w = modo.equals("wifi");
            if (w && !g("k").isEmpty() && ehNet(g("ic"))) vai(false);
            else app(g("k").isEmpty() ? "inicio.html#falhou" : "erro.html");
        }
    }

    class Janela extends WebChromeClient {
        private boolean pergunta(String m, final JsResult r, boolean duas) {
            AlertDialog.Builder a = new AlertDialog.Builder(MainActivity.this).setMessage(m)
                .setPositiveButton(duas ? "Sim" : "OK", new DialogInterface.OnClickListener() { public void onClick(DialogInterface d, int i) { r.confirm(); } })
                .setOnCancelListener(new DialogInterface.OnCancelListener() { public void onCancel(DialogInterface d) { r.cancel(); } });
            if (duas) a.setNegativeButton("Não", new DialogInterface.OnClickListener() { public void onClick(DialogInterface d, int i) { r.cancel(); } });
            a.show();
            return true;
        }

        @Override
        public boolean onJsConfirm(WebView v, String u, String m, JsResult r) { return pergunta(m, r, true); }

        @Override
        public boolean onJsAlert(WebView v, String u, String m, JsResult r) { return pergunta(m, r, false); }

        @Override
        public void onPermissionRequest(PermissionRequest p) {
            boolean cam = false;
            for (String x : p.getResources()) cam |= PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(x);
            if (!cam || !APP.startsWith(p.getOrigin().toString())) { p.deny(); return; } // a câmara é só para ler o QR
            if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
                p.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
                return;
            }
            pedCam = p;
            requestPermissions(new String[]{Manifest.permission.CAMERA}, CAMARA);
        }

        @Override
        public boolean onShowFileChooser(WebView w, ValueCallback<Uri[]> f, FileChooserParams p) {
            if (escolha != null) escolha.onReceiveValue(null);
            escolha = f;
            String a = String.valueOf(java.util.Arrays.toString(p.getAcceptTypes()));
            Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE);
            i.setType(a.contains("audio") ? "*/*" : "video/*");
            try {
                startActivityForResult(Intent.createChooser(i, "Escolher ficheiro"), FICHEIRO);
            } catch (Exception e) {
                escolha = null;
                return false;
            }
            return true;
        }
    }

    @Override
    public void onRequestPermissionsResult(int c, String[] p, int[] r) {
        super.onRequestPermissionsResult(c, p, r);
        if (c != CAMARA || pedCam == null) return;
        if (r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED) pedCam.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
        else pedCam.deny();
        pedCam = null;
    }

    @Override
    protected void onActivityResult(int c, int r, Intent d) {
        super.onActivityResult(c, r, d);
        if (c != FICHEIRO || escolha == null) return;
        escolha.onReceiveValue(r == RESULT_OK && d != null && d.getData() != null ? new Uri[]{d.getData()} : null);
        escolha = null;
    }

    /** As teclas de volume do telefone mexem no som do karaoke no computador. */
    @Override
    public boolean dispatchKeyEvent(KeyEvent e) {
        int k = e.getKeyCode();
        if ((k == KeyEvent.KEYCODE_VOLUME_UP || k == KeyEvent.KEYCODE_VOLUME_DOWN) && wv != null && !modo.isEmpty() && !g("k").isEmpty()) {
            long a = System.currentTimeMillis();
            if (e.getAction() == KeyEvent.ACTION_DOWN && a - ultVol > 180) {
                ultVol = a;
                wv.evaluateJavascript("try{if(K&&S)mais(" + (k == KeyEvent.KEYCODE_VOLUME_UP ? 5 : -5) + ")}catch(e){}", null);
            }
            return true;
        }
        return super.dispatchKeyEvent(e);
    }

    @Override
    public void onBackPressed() {
        if (g("k").isEmpty()) {
            if (modo.isEmpty()) super.onBackPressed();
            else app("inicio.html");
            return;
        }
        final String[] o = {"Ligar outra vez ao computador", "Ligar a outro computador (ler QR)", "Sair do FF Comando"};
        new AlertDialog.Builder(this).setTitle("FF Comando").setItems(o, new DialogInterface.OnClickListener() {
            public void onClick(DialogInterface d, int i) {
                if (i == 0) liga();
                else if (i == 1) app("inicio.html#outro");
                else finish();
            }
        }).setNegativeButton("Voltar", null).show();
    }

    @Override
    protected void onResume() {
        super.onResume();
        visivel = true;
        if (wv != null) wv.onResume();
        h.removeCallbacks(vigia);
        h.postDelayed(vigia, 2500);
    }

    @Override
    protected void onPause() {
        visivel = false;
        h.removeCallbacks(vigia);
        // não se pára a página: um envio de música tem de poder acabar
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        h.removeCallbacksAndMessages(null);
        if (wv != null) {
            wv.destroy();
            wv = null;
        }
        super.onDestroy();
    }
}
