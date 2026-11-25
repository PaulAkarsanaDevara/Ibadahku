import { useEffect, useState } from 'react';
import { addDays } from 'date-fns';
import { useAppSelector } from '@/app/hooks';
import { PERISTIWA_PELACAK } from '@/features/pelacak/pelacak';
import { adaSunnahAktif } from '@/services/sunnah';
import {
  hitungItemNotif,
  hitungItemSunnah,
  mintaServiceWorkerCek,
  notifDidukung,
  simpanJadwal,
  tampilkanNotif,
} from '@/services/notification';
import { usePushAktif } from '@/services/push';
import { ambilHari, kunciBulan } from '@/utils/time';
import { useGetJadwalBulanQuery } from './prayerApi';
import { useNow } from './useNow';

export default function NotifScheduler() {
  const {
    lokasiId,
    lokasiNama,
    notifAktif,
    notifSebelum,
    sunnahAktif,
    iqamahAktif,
    iqamahNotif,
    iqamahMenit,
    akhirAktif,
    akhirMenit,
  } = useAppSelector((s) => s.setting);
  const iqamah = iqamahAktif && iqamahNotif ? iqamahMenit : null;
  const menitAkhir = akhirAktif ? akhirMenit : null;
  const now = useNow(60_000);
  const [tick, setTick] = useState(0);
  const pushAktif = usePushAktif();

  const adaAktif = Object.values(notifAktif).some(Boolean) || adaSunnahAktif(sunnahAktif);
  const besokDate = addDays(now, 1);
  const bulanIni = kunciBulan(now);
  const bulanBesok = kunciBulan(besokDate);

  const { data } = useGetJadwalBulanQuery({ lokasiId, bulan: bulanIni }, { skip: !adaAktif });
  const { data: dataBesok } = useGetJadwalBulanQuery(
    { lokasiId, bulan: bulanBesok },
    { skip: !adaAktif || bulanBesok === bulanIni },
  );

  const hariIni = ambilHari(data, now);
  const besok = ambilHari(bulanBesok === bulanIni ? data : dataBesok, besokDate);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      mintaServiceWorkerCek();
      setTick((n) => n + 1);
    };
    const hitungUlang = () => setTick((n) => n + 1);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener(PERISTIWA_PELACAK, hitungUlang);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener(PERISTIWA_PELACAK, hitungUlang);
    };
  }, []);

  useEffect(() => {
    if (pushAktif || !notifDidukung() || Notification.permission !== 'granted') {
      simpanJadwal([]);
      return;
    }
    const sekarang = new Date();
    const items = [
      ...hitungItemNotif(
        hariIni,
        besok,
        notifAktif,
        lokasiNama,
        sekarang,
        notifSebelum,
        iqamah,
        menitAkhir,
      ),
      ...hitungItemSunnah(hariIni, besok, sunnahAktif, sekarang),
    ].sort((a, b) => a.at - b.at);
    simpanJadwal(items);

    const berikutnya = items[0];
    if (!berikutnya) return;

    const timer = setTimeout(
      () => {
        // Beberapa pengingat bisa jatuh pada menit yang sama
        items.filter((i) => i.at === berikutnya.at).forEach(tampilkanNotif);
        setTick((n) => n + 1);
      },
      Math.max(0, berikutnya.at - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [
    hariIni,
    besok,
    notifAktif,
    notifSebelum,
    sunnahAktif,
    lokasiNama,
    tick,
    pushAktif,
    iqamah,
    menitAkhir,
  ]);

  return null;
}
