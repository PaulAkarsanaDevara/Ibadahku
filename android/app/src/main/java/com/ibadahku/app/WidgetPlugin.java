package com.ibadahku.app;

import android.content.Context;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Menerima jadwal dari aplikasi web dan menyimpannya untuk widget layar utama. */
@CapacitorPlugin(name = "WidgetJadwal")
public class WidgetPlugin extends Plugin {

    @PluginMethod
    public void simpan(PluginCall call) {
        String data = call.getString("data");
        if (data == null) {
            call.reject("Data jadwal kosong");
            return;
        }
        Context context = getContext();
        context
            .getSharedPreferences(JadwalWidget.PREFS, Context.MODE_PRIVATE)
            .edit()
            .putString(JadwalWidget.KUNCI, data)
            .apply();
        JadwalWidget.perbaruiSemua(context);
        call.resolve();
    }
}
