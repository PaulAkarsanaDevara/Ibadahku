import { useEffect } from 'react';
import { useAppSelector } from '@/app/hooks';
import { sinkronPush } from '@/services/push';

export default function PushSync() {
  const { lokasiId, lokasiNama, notifAktif } = useAppSelector((s) => s.setting);

  useEffect(() => {
    sinkronPush({ id: lokasiId, lokasi: lokasiNama }, notifAktif);
  }, [lokasiId, lokasiNama, notifAktif]);

  return null;
}
