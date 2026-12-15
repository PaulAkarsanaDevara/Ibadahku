import { useEffect, useState } from 'react';
import { addDays } from 'date-fns';
import { useAppSelector } from '@/app/hooks';
import { PERISTIWA_PELACAK } from '@/features/pelacak/pelacak';
import { adaSunnahAktif } from '@/services/sunnah';
import {
  hitungItemNotif,
  hitungItemSunnah,
  mintaServiceWorkerCek,
  simpanJadwal,
  tampilkanNotif,
  useIzinNotif,
} from '@/services/notification';
import { jadwalkanNotifApk } from '@/native/notif';
import { diApk } from '@/native/platform';
import { usePushAktif } from '@/services/push';
import { ambilHari, kunciBulan } from '@/utils/time';
import { useGetJadwalBulanQuery } from './prayerApi';
import { useNow } from './useNow';

// Di APK notifikasi dijadwalkan sistem, jadi disiapkan jauh ke depan agar tetap muncul
// walau aplikasi lama tidak dibuka. Batas Android 500 alarm per aplikasi.
const JUMLAH_HARI = diApk ? 14 : 2;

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
    adzanAktif,
    adzanWaktu,
  } = useAppSelector((s) => s.setting);
  const iqamah = iqamahAktif && iqamahNotif ? iqamahMenit : null;
  const menitAkhir = akhirAktif ? akhirMenit : null;
  const now = useNow(60_000);
  const [tick, setTick] = useState(0);
  const pushAktif = usePushAktif();
  const izin = useIzinNotif();

  const adaAktif = Object.values(notifAktif).some(Boolean) || adaSunnahAktif(sunnahAktif);
  const hariKe = now.toDateString();
  const bulanIni = kunciBulan(now);
  const bulanAkhir = kunciBulan(addDays(now, JUMLAH_HARI - 1));

  const { data } = useGetJadwalBulanQuery({ lokasiId, bulan: bulanIni }, { skip: !adaAktif });
  const { data: dataAkhir } = useGetJadwalBulanQuery(
    { lokasiId, bulan: bulanAkhir },
    { skip: !adaAktif || bulanAkhir === bulanIni },
  );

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
    if (pushAktif || izin !== 'granted' || (diApk && !adaAktif)) {
      if (!diApk) simpanJadwal([]);
      // Izin yang belum diketahui tidak boleh menghapus jadwal yang sudah terpasang
      else if (izin !== 'default') void jadwalkanNotifApk([]);
      return;
    }
    const sekarang = new Date();
    const hari = Array.from({ length: JUMLAH_HARI }, (_, i) => {
      const dasar = addDays(sekarang, i);
      const sumber = kunciBulan(dasar) === bulanIni ? data : dataAkhir;
      return { dasar, jadwal: ambilHari(sumber, dasar) };
    });
    // Jadwal lama dibiarkan selama jadwal baru belum termuat
    if (diApk && !hari[0].jadwal) return;
    const items = [
      ...hitungItemNotif(hari, notifAktif, lokasiNama, sekarang, notifSebelum, iqamah, menitAkhir),
      ...hitungItemSunnah(hari, sunnahAktif, sekarang),
    ].sort((a, b) => a.at - b.at);

    if (diApk) {
      void jadwalkanNotifApk(items, (w) => adzanAktif && adzanWaktu[w]);
      return;
    }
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
    data,
    dataAkhir,
    bulanIni,
    hariKe,
    adaAktif,
    izin,
    notifAktif,
    notifSebelum,
    sunnahAktif,
    lokasiNama,
    adzanAktif,
    adzanWaktu,
    tick,
    pushAktif,
    iqamah,
    menitAkhir,
  ]);

  return null;
}
