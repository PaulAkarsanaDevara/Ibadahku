package com.ibadahku.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import androidx.core.app.NotificationCompat;

/** Layanan latar depan yang memutar adzan sampai selesai atau dihentikan pengguna. */
public class AdzanService extends Service {

    public static final String AKSI_HENTIKAN = "com.ibadahku.app.HENTIKAN_ADZAN";
    private static final String KANAL = "adzan-native";
    private static final int ID_NOTIF = 7001;

    private MediaPlayer pemutar;
    private PowerManager.WakeLock kunci;
    private AudioManager audio;
    private AudioFocusRequest fokus;

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && AKSI_HENTIKAN.equals(intent.getAction())) {
            berhenti();
            return START_NOT_STICKY;
        }
        boolean subuh = intent != null && intent.getBooleanExtra("subuh", false);
        String judul = intent != null ? intent.getStringExtra("judul") : null;
        String body = intent != null ? intent.getStringExtra("body") : null;

        Notification notif = buatNotif(judul == null ? "Waktu sholat" : judul, body == null ? "" : body);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(ID_NOTIF, notif, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        } else {
            startForeground(ID_NOTIF, notif);
        }
        putar(subuh);
        return START_NOT_STICKY;
    }

    private Notification buatNotif(String judul, String body) {
        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && nm.getNotificationChannel(KANAL) == null) {
            NotificationChannel k = new NotificationChannel(KANAL, "Adzan", NotificationManager.IMPORTANCE_HIGH);
            k.setDescription("Adzan yang sedang diputar");
            k.setSound(null, null);
            k.enableVibration(false);
            nm.createNotificationChannel(k);
        }
        int flagPi = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        PendingIntent buka = PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class), flagPi);
        PendingIntent hentikan = PendingIntent.getService(
            this, 1, new Intent(this, AdzanService.class).setAction(AKSI_HENTIKAN), flagPi);
        return new NotificationCompat.Builder(this, KANAL)
            .setSmallIcon(R.drawable.ic_stat_ibadahku)
            .setContentTitle(judul)
            .setContentText(body)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setOngoing(true)
            .setContentIntent(buka)
            .setDeleteIntent(hentikan)
            .addAction(0, "Hentikan adzan", hentikan)
            .build();
    }

    private void putar(boolean subuh) {
        lepas();
        PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
        kunci = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "ibadahku:adzan");
        kunci.acquire(10 * 60 * 1000L);

        AudioAttributes atribut = new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ALARM)
            .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
            .build();
        audio = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            fokus = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)
                .setAudioAttributes(atribut)
                .build();
            audio.requestAudioFocus(fokus);
        }
        try {
            pemutar = MediaPlayer.create(this, subuh ? R.raw.adzan_subuh : R.raw.adzan, atribut, audio.generateAudioSessionId());
            if (pemutar == null) {
                berhenti();
                return;
            }
            pemutar.setOnCompletionListener(mp -> berhenti());
            pemutar.setOnErrorListener((mp, what, extra) -> {
                berhenti();
                return true;
            });
            pemutar.start();
        } catch (Exception e) {
            berhenti();
        }
    }

    private void lepas() {
        if (pemutar != null) {
            try {
                pemutar.release();
            } catch (Exception ignored) {}
            pemutar = null;
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && audio != null && fokus != null) {
            audio.abandonAudioFocusRequest(fokus);
            fokus = null;
        }
        if (kunci != null && kunci.isHeld()) kunci.release();
        kunci = null;
    }

    private void berhenti() {
        lepas();
        stopForeground(true);
        stopSelf();
    }

    @Override
    public void onDestroy() {
        lepas();
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
