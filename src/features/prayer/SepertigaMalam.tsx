import type { JadwalHari } from '@/types';
import { hitungSepertigaMalam } from '@/utils/time';

export default function SepertigaMalam({ hari, besok }: { hari: JadwalHari; besok?: JadwalHari }) {
  const { mulai, selesai } = hitungSepertigaMalam(hari, besok);

  return (
    <div>
      <h2 className="mb-1 font-display text-lg">Sepertiga malam terakhir</h2>
      <div className="flex min-h-[52px] items-center justify-between gap-3 border-y border-stone-300/70 px-1 dark:border-neutral-800">
        <span className="text-sm text-stone-500">Waktu tahajud, doa, dan istighfar</span>
        <span className="shrink-0 tabular-nums">
          {mulai} - {selesai}
        </span>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-stone-500">
        Dihitung dari Maghrib sampai Subuh, lalu dibagi tiga. Waktu mulainya biasanya lewat tengah
        malam.
      </p>
    </div>
  );
}
