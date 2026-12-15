package com.ibadahku.app;

import android.content.Context;
import android.hardware.GeomagneticField;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Arah hadap perangkat dari sensor rotation vector (gabungan magnetometer, akselerometer,
 * dan giroskop), sudah dikoreksi ke utara sejati. Lebih stabil daripada DeviceOrientation di WebView.
 */
@CapacitorPlugin(name = "Kompas")
public class KompasPlugin extends Plugin implements SensorEventListener {

    private static final long JEDA_KIRIM_MS = 50;
    // Di atas ini layar menghadap langit atau tanah, jadi arah dibaca dari bagian atas HP
    private static final float AMBANG_DATAR = 0.75f;

    private SensorManager sensorManager;
    private Sensor sensor;
    private boolean aktif = false;
    private boolean terpasang = false;
    private float deklinasi = 0f;
    private long terakhirKirim = 0;

    private final float[] vektor = new float[4];
    private final float[] matriks = new float[9];

    @PluginMethod
    public void mulai(PluginCall call) {
        if (sensorManager == null) {
            sensorManager = (SensorManager) getContext().getSystemService(Context.SENSOR_SERVICE);
        }
        sensor = sensorManager == null ? null : sensorManager.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR);
        JSObject hasil = new JSObject();
        if (sensor == null) {
            hasil.put("tersedia", false);
            call.resolve(hasil);
            return;
        }

        Double lat = call.getDouble("lat");
        Double lng = call.getDouble("lng");
        deklinasi = 0f;
        if (lat != null && lng != null) {
            deklinasi = new GeomagneticField(lat.floatValue(), lng.floatValue(), 0f, System.currentTimeMillis()).getDeclination();
        }

        aktif = true;
        pasang();
        hasil.put("tersedia", true);
        call.resolve(hasil);
    }

    @PluginMethod
    public void henti(PluginCall call) {
        aktif = false;
        lepas();
        call.resolve();
    }

    private void pasang() {
        if (terpasang || sensorManager == null || sensor == null) return;
        terpasang = sensorManager.registerListener(this, sensor, SensorManager.SENSOR_DELAY_GAME);
    }

    private void lepas() {
        if (!terpasang || sensorManager == null) return;
        sensorManager.unregisterListener(this);
        terpasang = false;
    }

    @Override
    protected void handleOnPause() {
        lepas();
    }

    @Override
    protected void handleOnResume() {
        if (aktif) pasang();
    }

    @Override
    protected void handleOnDestroy() {
        aktif = false;
        lepas();
    }

    @Override
    public void onSensorChanged(SensorEvent event) {
        long sekarang = System.currentTimeMillis();
        if (sekarang - terakhirKirim < JEDA_KIRIM_MS) return;
        terakhirKirim = sekarang;

        // Sebagian perangkat mengirim lima nilai, sedangkan yang dibutuhkan hanya empat
        System.arraycopy(event.values, 0, vektor, 0, Math.min(event.values.length, 4));
        SensorManager.getRotationMatrixFromVector(matriks, vektor);

        // Matriks memetakan sumbu HP ke (timur, utara, atas)
        double timur;
        double utara;
        if (Math.abs(matriks[8]) > AMBANG_DATAR) {
            timur = matriks[1];
            utara = matriks[4];
        } else {
            timur = -matriks[2];
            utara = -matriks[5];
        }

        double derajat = Math.toDegrees(Math.atan2(timur, utara)) + deklinasi;
        derajat = ((derajat % 360) + 360) % 360;

        JSObject data = new JSObject();
        data.put("heading", derajat);
        data.put("akurasi", event.accuracy);
        notifyListeners("heading", data);
    }

    @Override
    public void onAccuracyChanged(Sensor sensor, int accuracy) {}
}
