package com.erlikvsulgen.oyun;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Oyunun planladığı hatırlatmalar. Plan telefonda saklanır: telefon yeniden başlayınca ya da oyun güncellenince
 * Android bütün alarmları siler, o zaman plan buradan yeniden kurulur.
 */
public class Bildirim extends BroadcastReceiver {
    static final String KANAL = "evu_hatirlatma_ses1";
    static final String KANAL_SAVAS = "evu_savas_ses1";   // boy savaşları: ekranın üstünden iner
    static final int EN_COK = 40, DENEME = 50;
    static final long GEC = 3 * 3600000L;                 // telefon kapalıyken kaçan hatırlatma en çok 3 saat sonra gösterilir

    static NotificationManager nm(Context c) { return (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE); }

    static boolean acik(Context c) {
        NotificationManager nm = nm(c);
        return nm != null && nm.areNotificationsEnabled();
    }

    static PendingIntent alarm(Context c, int no, String baslik, String metin, boolean savas, int bayrak) {
        Intent i = new Intent(c, Bildirim.class);
        i.putExtra("no", no);
        i.putExtra("baslik", baslik);
        i.putExtra("metin", metin);
        i.putExtra("savas", savas);
        return PendingIntent.getBroadcast(c, no, i, bayrak | PendingIntent.FLAG_IMMUTABLE);
    }

    static void planla(Context c, String json) {
        c.getSharedPreferences("bildirim", Context.MODE_PRIVATE).edit().putString("plan", json).apply();
        kur(c, json, false);
    }

    static void kur(Context c, String json, boolean gecikenler) {
        try {
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            if (am == null) return;
            for (int no = 1; no <= EN_COK; no++) {
                PendingIntent pi = alarm(c, no, null, null, false, PendingIntent.FLAG_NO_CREATE);
                if (pi != null) { am.cancel(pi); pi.cancel(); }
            }
            JSONArray a = new JSONArray(json);
            long simdi = System.currentTimeMillis();
            for (int k = 0; k < a.length(); k++) {
                JSONObject o = a.getJSONObject(k);
                long t = o.getLong("zaman");
                int no = o.getInt("no");
                if (no < 1 || no > EN_COK) continue;
                String b = o.getString("baslik"), m = o.getString("metin");
                boolean s = o.optBoolean("savas", false);
                if (t > simdi) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, alarm(c, no, b, m, s, PendingIntent.FLAG_UPDATE_CURRENT));
                else if (gecikenler && simdi - t < GEC && t > son(c)) goster(c, no, b, m, s);
            }
        } catch (Exception e) { /* planlanamadı */ }
    }

    /** Oyunun dili: sayfa açılışta bildirir (EVUAndroid.dil); bildirmediyse telefonun dili */
    static String t(Context c, String tr, String en, String ru, String es, String de) {
        String d = c.getSharedPreferences("bildirim", Context.MODE_PRIVATE).getString("dil", null);
        if (d == null) d = java.util.Locale.getDefault().getLanguage();
        return "tr".equals(d) ? tr : "ru".equals(d) ? ru : "es".equals(d) ? es : "de".equals(d) ? de : en;
    }

    static long son(Context c) { return c.getSharedPreferences("bildirim", Context.MODE_PRIVATE).getLong("son", 0); }

    static void dene(Context c) {
        goster(c, DENEME, t(c, "Bildirimler çalışıyor", "Notifications work", "Уведомления работают", "Las notificaciones funcionan", "Mitteilungen funktionieren"), t(c, "Bir dakika içinde ikinci bir deneme daha gelecek. Oyunu kapatıp bekleyebilirsin.", "A second test arrives within a minute. You can close the game and wait.", "Через минуту придёт второе. Можно закрыть игру и подождать.", "En un minuto llega una segunda prueba. Puedes cerrar el juego y esperar.", "In einer Minute kommt eine zweite. Du kannst das Spiel schließen und warten."), false);
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am != null) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, System.currentTimeMillis() + 60000,
                alarm(c, DENEME + 1, t(c, "Zamanlı bildirim de çalışıyor", "Timed notifications work too", "Уведомления по времени тоже работают", "Las programadas también funcionan", "Auch geplante Mitteilungen funktionieren"), t(c, "Oyun kapalıyken de hatırlatmalar gelecek.", "Reminders will arrive even when the game is closed.", "Напоминания придут, даже когда игра закрыта.", "Los avisos llegarán aunque el juego esté cerrado.", "Erinnerungen kommen auch bei geschlossenem Spiel."), false, PendingIntent.FLAG_UPDATE_CURRENT));
    }

    @Override
    public void onReceive(Context c, Intent i) {
        String e = i.getAction();
        if (Intent.ACTION_BOOT_COMPLETED.equals(e) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(e)) {
            kur(c, c.getSharedPreferences("bildirim", Context.MODE_PRIVATE).getString("plan", "[]"), true);
            return;
        }
        if (i.getStringExtra("baslik") == null) return;
        goster(c, i.getIntExtra("no", 1), i.getStringExtra("baslik"), i.getStringExtra("metin"), i.getBooleanExtra("savas", false));
    }

    @SuppressWarnings("deprecation")
    static void goster(Context c, int no, String baslik, String metin, boolean savas) {
        NotificationManager nm = nm(c);
        if (nm == null) return;
        // Ses: res/raw/bildirim.mp3. Android kanal sesini sonradan değiştirmez; ses değişirse kanal adlarını artır.
        Uri ses = Uri.parse("android.resource://" + c.getPackageName() + "/" + R.raw.bildirim);
        String kanal = savas ? KANAL_SAVAS : KANAL;
        if (Build.VERSION.SDK_INT >= 26) { // kanal varsa yalnız adı ve açıklaması yenilenir (dil değişmiş olabilir)
            NotificationChannel ch = new NotificationChannel(kanal, savas ? t(c, "Boy savaşları", "Clan wars", "Войны кланов", "Guerra de clanes", "Clankriege") : t(c, "Hatırlatmalar", "Reminders", "Напоминания", "Avisos", "Erinnerungen"),
                    savas ? NotificationManager.IMPORTANCE_HIGH : NotificationManager.IMPORTANCE_DEFAULT);
            ch.setDescription(savas ? t(c, "Akın, savunma ve kuşatma haberleri", "News of raids, defenses and sieges", "Новости о набегах, обороне и осадах", "Noticias de incursiones, defensas y asedios", "Neues zu Raubzügen, Verteidigung und Belagerungen")
                    : t(c, "Günlük sandık, kısmet ve sezon sonu hatırlatmaları", "Reminders for daily chests, kısmet and season end", "Сундуки дня, удача и конец сезона", "Cofres diarios, kısmet y fin de temporada", "Tagestruhen, Kısmet und Saisonende"));
            ch.setSound(ses, new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
            nm.createNotificationChannel(ch);
        }
        Intent ac = new Intent(c, MainActivity.class);
        ac.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pi = PendingIntent.getActivity(c, 0, ac, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, kanal) : new Notification.Builder(c);
        if (Build.VERSION.SDK_INT < 26) {
            b.setSound(ses);
            if (savas) b.setPriority(Notification.PRIORITY_HIGH);
        }
        b.setSmallIcon(R.drawable.bildirim)
         .setColor(0xFFB5601A)
         .setContentTitle(baslik)
         .setContentText(metin)
         .setStyle(new Notification.BigTextStyle().bigText(metin))
         .setWhen(System.currentTimeMillis())
         .setShowWhen(true)
         .setAutoCancel(true)
         .setContentIntent(pi);
        try {
            nm.notify(no, b.build());
            c.getSharedPreferences("bildirim", Context.MODE_PRIVATE).edit().putLong("son", System.currentTimeMillis()).apply();
        } catch (SecurityException e) { /* izin yok */ }
    }
}
