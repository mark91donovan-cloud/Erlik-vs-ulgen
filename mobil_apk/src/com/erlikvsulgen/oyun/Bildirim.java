package com.erlikvsulgen.oyun;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

/** Oyunun planladığı hatırlatmaları (günlük görev, sezon sonu, günlük kısmet) gösterir. */
public class Bildirim extends BroadcastReceiver {
    static final String KANAL = "evu_hatirlatma";

    @Override
    @SuppressWarnings("deprecation")
    public void onReceive(Context c, Intent i) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        if (Build.VERSION.SDK_INT >= 26 && nm.getNotificationChannel(KANAL) == null) {
            NotificationChannel ch = new NotificationChannel(KANAL, "Hatırlatmalar", NotificationManager.IMPORTANCE_DEFAULT);
            ch.setDescription("Günlük görevler, sezon sonu ve günlük kısmet hatırlatmaları");
            nm.createNotificationChannel(ch);
        }
        Intent ac = new Intent(c, MainActivity.class);
        ac.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pi = PendingIntent.getActivity(c, 0, ac, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, KANAL) : new Notification.Builder(c);
        b.setSmallIcon(R.mipmap.simge)
         .setContentTitle(i.getStringExtra("baslik"))
         .setContentText(i.getStringExtra("metin"))
         .setStyle(new Notification.BigTextStyle().bigText(i.getStringExtra("metin")))
         .setAutoCancel(true)
         .setContentIntent(pi);
        try { nm.notify(i.getIntExtra("no", 1), b.build()); } catch (SecurityException e) { /* izin yok */ }
    }
}
