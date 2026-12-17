package com.ibadahku.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Memasang ulang alarm adzan setelah HP menyala, aplikasi diperbarui, atau jam berubah. */
public class AdzanBootReceiver extends BroadcastReceiver {

    @Override
    public void onReceive(Context context, Intent intent) {
        AdzanJadwal.pasangDariPenyimpanan(context);
    }
}
