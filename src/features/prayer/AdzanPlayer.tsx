import { useEffect, useRef, useState } from 'react';
import { addDays } from 'date-fns';
import { useSearchParams } from 'react-router-dom';
import { Volume2 } from 'lucide-react';
import { useAppSelector } from '@/app/hooks';
import { diApk } from '@/native/platform';
import { hentikanAdzan, putarAdzan, useAdzan } from '@/services/adzan';
import { useIzinNotif } from '@/services/notification';
import type { WaktuSholat } from '@/types';
import { ambilHari, keTanggal, kunciBulan, WAKTU_TAMPIL } from '@/utils/time';
import { useGetJadwalBulanQuery } from './prayerApi';
import { useNow } from './useNow';

const JENDELA_TERLAMBAT_MS = 60_000;
const WAKTU_ADZAN = WAKTU_TAMPIL.filter((w) => w.key !== 'imsak');

interface Kandidat {
  id: string;
  key: WaktuSholat;
  at: number;
}

export default function AdzanPlayer() {
  const { lokasiId, adzanAktif, adzanWaktu, notifAktif } = useAppSelector((s) => s.setting);
  const izin = useIzinNotif();
  const now = useNow(60_000);
  const [tick, setTick] = useState(0);
  const sudah = useRef(new Set<string>());
  const { memutar, tertahan, lanjutkan } = useAdzan();

  const besokDate = addDays(now, 1);
  const bulanIni = kunciBulan(now);
  const bulanBesok = kunciBulan(besokDate);

  const { data } = useGetJadwalBulanQuery({ lokasiId, bulan: bulanIni }, { skip: !adzanAktif });
  const { data: dataBesok } = useGetJadwalBulanQuery(
    { lokasiId, bulan: bulanBesok },
    { skip: !adzanAktif || bulanBesok === bulanIni },
  );

  const hariIni = ambilHari(data, now);
  const besok = ambilHari(bulanBesok === bulanIni ? data : dataBesok, besokDate);

  const [params, setParams] = useSearchParams();
  const dariNotif = params.get('adzan');
  useEffect(() => {
    if (!dariNotif) return;
    const w = WAKTU_ADZAN.find((x) => x.key === dariNotif);
    if (w && adzanAktif && adzanWaktu[w.key]) void putarAdzan(w.key);
    setParams(
      (p) => {
        p.delete('adzan');
        return p;
      },
      { replace: true },
    );
    // hanya sekali per kunjungan lewat notifikasi
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dariNotif]);

  useEffect(() => {
    const onVisible = () => document.visibilityState === 'visible' && setTick((n) => n + 1);
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  useEffect(() => {
    if (!adzanAktif) {
      hentikanAdzan();
      return;
    }
    const sekarang = new Date();
    const semua: Kandidat[] = [
      { jadwal: hariIni, dasar: sekarang },
      { jadwal: besok, dasar: addDays(sekarang, 1) },
    ].flatMap(({ jadwal, dasar }) =>
      jadwal
        ? WAKTU_ADZAN.filter(
            // Di APK adzan untuk waktu berpengingat sudah dibunyikan oleh notifikasinya
            (w) => adzanWaktu[w.key] && !(diApk && izin === 'granted' && notifAktif[w.key]),
          ).map((w) => {
            const at = keTanggal(dasar, jadwal[w.key]).getTime();
            return { id: `${w.key}-${at}`, key: w.key, at };
          })
        : [],
    );

    const bunyi = (k: Kandidat) => {
      sudah.current.add(k.id);
      putarAdzan(k.key);
      setTick((n) => n + 1);
    };

    const terlambat = semua.find(
      (k) =>
        k.at <= sekarang.getTime() &&
        sekarang.getTime() - k.at < JENDELA_TERLAMBAT_MS &&
        !sudah.current.has(k.id),
    );
    if (terlambat) {
      bunyi(terlambat);
      return;
    }

    const berikutnya = semua
      .filter((k) => k.at > sekarang.getTime())
      .sort((a, b) => a.at - b.at)[0];
    if (!berikutnya) return;

    const timer = setTimeout(() => bunyi(berikutnya), berikutnya.at - sekarang.getTime());
    return () => clearTimeout(timer);
  }, [adzanAktif, adzanWaktu, notifAktif, izin, hariIni, besok, tick]);

  if (!memutar && !tertahan) return null;

  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-[calc(5rem+var(--tinggi-pemutar,0px)+env(safe-area-inset-bottom))] z-[36] flex justify-center md:bottom-[calc(1.5rem+var(--tinggi-pemutar,0px))]">
      <button
        onClick={tertahan ? lanjutkan : hentikanAdzan}
        className="pointer-events-auto flex min-h-[48px] items-center gap-2 rounded-full bg-brand-700 px-5 text-sm text-white shadow-lg active:opacity-90 dark:bg-brand-600"
      >
        <Volume2 size={18} />
        {tertahan ? 'Ketuk untuk memutar adzan' : 'Adzan berkumandang · Hentikan'}
      </button>
    </div>
  );
}
