import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import Switch from '@/components/Switch';
import { setSunnahAktif } from '@/features/setting/settingSlice';
import { mintaIzin, notifDidukung, useIzinNotif } from '@/services/notification';
import { usePushAktif } from '@/services/push';

export default function PengingatPelacak() {
  const dispatch = useAppDispatch();
  const aktif = useAppSelector((s) => s.setting.sunnahAktif.isiPelacak);
  const pushAktif = usePushAktif();
  const [ditolak, setDitolak] = useState(false);
  const statusIzin = useIzinNotif();

  if (!notifDidukung()) return null;
  const hidup = aktif && statusIzin === 'granted';

  async function ubah(nilai: boolean) {
    if (nilai && statusIzin !== 'granted') {
      const izin = await mintaIzin();
      setDitolak(izin !== 'granted');
      if (izin !== 'granted') return;
    }
    dispatch(setSunnahAktif({ key: 'isiPelacak', aktif: nilai }));
  }

  return (
    <>
      <div className="flex min-h-[56px] items-center justify-between gap-3 border-y border-stone-300/70 py-1 dark:border-neutral-800">
        <span className="min-w-0">
          <span className="block text-[15px]">Pengingat isi pelacak</span>
          <span className="block text-xs text-stone-500">
            Diingatkan pukul 21.00 untuk mencatat sholat hari ini
          </span>
        </span>
        <Switch aktif={hidup} label="Pengingat isi pelacak" onChange={ubah} />
      </div>
      {ditolak && (
        <p role="alert" className="mt-1 text-sm text-red-700 dark:text-red-400">
          Izin notifikasi belum diberikan. Aktifkan lewat pengaturan situs di browser.
        </p>
      )}
      {hidup && (
        <p className="mt-1 text-xs leading-relaxed text-stone-500">
          {pushAktif
            ? 'Pengingat tetap muncul meski catatan sudah lengkap, karena catatan Anda tidak dikirim ke server.'
            : 'Pengingat dilewati bila catatan hari itu sudah lengkap.'}
        </p>
      )}
    </>
  );
}
