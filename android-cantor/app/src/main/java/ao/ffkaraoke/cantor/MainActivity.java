package ao.ffkaraoke.cantor;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.net.http.SslError;
import android.os.Bundle;
import android.provider.MediaStore;
import android.view.KeyEvent;
import android.webkit.SslErrorHandler;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import androidx.core.content.FileProvider;
import java.io.File;

public class MainActivity extends Activity {
    private static final String URL = "https://ffkaraoke.github.io/ffk-tv/";
    private static final String HOST = "ffkaraoke.github.io";
    private static final int PEDIDO_FOTO = 77;
    private WebView wv;
    private ValueCallback<Uri[]> cb;
    private Uri camUri;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().setStatusBarColor(Color.BLACK);
        wv = new WebView(this);
        wv.setBackgroundColor(Color.BLACK);
        setContentView(wv);
        WebSettings s = wv.getSettings();
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        // sem "; wv" a pagina reconhece que e um telemovel de cantor (e nao uma TV)
        s.setUserAgentString(s.getUserAgentString().replace("; wv", ""));
        wv.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView w, ValueCallback<Uri[]> f, FileChooserParams p) {
                if (cb != null) cb.onReceiveValue(null);
                cb = f;
                Intent pick = new Intent(Intent.ACTION_GET_CONTENT);
                pick.addCategory(Intent.CATEGORY_OPENABLE);
                pick.setType("image/*");
                Intent cam = null;
                try {
                    File dir = new File(getCacheDir(), "fotos");
                    dir.mkdirs();
                    File ph = new File(dir, "f" + System.currentTimeMillis() + ".jpg");
                    camUri = FileProvider.getUriForFile(MainActivity.this, "ao.ffkaraoke.cantor.fp", ph);
                    cam = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
                    cam.putExtra(MediaStore.EXTRA_OUTPUT, camUri);
                    cam.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                } catch (Exception e) {
                    cam = null;
                    camUri = null;
                }
                Intent ch = Intent.createChooser(pick, "Foto");
                if (cam != null) ch.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[]{cam});
                try {
                    startActivityForResult(ch, PEDIDO_FOTO);
                } catch (Exception e) {
                    cb = null;
                    f.onReceiveValue(null);
                    return false;
                }
                return true;
            }
        });
        wv.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (HOST.equals(u.getHost()) || "data".equals(u.getScheme())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { }
                return true;
            }
            @Override
            public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (r.isForMainFrame()) mostraErro(v, "e" + e.getErrorCode() + "|" + e.getDescription());
            }
            @Override
            public void onReceivedSslError(WebView v, SslErrorHandler h, SslError e) {
                h.cancel();
                mostraErro(v, "s" + e.getPrimaryError() + "|SSL");
            }
            private void mostraErro(WebView v, String info) {
                v.loadUrl("file:///android_asset/erro.html#" + Uri.encode(info));
                v.postDelayed(new Runnable() { public void run() { if (wv != null) wv.loadUrl(URL + "?_v=" + System.currentTimeMillis()); } }, 10000);
            }
        });
        if (b == null) abre(getIntent()); else wv.restoreState(b);
    }

    private void abre(Intent in) {
        Uri d = in == null ? null : in.getData();
        if (d != null && HOST.equals(d.getHost())) wv.loadUrl(d.toString());
        else wv.loadUrl(URL + "?_v=" + System.currentTimeMillis());
    }

    @Override
    protected void onNewIntent(Intent in) {
        super.onNewIntent(in);
        setIntent(in);
        if (wv != null) abre(in);
    }

    @Override
    protected void onActivityResult(int code, int res, Intent data) {
        super.onActivityResult(code, res, data);
        if (code != PEDIDO_FOTO) return;
        Uri[] r = null;
        if (res == RESULT_OK) {
            if (data != null && data.getData() != null) r = new Uri[]{data.getData()};
            else if (camUri != null) r = new Uri[]{camUri};
        }
        if (cb != null) cb.onReceiveValue(r);
        cb = null;
    }

    @Override
    protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); wv.saveState(b); }

    @Override
    public boolean onKeyDown(int k, KeyEvent e) {
        if (k == KeyEvent.KEYCODE_BACK && wv != null && wv.canGoBack()) { wv.goBack(); return true; }
        return super.onKeyDown(k, e);
    }

    @Override
    protected void onDestroy() { if (wv != null) { wv.destroy(); wv = null; } super.onDestroy(); }
}
