import { useEffect, useRef, useState } from 'react';
import { BellRing, X } from 'lucide-react';
import { useAppSelector } from '@/app/hooks';
import type { WaktuIqamah } from '@/features/setting/settingSlice';
import type { JadwalHari } from '@/types';
import { ambilHari, formatHitungMundur, keTanggal, kunciBulan, WAKTU_TAMPIL } from '@/utils/time';
import { useGetJadwalBulanQuery } from './prayerApi';
import { useNow } from './useNow';

const WAKTU_IQAMAH = WAKTU_TAMPIL.filter((w) => w.key !== 'imsak') as {
  key: WaktuIqamah;
  label: string;
}[];

/** Setelah iqamah tiba, pesan "sholat dimulai" masih tampil sebentar. */
const TAMPIL_SETELAH_MS = 60_000;

interface Sesi {
  id: string;
  label: string;
  iqamahPada: number;
}

function cariSesi(
  jadwal: JadwalHari | undefined,
  now: Date,
  menit: Record<WaktuIqamah, number>,
): Sesi | null {
  if (!jadwal) return null;
  const jumat = now.getDay() === 5;
  for (const w of WAKTU_IQAMAH) {
    if (jumat && w.key === 'dzuhur') continue;
    const adzan = keTanggal(now, jadwal[w.key]).getTime();
    const iqamahPada = adzan + menit[w.key] * 60_000;
    if (now.getTime() >= adzan && now.getTime() < iqamahPada + TAMPIL_SETELAH_MS) {
      return { id: `${w.key}-${adzan}`, label: w.label, iqamahPada };
    }
  }
  return null;
}

function Hitung({ sesi, onTutup }: { sesi: Sesi; onTutup: () => void }) {
  const now = useNow(1000);
  const sisaMs = sesi.iqamahPada - now.getTime();
  const tiba = sisaMs <= 0;
  const sudahGetar = useRef(false);

  useEffect(() => {
    if (!tiba || sudahGetar.current) return;
    sudahGetar.current = true;
    try {
      navigator.vibrate?.([300, 150, 300]);
    } catch {
      /* tidak didukung */
    }
  }, [tiba]);

  return (
    <div
      role="status"
      className="sticky top-[calc(3rem+env(safe-area-inset-top))] z-10 -mt-2 mb-4 flex items-center gap-3 rounded-md border border-brand-300 bg-brand-50 px-4 py-3 shadow-sm md:top-2 md:mt-0 dark:border-brand-700 dark:bg-neutral-900"
    >
      <BellRing size={20} className="shrink-0 text-brand-700 dark:text-brand-300" />
      <div className="min-w-0 flex-1">
        {tiba ? (
          <>
            <p className="text-[15px] font-medium">Iqamah {sesi.label} sudah tiba</p>
            <p className="text-xs text-stone-600 dark:text-neutral-400">
              Luruskan dan rapatkan shaf. Pastikan HP sudah disenyapkan.
            </p>
          </>
        ) : (
          <>
            <p className="text-[15px] font-medium">
              Iqamah {sesi.label} dalam{' '}
              <span className="tabular-nums">{formatHitungMundur(sisaMs).slice(3)}</span>
            </p>
            <p className="text-xs text-stone-600 dark:text-neutral-400">
              Bersiap ke masjid dan senyapkan HP.
            </p>
          </>
        )}
      </div>
      <button
        onClick={onTutup}
        aria-label="Sembunyikan hitung mundur iqamah"
        className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center text-stone-500"
      >
        <X size={18} />
      </button>
    </div>
  );
}

export default function IqamahBanner() {
  const { lokasiId, iqamahAktif, iqamahMenit } = useAppSelector((s) => s.setting);
  const now = useNow(10_000);
  const [ditutup, setDitutup] = useState<string | null>(null);

  const { data } = useGetJadwalBulanQuery(
    { lokasiId, bulan: kunciBulan(now) },
    { skip: !iqamahAktif },
  );

  if (!iqamahAktif) return null;
  const sesi = cariSesi(ambilHari(data, now), now, iqamahMenit);
  if (!sesi || sesi.id === ditutup) return null;

  return <Hitung key={sesi.id} sesi={sesi} onTutup={() => setDitutup(sesi.id)} />;
}
