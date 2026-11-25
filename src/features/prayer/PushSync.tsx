import { useEffect } from 'react';
import { useAppSelector } from '@/app/hooks';
import { sinkronPush } from '@/services/push';

export default function PushSync() {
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

  useEffect(() => {
    sinkronPush(
      { id: lokasiId, lokasi: lokasiNama },
      notifAktif,
      notifSebelum,
      sunnahAktif,
      iqamah,
      menitAkhir,
    );
  }, [lokasiId, lokasiNama, notifAktif, notifSebelum, sunnahAktif, iqamah, menitAkhir]);

  return null;
}
