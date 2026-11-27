import SubNav from '@/components/SubNav';
import { tabSholat } from '@/components/navItems';
import { useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { addMonths, format, startOfMonth } from 'date-fns';
import { id } from 'date-fns/locale';
import { useAppDispatch } from '@/app/hooks';
import EmptyState from '@/components/EmptyState';
import Loader from '@/components/Loader';
import LocationPicker from '@/features/setting/LocationPicker';
import { setLokasi } from '@/features/setting/settingSlice';
import { formatHijriah, keHijriah } from '@/utils/hijri';
import { KOLOM_JADWAL, kunciBulan, kunciHari } from '@/utils/time';
import CountdownCard from './CountdownCard';
import MonthlyTable from './MonthlyTable';
import SepertigaMalam from './SepertigaMalam';
import WaktuTerlarang from './WaktuTerlarang';
import { useGetJadwalBulanQuery } from './prayerApi';
import { useJadwal } from './useJadwal';

export default function PrayerPage() {
  const dispatch = useAppDispatch();
  const [pilihLokasi, setPilihLokasi] = useState(false);
  const {
    now,
    lokasiId,
    lokasiLabel,
    data,
    hariIni,
    besok,
    berikutnya,
    error,
    isLoading,
    refetch,
  } = useJadwal();
  const [geser, setGeser] = useState(0);

  const bulanLihat = addMonths(startOfMonth(now), geser);
  const bulanIni = geser === 0;
  const {
    data: dataBulanLain,
    error: errorLihat,
    refetch: refetchLihat,
  } = useGetJadwalBulanQuery({ lokasiId, bulan: kunciBulan(bulanLihat) }, { skip: bulanIni });
  const dataLihat = bulanIni ? data : dataBulanLain;
  const geserBulan = (n: number) => setGeser((g) => g + n);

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
          <span className="truncate">{lokasiLabel}</span>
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
              {KOLOM_JADWAL.map((w) => {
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

          {hariIni && <SepertigaMalam hari={hariIni} besok={besok} />}

          {hariIni && <WaktuTerlarang hari={hariIni} now={now} />}

          <div>
            <div className="mb-2 flex items-center justify-between">
              <button
                onClick={() => geserBulan(-1)}
                aria-label="Bulan sebelumnya"
                className="-ml-2 flex h-11 w-11 items-center justify-center text-stone-500"
              >
                <ChevronLeft size={20} />
              </button>
              <div className="text-center">
                <h2 className="font-display text-lg">
                  {format(bulanLihat, 'MMMM yyyy', { locale: id })}
                </h2>
                {!bulanIni && (
                  <button
                    onClick={() => setGeser(0)}
                    className="text-xs text-brand-700 dark:text-brand-300"
                  >
                    Kembali ke bulan ini
                  </button>
                )}
              </div>
              <button
                onClick={() => geserBulan(1)}
                aria-label="Bulan berikutnya"
                className="-mr-2 flex h-11 w-11 items-center justify-center text-stone-500"
              >
                <ChevronRight size={20} />
              </button>
            </div>
            {dataLihat ? (
              <MonthlyTable data={dataLihat} hariIni={kunciHari(now)} />
            ) : errorLihat ? (
              <EmptyState
                title="Jadwal bulan ini belum tersedia"
                description="Periksa koneksi internet Anda."
                onRetry={refetchLihat}
              />
            ) : (
              <Loader />
            )}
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
