import SubNav from '@/components/SubNav';
import { tabSholat } from '@/components/navItems';
import { useState } from 'react';
import { MapPin } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { useAppDispatch } from '@/app/hooks';
import EmptyState from '@/components/EmptyState';
import Loader from '@/components/Loader';
import LocationPicker from '@/features/setting/LocationPicker';
import { setLokasi } from '@/features/setting/settingSlice';
import { formatHijriah, keHijriah } from '@/utils/hijri';
import { kunciHari, WAKTU_TAMPIL } from '@/utils/time';
import CountdownCard from './CountdownCard';
import MonthlyTable from './MonthlyTable';
import { useJadwal } from './useJadwal';

export default function PrayerPage() {
  const dispatch = useAppDispatch();
  const [pilihLokasi, setPilihLokasi] = useState(false);
  const { now, lokasiNama, data, hariIni, berikutnya, error, isLoading, refetch } = useJadwal();

  return (
    <section>
      <SubNav tabs={tabSholat} />
      <p className="text-sm text-stone-500">
        {format(now, 'EEEE, d MMMM yyyy', { locale: id })} · {formatHijriah(keHijriah(now))}
      </p>
      <div className="mt-1 flex items-start justify-between gap-3">
        <h1 className="font-display text-2xl sm:text-3xl">Jadwal Sholat</h1>
        <button
          onClick={() => setPilihLokasi(true)}
          className="-mr-2 flex min-h-[44px] max-w-[55%] items-center gap-1.5 px-2 text-sm text-brand-700 dark:text-brand-300"
        >
          <MapPin size={16} strokeWidth={1.75} className="shrink-0" />
          <span className="truncate">{lokasiNama}</span>
        </button>
      </div>

      {isLoading && <Loader />}

      {error && !data && (
        <EmptyState
          title="Jadwal belum tersedia"
          description={typeof error === 'string' ? error : 'Periksa koneksi internet Anda.'}
          onRetry={refetch}
        />
      )}

      {data && (
        <div className="mt-5 space-y-6">
          <CountdownCard berikutnya={berikutnya} now={now} />

          {hariIni && (
            <ul className="divide-y divide-stone-300/70 border-y border-stone-300/70 dark:divide-neutral-800 dark:border-neutral-800">
              {WAKTU_TAMPIL.map((w) => {
                const aktif = berikutnya?.key === w.key && !berikutnya.besok;
                return (
                  <li
                    key={w.key}
                    className={`flex min-h-[52px] items-center justify-between px-1 ${
                      aktif ? 'font-semibold text-brand-700 dark:text-brand-300' : ''
                    }`}
                  >
                    <span>{w.label}</span>
                    <span className="tabular-nums">{hariIni[w.key]}</span>
                  </li>
                );
              })}
            </ul>
          )}

          <div>
            <h2 className="mb-2 font-display text-lg">
              {format(now, 'MMMM yyyy', { locale: id })}
            </h2>
            <MonthlyTable data={data} hariIni={kunciHari(now)} />
          </div>
        </div>
      )}

      {pilihLokasi && (
        <LocationPicker
          onTutup={() => setPilihLokasi(false)}
          onPilih={(l) => {
            dispatch(setLokasi(l));
            setPilihLokasi(false);
          }}
        />
      )}
    </section>
  );
}
