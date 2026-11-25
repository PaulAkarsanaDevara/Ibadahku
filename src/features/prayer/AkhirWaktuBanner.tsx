import { useState } from 'react';
import { Hourglass, X } from 'lucide-react';
import { useAppSelector } from '@/app/hooks';
import type { JadwalHari } from '@/types';
import { AKHIR_WAKTU, ambilHari, formatHitungMundur, keTanggal, kunciBulan } from '@/utils/time';
import { useGetJadwalBulanQuery } from './prayerApi';
import { useNow } from './useNow';

interface Sesi {
  id: string;
  label: string;
  penanda: string;
  jamAkhir: string;
  habisPada: number;
}

function cariSesi(jadwal: JadwalHari | undefined, now: Date, menit: number): Sesi | null {
  if (!jadwal) return null;
  for (const w of AKHIR_WAKTU) {
    const jamAkhir = jadwal[w.akhir];
    const habisPada = keTanggal(now, jamAkhir).getTime();
    if (now.getTime() >= habisPada - menit * 60_000 && now.getTime() < habisPada) {
      const { label, penanda } = w;
      return { id: `${w.key}-${habisPada}`, label, penanda, jamAkhir, habisPada };
    }
  }
  return null;
}

function Hitung({ sesi, onTutup }: { sesi: Sesi; onTutup: () => void }) {
  const now = useNow(1000);

  return (
    <div
      role="status"
      className="mb-4 flex items-center gap-3 border-y border-stone-300/70 py-2 dark:border-neutral-800"
    >
      <Hourglass
        size={20}
        strokeWidth={1.5}
        className="shrink-0 text-brand-600 dark:text-brand-300"
      />
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-medium">
          Waktu {sesi.label} habis dalam{' '}
          <span className="tabular-nums">
            {formatHitungMundur(sesi.habisPada - now.getTime()).slice(3)}
          </span>
        </p>
        <p className="text-xs text-stone-500">
          Pukul {sesi.jamAkhir} {sesi.penanda}. Bila belum sholat, segera tunaikan.
        </p>
      </div>
      <button
        onClick={onTutup}
        aria-label="Sembunyikan peringatan akhir waktu"
        className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center text-stone-500"
      >
        <X size={18} />
      </button>
    </div>
  );
}

export default function AkhirWaktuBanner() {
  const { lokasiId, akhirAktif, akhirMenit } = useAppSelector((s) => s.setting);
  const now = useNow(10_000);
  const [ditutup, setDitutup] = useState<string | null>(null);

  const { data } = useGetJadwalBulanQuery(
    { lokasiId, bulan: kunciBulan(now) },
    { skip: !akhirAktif },
  );

  if (!akhirAktif) return null;
  const sesi = cariSesi(ambilHari(data, now), now, akhirMenit);
  if (!sesi || sesi.id === ditutup) return null;

  return <Hitung key={sesi.id} sesi={sesi} onTutup={() => setDitutup(sesi.id)} />;
}
