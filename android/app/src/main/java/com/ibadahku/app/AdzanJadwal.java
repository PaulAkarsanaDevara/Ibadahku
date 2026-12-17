package com.ibadahku.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import org.json.JSONArray;
import org.json.JSONObject;

/** Menyimpan jadwal adzan dan memasang alarm tepat untuk tiap waktunya. */
public final class AdzanJadwal {

    private static final String PREFS = "adzan_native";
    private static final String KUNCI = "jadwal";

    private AdzanJadwal() {}

    public static void simpanDanPasang(Context context, String json) {
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString(KUNCI, json).apply();
        pasangDariPenyimpanan(context);
    }

    public static void pasangDariPenyimpanan(Context context) {
        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        String json = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KUNCI, "[]");
        try {
            JSONArray lama = new JSONArray(context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("terpasang", "[]"));
            for (int i = 0; i < lama.length(); i++) am.cancel(intentAlarm(context, lama.getInt(i), null));

            JSONArray daftar = new JSONArray(json);
            JSONArray terpasang = new JSONArray();
            long sekarang = System.currentTimeMillis();
            boolean tepat = Build.VERSION.SDK_INT < Build.VERSION_CODES.S || am.canScheduleExactAlarms();
            for (int i = 0; i < daftar.length(); i++) {
                JSONObject o = daftar.getJSONObject(i);
                long at = o.getLong("at");
                if (at <= sekarang) continue;
                int id = o.getInt("id");
                PendingIntent pi = intentAlarm(context, id, o);
                if (tepat) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
                else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
                terpasang.put(id);
            }
            context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString("terpasang", terpasang.toString()).apply();
        } catch (Exception e) {
            // Data rusak dibiarkan; jadwal baru dari aplikasi akan menimpanya
        }
    }

    private static PendingIntent intentAlarm(Context context, int id, JSONObject o) throws Exception {
        Intent intent = new Intent(context, AdzanReceiver.class).setAction("com.ibadahku.app.ADZAN_" + id);
        if (o != null) {
            intent.putExtra("subuh", o.optBoolean("subuh"));
            intent.putExtra("judul", o.optString("judul"));
            intent.putExtra("body", o.optString("body"));
        }
        return PendingIntent.getBroadcast(context, id, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
}
