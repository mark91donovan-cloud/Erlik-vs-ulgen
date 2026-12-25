package com.erlikvsulgen.oyun;

import android.app.Activity;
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
        // Android 16 hedefinde geri tuşu onBackPressed'i çağırmaz; Android 13 ve üstünde bu yoldan gelir
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, new android.window.OnBackInvokedCallback() {
            public void onBackInvoked() { onBackPressed(); }
        });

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
                    startActivityForResult(Intent.createChooser(i, Bildirim.t(MainActivity.this, "Kayıt dosyasını seç", "Choose the save file", "Выбери файл сохранения", "Elige el archivo de guardado", "Speicherdatei wählen")), DOSYA_SEC);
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
        // bildirim açık mı? (izin verilmiş ve telefon ayarlarından kapatılmamış)
        @JavascriptInterface
        public boolean bildirimIzni() { return Bildirim.acik(MainActivity.this); }
        @JavascriptInterface
        public void bildirimIzniIste() {
            if (Build.VERSION.SDK_INT < 33) return;
            runOnUiThread(new Runnable() { public void run() {
                try { requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 77); } catch (Exception e) {}
            } });
        }
        // telefonun bu oyuna ait bildirim ayarları (izin iki kez reddedilince Android bir daha sormaz)
        @JavascriptInterface
        public void bildirimAyar() {
            runOnUiThread(new Runnable() { public void run() {
                try {
                    Intent i = new Intent(Build.VERSION.SDK_INT >= 26 ? "android.settings.APP_NOTIFICATION_SETTINGS" : "android.settings.APPLICATION_DETAILS_SETTINGS");
                    if (Build.VERSION.SDK_INT >= 26) i.putExtra("android.provider.extra.APP_PACKAGE", getPackageName());
                    else i.setData(Uri.parse("package:" + getPackageName()));
                    startActivity(i);
                } catch (Exception e) {}
            } });
        }
        // deneme: biri hemen, biri 1 dakika sonra (ikincisi planlama yolunu da sınar)
        // oyunun seçili dili (tr/en/ru/es/de): bildirim denemesi, kanal adları ve kısa mesajlar buna uyar
        @JavascriptInterface
        public void dil(String d) { getSharedPreferences("bildirim", MODE_PRIVATE).edit().putString("dil", d).apply(); }
        @JavascriptInterface
        public void bildirimDene() { Bildirim.dene(MainActivity.this); }
        // oyunun verdiği listeye göre hatırlatmaları planlar: [{no, zaman(ms), baslik, metin, savas}]; önceki planlar silinir
        @JavascriptInterface
        public void bildirimPlanla(String json) { Bildirim.planla(MainActivity.this, json); }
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
                    mesaj = Bildirim.t(MainActivity.this, "Kayıt İndirilenler klasörüne yazıldı: ", "Save written to the Downloads folder: ", "Сохранено в папку «Загрузки»: ", "Guardado en la carpeta Descargas: ", "Im Ordner Downloads gespeichert: ") + ad;
                } else {
                    File f = new File(getExternalFilesDir(null), ad);
                    FileOutputStream o = new FileOutputStream(f);
                    o.write(veri);
                    o.close();
                    mesaj = Bildirim.t(MainActivity.this, "Kayıt yazıldı: ", "Save written: ", "Сохранено: ", "Guardado: ", "Gespeichert: ") + f.getAbsolutePath();
                }
            } catch (Exception e) {
                mesaj = Bildirim.t(MainActivity.this, "Kayıt dosyası yazılamadı", "The save file could not be written", "Не удалось записать файл сохранения", "No se pudo escribir el archivo de guardado", "Die Speicherdatei konnte nicht geschrieben werden");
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
                    Toast.makeText(MainActivity.this, Bildirim.t(MainActivity.this, "Çıkmak için tekrar bas", "Press again to exit", "Нажми ещё раз, чтобы выйти", "Pulsa otra vez para salir", "Zum Beenden erneut drücken"), Toast.LENGTH_SHORT).show();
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
