package com.erlikvsulgen.oyun;

import android.app.Activity;
import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.pm.PackageManager;
import org.json.JSONArray;
import org.json.JSONObject;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.NetworkInfo;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.provider.MediaStore;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

/**
 * Erlik vs Ülgen - Android kabuğu.
 * Oyun, APK içindeki assets/oyun/index.html dosyasından tam ekran bir WebView'da açılır.
 * Videolar, müzikler ve sesler assets/oyun/video, muzik, ses klasörlerindedir.
 * İlerleme WebView'ın kendi deposunda (localStorage) telefonda saklanır.
 */
public class MainActivity extends Activity {
    private static final int DOSYA_SEC = 41;
    private WebView w;
    private ValueCallback<Uri[]> dosyaCb;
    private long sonGeri = 0;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN | WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }
        w = new WebView(this);
        w.setBackgroundColor(0xFF0D0A12);
        setContentView(w);
        tamEkran();

        WebSettings s = w.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(true);
        s.setAllowFileAccessFromFileURLs(true);
        s.setAllowUniversalAccessFromFileURLs(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);              // telefonun yazı boyutu ayarı oyun düzenini bozmasın
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);

        w.addJavascriptInterface(new Kopru(), "EVUAndroid");
        w.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, String url) {
                return !url.startsWith("file:");
            }
        });
        w.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (dosyaCb != null) dosyaCb.onReceiveValue(null);
                dosyaCb = cb;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("*/*");
                try {
                    startActivityForResult(Intent.createChooser(i, "Kayıt dosyasını seç"), DOSYA_SEC);
                } catch (Exception e) {
                    dosyaCb = null;
                    return false;
                }
                return true;
            }
        });

        if (b != null) w.restoreState(b);
        else w.loadUrl("file:///android_asset/oyun/index.html");
    }

    /** Oyun sayfasının çağırdığı köprü */
    private class Kopru {
        // bildirim izni (Android 13+ için çalışma anında istenir)
        @JavascriptInterface
        public boolean bildirimIzni() {
            if (Build.VERSION.SDK_INT < 33) return true;
            return checkSelfPermission("android.permission.POST_NOTIFICATIONS") == PackageManager.PERMISSION_GRANTED;
        }
        @JavascriptInterface
        public void bildirimIzniIste() {
            if (Build.VERSION.SDK_INT < 33) return;
            runOnUiThread(new Runnable() { public void run() {
                try { requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 77); } catch (Exception e) {}
            } });
        }
        // oyunun verdiği listeye göre hatırlatmaları planlar: [{no, zaman(ms), baslik, metin}]; önceki planlar silinir
        @JavascriptInterface
        public void bildirimPlanla(String json) {
            try {
                AlarmManager am = (AlarmManager) getSystemService(Context.ALARM_SERVICE);
                if (am == null) return;
                for (int no = 1; no <= 8; no++) {
                    Intent i = new Intent(MainActivity.this, Bildirim.class);
                    PendingIntent pi = PendingIntent.getBroadcast(MainActivity.this, no, i, PendingIntent.FLAG_NO_CREATE | PendingIntent.FLAG_IMMUTABLE);
                    if (pi != null) { am.cancel(pi); pi.cancel(); }
                }
                JSONArray a = new JSONArray(json);
                long simdi = System.currentTimeMillis();
                for (int k = 0; k < a.length(); k++) {
                    JSONObject o = a.getJSONObject(k);
                    long t = o.getLong("zaman");
                    if (t <= simdi) continue;
                    int no = o.getInt("no");
                    Intent i = new Intent(MainActivity.this, Bildirim.class);
                    i.putExtra("no", no);
                    i.putExtra("baslik", o.getString("baslik"));
                    i.putExtra("metin", o.getString("metin"));
                    PendingIntent pi = PendingIntent.getBroadcast(MainActivity.this, no, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                    am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, pi);
                }
            } catch (Exception e) { /* planlanamadı */ }
        }
        // internet bağlantısı var mı? (WebView'de navigator.onLine hep true döner)
        @JavascriptInterface
        public boolean cevrimici() {
            try {
                ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
                if (cm == null) return true;
                if (Build.VERSION.SDK_INT >= 23) {
                    Network n = cm.getActiveNetwork();
                    if (n == null) return false;
                    NetworkCapabilities c = cm.getNetworkCapabilities(n);
                    return c != null && c.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET);
                }
                NetworkInfo ni = cm.getActiveNetworkInfo();
                return ni != null && ni.isConnected();
            } catch (Exception e) { return true; }
        }
        @JavascriptInterface
        public void kapat() {
            runOnUiThread(new Runnable() { public void run() { finish(); } });
        }

        /** Titreşim: "55" ya da "70,50,110" (ms; titreşim, ara, titreşim...). Başta g = güçlü, h = hafif. */
        @JavascriptInterface
        @SuppressWarnings("deprecation")
        public void titre(String desen) {
            try {
                Vibrator v = (Vibrator) getSystemService(VIBRATOR_SERVICE);
                if (v == null || !v.hasVibrator()) return;
                int guc = VibrationEffect.DEFAULT_AMPLITUDE;
                if (desen.startsWith("g")) { guc = 255; desen = desen.substring(1); }
                else if (desen.startsWith("h")) { guc = 70; desen = desen.substring(1); }
                String[] p = desen.split(",");
                long[] d = new long[p.length + 1];
                int[] a = new int[p.length + 1];
                d[0] = 0; a[0] = 0;
                for (int i = 0; i < p.length; i++) {
                    d[i + 1] = Math.max(1, Math.min(1000, Long.parseLong(p[i].trim())));
                    a[i + 1] = (i % 2 == 0) ? guc : 0;   // titreşim, ara, titreşim...
                }
                if (Build.VERSION.SDK_INT >= 26) {
                    boolean genlik = v.hasAmplitudeControl();
                    if (d.length == 2) v.vibrate(VibrationEffect.createOneShot(d[1], genlik ? guc : VibrationEffect.DEFAULT_AMPLITUDE));
                    else if (genlik) {
                        for (int i = 1; i < a.length; i++) if (a[i] == VibrationEffect.DEFAULT_AMPLITUDE) a[i] = 180;
                        v.vibrate(VibrationEffect.createWaveform(d, a, -1));
                    } else v.vibrate(VibrationEffect.createWaveform(d, -1));
                } else v.vibrate(d, -1);
            } catch (Exception e) { }
        }

        @JavascriptInterface
        public void kaydet(final String ad, final String icerik) {
            String mesaj;
            try {
                byte[] veri = icerik.getBytes("UTF-8");
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues cv = new ContentValues();
                    cv.put(MediaStore.MediaColumns.DISPLAY_NAME, ad);
                    cv.put(MediaStore.MediaColumns.MIME_TYPE, "application/json");
                    cv.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                    Uri u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);
                    OutputStream o = getContentResolver().openOutputStream(u);
                    o.write(veri);
                    o.close();
                    mesaj = "Kayıt İndirilenler klasörüne yazıldı: " + ad;
                } else {
                    File f = new File(getExternalFilesDir(null), ad);
                    FileOutputStream o = new FileOutputStream(f);
                    o.write(veri);
                    o.close();
                    mesaj = "Kayıt yazıldı: " + f.getAbsolutePath();
                }
            } catch (Exception e) {
                mesaj = "Kayıt dosyası yazılamadı";
            }
            final String m = mesaj;
            runOnUiThread(new Runnable() { public void run() { Toast.makeText(MainActivity.this, m, Toast.LENGTH_LONG).show(); } });
        }
    }

    @Override
    protected void onActivityResult(int istek, int sonuc, Intent veri) {
        if (istek == DOSYA_SEC && dosyaCb != null) {
            Uri[] r = null;
            if (sonuc == RESULT_OK && veri != null && veri.getData() != null) r = new Uri[]{veri.getData()};
            dosyaCb.onReceiveValue(r);
            dosyaCb = null;
            return;
        }
        super.onActivityResult(istek, sonuc, veri);
    }

    /** Geri tuşu: oyundaki Esc gibi davranır; ana menüde iki kez basınca çıkar */
    @Override
    public void onBackPressed() {
        w.evaluateJavascript("window.__evuGeri?__evuGeri():'0'", new ValueCallback<String>() {
            public void onReceiveValue(String v) {
                if ("\"1\"".equals(v)) return;
                long t = System.currentTimeMillis();
                if (t - sonGeri < 2000) finish();
                else {
                    sonGeri = t;
                    Toast.makeText(MainActivity.this, "Çıkmak için tekrar bas", Toast.LENGTH_SHORT).show();
                }
            }
        });
    }

    @SuppressWarnings("deprecation")
    private void tamEkran() {
        w.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                | View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
    }

    @Override
    public void onWindowFocusChanged(boolean odak) {
        super.onWindowFocusChanged(odak);
        if (odak) tamEkran();
    }

    @Override
    protected void onPause() {
        // uygulamadan çıkınca müzik ve sesler dursun
        w.evaluateJavascript("window.__evuDur&&__evuDur(true)", null);
        w.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        w.onResume();
        w.evaluateJavascript("window.__evuDur&&__evuDur(false)", null);
        tamEkran();
    }

    @Override
    protected void onSaveInstanceState(Bundle b) {
        super.onSaveInstanceState(b);
        w.saveState(b);
    }

    @Override
    protected void onDestroy() {
        if (w != null) w.destroy();
        super.onDestroy();
    }
}
