package ao.ffkaraoke.directo;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.util.ArrayList;
import java.util.List;

/** TV Directo: a câmara da emissão. Mostra a página do telemóvel dentro da aplicação, sem barra de endereço. */
public class MainActivity extends Activity {
    private static final String HOST = "ffkaraoke.github.io";
    private static final String CASA = "https://" + HOST + "/ffk-tv/jogos/directo-telefone.html";
    private static final int PEDIDO_CAMARA = 1, PEDIDO_FOTO = 2;
    private WebView wv;
    private PermissionRequest pedido;
    private ValueCallback<Uri[]> foto;

    private static boolean nossa(Uri u) {
        return u != null && "https".equals(u.getScheme()) && HOST.equals(u.getHost());
    }

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        wv = new WebView(this);
        wv.setBackgroundColor(Color.rgb(11, 16, 48));
        setContentView(wv);
        WebSettings s = wv.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        wv.addJavascriptInterface(new Ponte(), "AppFF");
        wv.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(final PermissionRequest r) {
                runOnUiThread(() -> {
                    if (!nossa(r.getOrigin()) || querem(r).isEmpty()) { r.deny(); return; }
                    List<String> falta = new ArrayList<>();
                    for (String x : querem(r)) if (checkSelfPermission(licenca(x)) != PackageManager.PERMISSION_GRANTED) falta.add(licenca(x));
                    if (falta.isEmpty()) { dar(r); return; }
                    if (pedido != null) pedido.deny();
                    pedido = r;
                    requestPermissions(falta.toArray(new String[0]), PEDIDO_CAMARA);
                });
            }
            @Override
            public boolean onShowFileChooser(WebView w, ValueCallback<Uri[]> f, FileChooserParams p) {
                if (foto != null) foto.onReceiveValue(null);
                foto = f;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*");
                try { startActivityForResult(Intent.createChooser(i, "Escolher foto"), PEDIDO_FOTO); return true; }
                catch (Exception e) { foto = null; return false; }
            }
        });
        wv.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (nossa(r.getUrl())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (Exception e) { }
                return true;
            }
            @Override
            public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (r.isForMainFrame()) v.loadUrl("file:///android_asset/erro.html");
            }
        });
        barras(getResources().getConfiguration());
        if (b == null || wv.restoreState(b) == null) abre(getIntent());
    }

    /** a página só pode pedir câmara e microfone */
    private static List<String> querem(PermissionRequest r) {
        List<String> l = new ArrayList<>();
        for (String x : r.getResources()) if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(x) || PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(x)) l.add(x);
        return l;
    }
    private static String licenca(String x) { return PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(x) ? Manifest.permission.CAMERA : Manifest.permission.RECORD_AUDIO; }

    /** dá o que a pessoa autorizou; se recusou alguma coisa, recusa o pedido e a página explica */
    private void dar(PermissionRequest r) {
        for (String x : querem(r)) if (checkSelfPermission(licenca(x)) != PackageManager.PERMISSION_GRANTED) { r.deny(); return; }
        r.grant(querem(r).toArray(new String[0]));
    }

    private void abre(Intent i) {
        Uri d = i == null ? null : i.getData();
        wv.loadUrl(nossa(d) && String.valueOf(d.getPath()).startsWith("/ffk-tv/jogos/") ? d.toString() : CASA);
    }

    /** chamada pela página */
    private class Ponte {
        @JavascriptInterface
        public void virar(String lado) {
            final int o = "landscape".equals(lado) ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE : ActivityInfo.SCREEN_ORIENTATION_SENSOR_PORTRAIT;
            runOnUiThread(() -> setRequestedOrientation(o));
        }
    }

    /** deitado: esconde as barras do Android, para os botões ocuparem o ecrã todo */
    private void barras(Configuration c) {
        if (Build.VERSION.SDK_INT < 30) return;
        WindowInsetsController w = getWindow().getDecorView().getWindowInsetsController();
        if (w == null) return;
        w.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        if (c.orientation == Configuration.ORIENTATION_LANDSCAPE) w.hide(WindowInsets.Type.systemBars()); else w.show(WindowInsets.Type.systemBars());
    }

    @Override
    public void onConfigurationChanged(Configuration c) { super.onConfigurationChanged(c); barras(c); }

    @Override
    protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); if (i.getData() != null) abre(i); }

    @Override
    public void onRequestPermissionsResult(int cod, String[] p, int[] r) {
        super.onRequestPermissionsResult(cod, p, r);
        if (cod != PEDIDO_CAMARA || pedido == null) return;
        dar(pedido);
        pedido = null;
    }

    @Override
    protected void onActivityResult(int cod, int res, Intent d) {
        super.onActivityResult(cod, res, d);
        if (cod != PEDIDO_FOTO || foto == null) return;
        foto.onReceiveValue(res == RESULT_OK && d != null && d.getData() != null ? new Uri[]{d.getData()} : null);
        foto = null;
    }

    @Override
    protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); wv.saveState(b); }

    /** a tecla Voltar não pode tirar ninguém do jogo por engano: só põe a aplicação em segundo plano */
    @Override
    public void onBackPressed() { moveTaskToBack(true); }

    @Override
    protected void onDestroy() { if (wv != null) { wv.destroy(); wv = null; } super.onDestroy(); }
}
