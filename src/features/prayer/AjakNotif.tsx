import { useCallback, useState } from 'react';
import { BellRing } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import Sheet from '@/components/Sheet';
import { onboardingSelesai } from '@/features/onboarding/status';
import { aktifkanPengingatSholat } from '@/features/setting/settingSlice';
import {
  ajakanNotifDitunda,
  mintaIzin,
  notifDidukung,
  tundaAjakanNotif,
} from '@/services/notification';
import { adaSunnahAktif } from '@/services/sunnah';

export default function AjakNotif() {
  const dispatch = useAppDispatch();
  const { notifAktif, sunnahAktif } = useAppSelector((s) => s.setting);
  // Dinilai sekali saat aplikasi dibuka, jadi tidak muncul mendadak di tengah pemakaian
  const [tampil, setTampil] = useState(() => {
    if (!onboardingSelesai() || !notifDidukung() || ajakanNotifDitunda()) return false;
    if (Notification.permission === 'denied') return false;
    const adaPengingat = Object.values(notifAktif).some(Boolean) || adaSunnahAktif(sunnahAktif);
    return Notification.permission === 'default' || !adaPengingat;
  });
  const [gagal, setGagal] = useState(false);

  const tutup = useCallback(() => {
    tundaAjakanNotif();
    setTampil(false);
  }, []);

  if (!tampil) return null;

  async function aktifkan() {
    if ((await mintaIzin()) !== 'granted') {
      setGagal(true);
      return;
    }
    dispatch(aktifkanPengingatSholat());
    setTampil(false);
  }

  return (
    <Sheet judul="Aktifkan notifikasi" onTutup={tutup}>
      <div className="flex items-start gap-3">
        <BellRing
          size={24}
          strokeWidth={1.5}
          className="mt-0.5 shrink-0 text-brand-600 dark:text-brand-300"
        />
        <p className="text-[15px] leading-relaxed">
          Dapatkan pengingat saat waktu sholat tiba. Waktu yang diingatkan bisa diatur kapan saja di
          Setelan.
        </p>
      </div>
      {gagal && (
        <p role="alert" className="mt-4 text-sm text-red-700 dark:text-red-400">
          Notifikasi belum aktif. Izinkan lewat pengaturan situs di browser, lalu aktifkan di
          Setelan.
        </p>
      )}
      <div className="mt-6 space-y-2">
        {!gagal && (
          <button
            onClick={aktifkan}
            className="min-h-[48px] w-full rounded-md bg-brand-700 text-white active:opacity-90 dark:bg-brand-600"
          >
            Aktifkan
          </button>
        )}
        <button onClick={tutup} className="min-h-[48px] w-full text-sm text-stone-500">
          {gagal ? 'Tutup' : 'Nanti saja'}
        </button>
      </div>
    </Sheet>
  );
}
