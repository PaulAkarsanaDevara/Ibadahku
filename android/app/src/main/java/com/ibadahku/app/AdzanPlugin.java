package com.ibadahku.app;

import android.app.AlarmManager;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Jembatan aplikasi web ke alarm dan pemutar adzan native. */
@CapacitorPlugin(name = "AdzanNative")
public class AdzanPlugin extends Plugin {

    @PluginMethod
    public void jadwalkan(PluginCall call) {
        JSArray items = call.getArray("items");
        if (items == null) {
            call.reject("Daftar jadwal kosong");
            return;
        }
        AdzanJadwal.simpanDanPasang(getContext(), items.toString());
        call.resolve();
    }

    @PluginMethod
    public void tes(PluginCall call) {
        Intent layanan = new Intent(getContext(), AdzanService.class)
            .putExtra("subuh", Boolean.TRUE.equals(call.getBoolean("subuh", false)))
            .putExtra("judul", "Tes adzan")
            .putExtra("body", "Beginilah adzan akan berbunyi saat waktu sholat tiba.");
        ContextCompat.startForegroundService(getContext(), layanan);
        call.resolve();
    }

    @PluginMethod
    public void hentikan(PluginCall call) {
        getContext().startService(new Intent(getContext(), AdzanService.class).setAction(AdzanService.AKSI_HENTIKAN));
        call.resolve();
    }

    @PluginMethod
    public void status(PluginCall call) {
        Context c = getContext();
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        boolean tepat = Build.VERSION.SDK_INT < Build.VERSION_CODES.S || am.canScheduleExactAlarms();
        android.os.PowerManager pm = (android.os.PowerManager) c.getSystemService(Context.POWER_SERVICE);
        boolean hemat = Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && !pm.isIgnoringBatteryOptimizations(c.getPackageName());
        JSObject r = new JSObject();
        r.put("alarmTepat", tepat);
        r.put("dibatasiBaterai", hemat);
        call.resolve(r);
    }

    @PluginMethod
    public void bukaPengaturanAlarm(PluginCall call) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            mulai(new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, Uri.parse("package:" + getContext().getPackageName())));
        }
        call.resolve();
    }

    @PluginMethod
    public void bukaPengaturanBaterai(PluginCall call) {
        Intent minta = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + getContext().getPackageName()));
        if (!mulai(minta)) mulai(new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS));
        call.resolve();
    }

    private boolean mulai(Intent intent) {
        try {
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);
            return true;
        } catch (Exception e) {
            return false;
        }
    }
}
