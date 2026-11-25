import { MapPin } from 'lucide-react';
import { useAppSelector } from '@/app/hooks';
import { usePindahKota } from './usePindahKota';

export default function PindahKotaBanner() {
  const lokasiNama = useAppSelector((s) => s.setting.lokasiNama);
  const { kota, ganti, abaikan } = usePindahKota();

  if (!kota) return null;

  return (
    <div role="status" className="mb-4 border-y border-stone-300/70 py-3 dark:border-neutral-800">
      <div className="flex items-start gap-3">
        <MapPin
          size={20}
          strokeWidth={1.5}
          className="mt-0.5 shrink-0 text-brand-600 dark:text-brand-300"
        />
        <div className="min-w-0 flex-1">
          <p className="text-[15px]">Anda tampaknya berada di {kota.lokasi}</p>
          <p className="text-sm text-stone-500">Jadwal sholat masih memakai {lokasiNama}.</p>
        </div>
      </div>
      <div className="mt-2 flex justify-end gap-2">
        <button onClick={abaikan} className="min-h-[44px] px-3 text-sm text-stone-500">
          Tetap
        </button>
        <button
          onClick={ganti}
          className="min-h-[44px] rounded-md bg-brand-700 px-4 text-sm text-white active:opacity-90 dark:bg-brand-600"
        >
          Ganti jadwal
        </button>
      </div>
    </div>
  );
}
