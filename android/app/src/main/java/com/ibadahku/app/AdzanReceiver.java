package com.ibadahku.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import androidx.core.content.ContextCompat;

/** Menerima alarm waktu sholat lalu menyalakan layanan pemutar adzan. */
public class AdzanReceiver extends BroadcastReceiver {

    @Override
    public void onReceive(Context context, Intent intent) {
        Intent layanan = new Intent(context, AdzanService.class)
            .putExtra("subuh", intent.getBooleanExtra("subuh", false))
            .putExtra("judul", intent.getStringExtra("judul"))
            .putExtra("body", intent.getStringExtra("body"));
        ContextCompat.startForegroundService(context, layanan);
    }
}
