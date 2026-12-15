package com.ibadahku.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.os.SystemClock;
import android.view.View;
import android.widget.RemoteViews;
import java.util.Calendar;
import org.json.JSONArray;
import org.json.JSONObject;

/** Widget layar utama: waktu sholat berikutnya, hitung mundur, dan jadwal lima waktu. */
public class JadwalWidget extends AppWidgetProvider {

    static final String PREFS = "widget_jadwal";
    static final String KUNCI = "data";
    private static final String AKSI_SEGARKAN = "com.ibadahku.app.WIDGET_SEGARKAN";

    private static final String[] NAMA = {"Subuh", "Dzuhur", "Ashar", "Maghrib", "Isya"};
    private static final int[] ID_KOLOM = {R.id.w_k0, R.id.w_k1, R.id.w_k2, R.id.w_k3, R.id.w_k4};
    private static final int[] ID_NAMA = {R.id.w_n0, R.id.w_n1, R.id.w_n2, R.id.w_n3, R.id.w_n4};
    private static final int[] ID_JAM = {R.id.w_t0, R.id.w_t1, R.id.w_t2, R.id.w_t3, R.id.w_t4};

    private static final int KREM = Color.parseColor("#F6F3EC");
    private static final int REDUP = Color.parseColor("#B4C4B9");

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        perbaruiSemua(context);
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        if (AKSI_SEGARKAN.equals(intent.getAction())) perbaruiSemua(context);
    }

    @Override
    public void onDisabled(Context context) {
        AlarmManager alarm = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarm != null) alarm.cancel(intentSegarkan(context));
    }

    static void perbaruiSemua(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, JadwalWidget.class));
        if (ids.length == 0) return;

        Tampilan tampilan = hitung(context);
        RemoteViews views = bangun(context, tampilan);
        manager.updateAppWidget(ids, views);
        jadwalkanSegarkan(context, tampilan == null ? 0 : tampilan.at);
    }

    private static class Tampilan {
        String lokasi;
        int indeks;
        long at;
        String[] jam;
    }

    /** Mencari waktu sholat pertama setelah sekarang dari jadwal yang disimpan. */
    private static Tampilan hitung(Context context) {
        String mentah = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KUNCI, null);
        if (mentah == null) return null;
        try {
            JSONObject json = new JSONObject(mentah);
            JSONArray hari = json.getJSONArray("hari");
            long sekarang = System.currentTimeMillis();
            for (int i = 0; i < hari.length(); i++) {
                JSONObject h = hari.getJSONObject(i);
                String[] tanggal = h.getString("t").split("-");
                JSONArray w = h.getJSONArray("w");
                String[] jam = new String[NAMA.length];
                long[] at = new long[NAMA.length];
                for (int k = 0; k < NAMA.length; k++) {
                    jam[k] = w.getString(k);
                    String[] hm = jam[k].split(":");
                    Calendar c = Calendar.getInstance();
                    c.clear();
                    c.set(
                        Integer.parseInt(tanggal[0]),
                        Integer.parseInt(tanggal[1]) - 1,
                        Integer.parseInt(tanggal[2]),
                        Integer.parseInt(hm[0]),
                        Integer.parseInt(hm[1]),
                        0
                    );
                    at[k] = c.getTimeInMillis();
                }
                for (int k = 0; k < NAMA.length; k++) {
                    if (at[k] > sekarang) {
                        Tampilan t = new Tampilan();
                        t.lokasi = json.optString("lokasi", "");
                        t.indeks = k;
                        t.at = at[k];
                        t.jam = jam;
                        return t;
                    }
                }
            }
        } catch (Exception e) {
            return null;
        }
        return null;
    }

    private static RemoteViews bangun(Context context, Tampilan t) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_jadwal);

        Intent buka = new Intent(context, MainActivity.class);
        buka.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent ketuk = PendingIntent.getActivity(
            context,
            0,
            buka,
            PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT
        );
        views.setOnClickPendingIntent(R.id.w_root, ketuk);

        if (t == null) {
            views.setTextViewText(R.id.w_lokasi, "Ibadahku");
            views.setTextViewText(R.id.w_nama, "Buka aplikasi");
            views.setTextViewText(R.id.w_jam, "");
            views.setViewVisibility(R.id.w_hitung, View.GONE);
            views.setViewVisibility(R.id.w_daftar, View.GONE);
            return views;
        }

        views.setViewVisibility(R.id.w_hitung, View.VISIBLE);
        views.setViewVisibility(R.id.w_daftar, View.VISIBLE);
        views.setTextViewText(R.id.w_lokasi, t.lokasi.isEmpty() ? "Ibadahku" : t.lokasi);
        views.setTextViewText(R.id.w_nama, NAMA[t.indeks]);
        views.setTextViewText(R.id.w_jam, t.jam[t.indeks]);

        long sisa = t.at - System.currentTimeMillis();
        views.setChronometerCountDown(R.id.w_hitung, true);
        views.setChronometer(R.id.w_hitung, SystemClock.elapsedRealtime() + sisa, null, true);

        for (int k = 0; k < NAMA.length; k++) {
            boolean sorot = k == t.indeks;
            views.setTextViewText(ID_NAMA[k], NAMA[k]);
            views.setTextViewText(ID_JAM[k], t.jam[k]);
            views.setTextColor(ID_NAMA[k], sorot ? KREM : REDUP);
            views.setTextColor(ID_JAM[k], sorot ? KREM : REDUP);
            views.setInt(ID_KOLOM[k], "setBackgroundResource", sorot ? R.drawable.widget_sorot : 0);
        }
        return views;
    }

    private static PendingIntent intentSegarkan(Context context) {
        Intent intent = new Intent(context, JadwalWidget.class).setAction(AKSI_SEGARKAN);
        return PendingIntent.getBroadcast(
            context,
            1,
            intent,
            PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT
        );
    }

    /** Widget disegarkan tepat saat waktu sholat berikutnya masuk. */
    private static void jadwalkanSegarkan(Context context, long at) {
        AlarmManager alarm = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarm == null) return;
        PendingIntent intent = intentSegarkan(context);
        if (at <= 0) {
            alarm.cancel(intent);
            return;
        }
        long saat = at + 1000;
        try {
            alarm.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, saat, intent);
        } catch (SecurityException e) {
            alarm.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, saat, intent);
        }
    }
}
