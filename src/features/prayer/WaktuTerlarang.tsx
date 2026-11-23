import type { JadwalHari } from '@/types';
import { hitungWaktuTerlarang, keTanggal } from '@/utils/time';

export default function WaktuTerlarang({ hari, now }: { hari: JadwalHari; now: Date }) {
  const daftar = hitungWaktuTerlarang(hari);

  return (
    <div>
      <h2 className="mb-1 font-display text-lg">Waktu terlarang</h2>
      <p className="mb-2 text-sm text-stone-500">
        Waktu yang dilarang untuk sholat sunnah. Dhuha mulai pukul{' '}
        <span className="tabular-nums">{hari.dhuha}</span>.
      </p>
      <ul className="divide-y divide-stone-300/70 border-y border-stone-300/70 dark:divide-neutral-800 dark:border-neutral-800">
        {daftar.map((w) => {
          const berlangsung = now >= keTanggal(now, w.mulai) && now < keTanggal(now, w.selesai);
          return (
            <li
              key={w.label}
              className={`flex min-h-[52px] items-center justify-between gap-3 px-1 ${
                berlangsung ? 'font-semibold text-brand-700 dark:text-brand-300' : ''
              }`}
            >
              <span>
                {w.label}
                {berlangsung && (
                  <span className="block text-xs font-normal">Sedang berlangsung</span>
                )}
              </span>
              <span className="shrink-0 tabular-nums">
                {w.mulai} - {w.selesai}
              </span>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-xs leading-relaxed text-stone-500">
        Perkiraan: tengah hari dihitung 10 menit sebelum Dzuhur dan menjelang terbenam 15 menit
        sebelum Maghrib. Rincian hukumnya, termasuk hari Jumat dan sholat yang punya sebab, berbeda
        antar mazhab, jadi rujuk ulama yang Anda ikuti.
      </p>
    </div>
  );
}
