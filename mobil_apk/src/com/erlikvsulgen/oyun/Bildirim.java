package com.erlikvsulgen.oyun;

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

/** Oyunun planladığı hatırlatmaları (günlük görev, sezon sonu, günlük kısmet) gösterir. */
public class Bildirim extends BroadcastReceiver {
    static final String KANAL = "evu_hatirlatma";
    static final String KANAL_SESLI = "evu_hatirlatma_ses1";

    @Override
    @SuppressWarnings("deprecation")
    public void onReceive(Context c, Intent i) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        // Özel melodi: res/raw/bildirim.mp3 (ya da .ogg) varsa kullanılır, yoksa telefonun varsayılan sesi çalar.
        // Android kanal sesini sonradan değiştirmez; bu yüzden melodili kanalın adı ayrıdır. Melodi değişirse KANAL_SESLI adını artır.
        int ham = c.getResources().getIdentifier("bildirim", "raw", c.getPackageName());
        Uri ses = ham == 0 ? null : Uri.parse("android.resource://" + c.getPackageName() + "/" + ham);
        String kanal = ses == null ? KANAL : KANAL_SESLI;
        if (Build.VERSION.SDK_INT >= 26 && nm.getNotificationChannel(kanal) == null) {
            if (ses != null) nm.deleteNotificationChannel(KANAL);
            NotificationChannel ch = new NotificationChannel(kanal, "Hatırlatmalar", NotificationManager.IMPORTANCE_DEFAULT);
            ch.setDescription("Günlük görevler, sezon sonu ve günlük kısmet hatırlatmaları");
            if (ses != null) ch.setSound(ses, new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
            nm.createNotificationChannel(ch);
        }
        Intent ac = new Intent(c, MainActivity.class);
        ac.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pi = PendingIntent.getActivity(c, 0, ac, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, kanal) : new Notification.Builder(c);
        if (ses != null && Build.VERSION.SDK_INT < 26) b.setSound(ses);
        b.setSmallIcon(R.mipmap.simge)
         .setContentTitle(i.getStringExtra("baslik"))
         .setContentText(i.getStringExtra("metin"))
         .setStyle(new Notification.BigTextStyle().bigText(i.getStringExtra("metin")))
         .setAutoCancel(true)
         .setContentIntent(pi);
        try { nm.notify(i.getIntExtra("no", 1), b.build()); } catch (SecurityException e) { /* izin yok */ }
    }
}
