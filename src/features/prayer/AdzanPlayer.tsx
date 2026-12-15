import { useEffect, useRef, useState } from 'react';
import { addDays, format } from 'date-fns';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Volume2 } from 'lucide-react';
import { useAppSelector } from '@/app/hooks';
import { diApk } from '@/native/platform';
import {
  aturKeteranganSiaga,
  hentikanAdzan,
  hentikanSiaga,
  mulaiSiaga,
  padaDetak,
  putarAdzan,
  useAdzan,
} from '@/services/adzan';
import { DESKTOP } from '@/services/desktop';
import { useIzinNotif } from '@/services/notification';
import { useLayarMenyala } from '@/services/useLayarMenyala';
import type { WaktuSholat } from '@/types';
import { ambilHari, keTanggal, kunciBulan, WAKTU_TAMPIL } from '@/utils/time';
import { useGetJadwalBulanQuery } from './prayerApi';
import { useNow } from './useNow';

const JENDELA_TERLAMBAT_MS = 2 * 60_000;
// Sedikit di atas toleransi keterlambatan pengiriman push di server
const JENDELA_PUSH_MS = 11 * 60_000;
const BATAS_SENTUH_MS = 5 * 60_000;
const WAKTU_ADZAN = WAKTU_TAMPIL.filter((w) => w.key !== 'imsak');

interface Kandidat {
  id: string;
  key: WaktuSholat;
  at: number;
}

export default function AdzanPlayer() {
  const { lokasiId, adzanAktif, adzanWaktu, siagaAktif, siagaLayar, notifAktif } = useAppSelector(
    (s) => s.setting,
  );
  // Di APK adzan dibunyikan notifikasi sistem, dan di desktop halaman tidak pernah ditidurkan
  const siaga = !diApk && !DESKTOP && adzanAktif && siagaAktif;
  useLayarMenyala(siaga && siagaLayar);
  const izin = useIzinNotif();
  const now = useNow(60_000);
  const [tick, setTick] = useState(0);
  const sudah = useRef(new Set<string>());
  const { memutar, tertahan, diblokir, lanjutkan } = useAdzan();

  // Sentuhan di mana saja cukup untuk memutar, tetapi dibatasi agar adzan lama tidak tiba-tiba bunyi
  useEffect(() => {
    if (!diblokir) return;
    const sentuh = () => void lanjutkan();
    document.addEventListener('click', sentuh, { capture: true, once: true });
    const batas = setTimeout(hentikanAdzan, BATAS_SENTUH_MS);
    return () => {
      document.removeEventListener('click', sentuh, true);
      clearTimeout(batas);
    };
  }, [diblokir, lanjutkan]);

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
    if (w && adzanAktif && adzanWaktu[w.key] && !memutar) void putarAdzan(w.key);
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
    const lepasDetak = padaDetak(() => setTick((n) => n + 1));
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      lepasDetak();
    };
  }, []);

  // Browser bisa menolak putar otomatis atau memutus siaga, jadi dicoba lagi saat pengguna kembali
  useEffect(() => {
    if (!siaga) {
      hentikanSiaga();
      return;
    }
    const sambung = () => document.visibilityState === 'visible' && mulaiSiaga();
    sambung();
    document.addEventListener('click', sambung, true);
    document.addEventListener('visibilitychange', sambung);
    return () => {
      document.removeEventListener('click', sambung, true);
      document.removeEventListener('visibilitychange', sambung);
    };
  }, [siaga]);

  const navigate = useNavigate();
  useEffect(() => {
    const sw = navigator.serviceWorker;
    if (!sw) return;
    const onPesan = (e: MessageEvent) => {
      if (e.data?.type === 'BUKA') navigate(e.data.url);
    };
    sw.addEventListener('message', onPesan);
    return () => sw.removeEventListener('message', onPesan);
  }, [navigate]);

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

    // Push menjadi pemicu cadangan bila timer halaman tertidur
    const onPush = (e: MessageEvent) => {
      if (e.data?.type !== 'ADZAN') return;
      const k = semua.find(
        (x) =>
          x.key === e.data.waktu &&
          Math.abs(Date.now() - x.at) < JENDELA_PUSH_MS &&
          !sudah.current.has(x.id),
      );
      if (k) bunyi(k);
    };
    navigator.serviceWorker?.addEventListener('message', onPush);
    const lepasPush = () => navigator.serviceWorker?.removeEventListener('message', onPush);

    const terlambat = semua.find(
      (k) =>
        k.at <= sekarang.getTime() &&
        sekarang.getTime() - k.at < JENDELA_TERLAMBAT_MS &&
        !sudah.current.has(k.id),
    );
    if (terlambat) {
      bunyi(terlambat);
      return lepasPush;
    }

    const berikutnya = semua
      .filter((k) => k.at > sekarang.getTime() && !sudah.current.has(k.id))
      .sort((a, b) => a.at - b.at)[0];
    if (!berikutnya) return lepasPush;

    const label = WAKTU_ADZAN.find((w) => w.key === berikutnya.key)?.label;
    aturKeteranganSiaga(`Berikutnya ${label} pukul ${format(berikutnya.at, 'HH:mm')}`);

    const timer = setTimeout(() => bunyi(berikutnya), berikutnya.at - sekarang.getTime());
    return () => {
      clearTimeout(timer);
      lepasPush();
    };
  }, [adzanAktif, adzanWaktu, notifAktif, izin, hariIni, besok, tick]);

  if (!memutar && !tertahan) return null;

  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-[calc(5rem+var(--tinggi-pemutar,0px)+env(safe-area-inset-bottom))] z-[36] flex justify-center md:bottom-[calc(1.5rem+var(--tinggi-pemutar,0px))]">
      <button
        onClick={tertahan ? lanjutkan : hentikanAdzan}
        className="pointer-events-auto flex min-h-[48px] items-center gap-2 rounded-full bg-brand-700 px-5 text-sm text-white shadow-lg active:opacity-90 dark:bg-brand-600"
      >
        <Volume2 size={18} />
        {diblokir
          ? 'Sentuh layar untuk memutar adzan'
          : tertahan
            ? 'Ketuk untuk memutar adzan'
            : 'Adzan berkumandang · Hentikan'}
      </button>
    </div>
  );
}
