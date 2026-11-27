import { useState } from 'react';
import { MapPin } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import Switch from '@/components/Switch';
import { labelLokasi } from '@/services/lokasi';
import LocationPicker from './LocationPicker';
import { setDeteksiPindah, setLokasi } from './settingSlice';

export default function LokasiSetting() {
  const dispatch = useAppDispatch();
  const lokasiNama = useAppSelector((s) => s.setting.lokasiNama);
  const lokasiArea = useAppSelector((s) => s.setting.lokasiArea);
  const deteksiPindah = useAppSelector((s) => s.setting.deteksiPindah);
  const [buka, setBuka] = useState(false);

  return (
    <div>
      <h2 className="mb-2 mt-8 text-sm text-stone-500">Lokasi</h2>
      <button
        onClick={() => setBuka(true)}
        className="flex min-h-[52px] w-full items-center gap-3 border-y border-stone-300/70 text-left active:bg-stone-200/50 dark:border-neutral-800 dark:active:bg-stone-900"
      >
        <MapPin
          size={20}
          strokeWidth={1.5}
          className="shrink-0 text-brand-600 dark:text-brand-300"
        />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px]">{labelLokasi(lokasiNama, lokasiArea)}</span>
          <span className="block text-xs text-stone-500">Dipakai untuk jadwal sholat</span>
        </span>
        <span className="shrink-0 text-sm text-brand-700 dark:text-brand-300">Ubah</span>
      </button>

      <div className="flex min-h-[56px] items-center justify-between gap-3 border-b border-stone-300/70 py-1 dark:border-neutral-800">
        <span className="min-w-0">
          <span className="block text-[15px]">Deteksi pindah kota</span>
          <span className="block text-xs text-stone-500">
            Tawarkan ganti jadwal saat Anda berada di kota lain
          </span>
        </span>
        <Switch
          aktif={deteksiPindah}
          label="Deteksi pindah kota"
          onChange={(v) => dispatch(setDeteksiPindah(v))}
        />
      </div>
      <p className="mt-1 text-xs leading-relaxed text-stone-500">
        Bila aktif, lokasi diperiksa saat aplikasi dibuka. Setelah berpindah sekitar 15 km, titik
        yang dibulatkan sekitar 1 km dikirim ke nominatim.openstreetmap.org untuk mengetahui nama
        wilayah dan kota, lalu nama kotanya dicari di api.myquran.com.
      </p>

      {buka && (
        <LocationPicker
          onTutup={() => setBuka(false)}
          onPilih={(l) => {
            dispatch(setLokasi(l));
            setBuka(false);
          }}
        />
      )}
    </div>
  );
}
