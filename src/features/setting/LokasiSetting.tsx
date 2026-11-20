import { useState } from 'react';
import { MapPin } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import LocationPicker from './LocationPicker';
import { setLokasi } from './settingSlice';

export default function LokasiSetting() {
  const dispatch = useAppDispatch();
  const lokasiNama = useAppSelector((s) => s.setting.lokasiNama);
  const [buka, setBuka] = useState(false);

  return (
    <div>
      <h2 className="mb-2 mt-8 text-sm text-stone-500">Lokasi</h2>
      <button
        onClick={() => setBuka(true)}
        className="flex min-h-[52px] w-full items-center gap-3 border-y border-stone-300/70 text-left active:bg-stone-200/50 dark:border-neutral-800 dark:active:bg-stone-900"
      >
        <MapPin size={20} strokeWidth={1.5} className="shrink-0 text-brand-600 dark:text-brand-300" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px]">{lokasiNama}</span>
          <span className="block text-xs text-stone-500">Dipakai untuk jadwal sholat</span>
        </span>
        <span className="shrink-0 text-sm text-brand-700 dark:text-brand-300">Ubah</span>
      </button>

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
