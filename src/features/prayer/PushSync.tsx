import { useEffect } from 'react';
import { useAppSelector } from '@/app/hooks';
import { sinkronPush } from '@/services/push';

export default function PushSync() {
  const { lokasiId, lokasiNama, notifAktif, notifSebelum } = useAppSelector((s) => s.setting);

  useEffect(() => {
    sinkronPush({ id: lokasiId, lokasi: lokasiNama }, notifAktif, notifSebelum);
  }, [lokasiId, lokasiNama, notifAktif, notifSebelum]);

  return null;
}
