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
  } = useAppSelector((s) => s.setting);
  const iqamah = iqamahAktif && iqamahNotif ? iqamahMenit : null;

  useEffect(() => {
    sinkronPush(
      { id: lokasiId, lokasi: lokasiNama },
      notifAktif,
      notifSebelum,
      sunnahAktif,
      iqamah,
    );
  }, [lokasiId, lokasiNama, notifAktif, notifSebelum, sunnahAktif, iqamah]);

  return null;
}
