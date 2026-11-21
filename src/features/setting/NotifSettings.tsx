import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { mintaIzin, notifDidukung } from '@/services/notification';
import { usePushAktif } from '@/services/push';
import { WAKTU_TAMPIL } from '@/utils/time';
import type { WaktuSholat } from '@/types';
import { setNotifAktif } from './settingSlice';

function Switch({
  aktif,
  label,
  onChange,
}: {
  aktif: boolean;
  label: string;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      role="switch"
      aria-checked={aktif}
      aria-label={label}
      onClick={() => onChange(!aktif)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
        aktif ? 'bg-brand-600' : 'bg-stone-300 dark:bg-neutral-700'
      }`}
    >
      <span
        className={`absolute left-0.5 top-0.5 h-6 w-6 rounded-full bg-white transition-transform ${
          aktif ? 'translate-x-5' : ''
        }`}
      />
    </button>
  );
}

export default function NotifSettings() {
  const dispatch = useAppDispatch();
  const notifAktif = useAppSelector((s) => s.setting.notifAktif);
  const pushAktif = usePushAktif();
  const [izin, setIzin] = useState<NotificationPermission | 'tidak-didukung'>(
    notifDidukung() ? Notification.permission : 'tidak-didukung',
  );

  async function ubah(key: WaktuSholat, aktif: boolean) {
    if (aktif && izin !== 'granted') {
      const hasil = await mintaIzin();
      setIzin(hasil);
      if (hasil !== 'granted') return;
    }
    dispatch(setNotifAktif({ key, aktif }));
  }

  return (
    <div>
      <h2 className="mb-1 mt-8 text-sm text-stone-500">Pengingat waktu sholat</h2>

      {izin === 'tidak-didukung' && (
        <p className="text-sm text-stone-500">
          Browser ini tidak mendukung notifikasi. Di iPhone, pasang aplikasi ke Layar Utama terlebih
          dahulu.
        </p>
      )}
      {izin === 'denied' && (
        <p className="text-sm text-red-700 dark:text-red-400">
          Izin notifikasi diblokir. Aktifkan lewat pengaturan situs di browser, lalu muat ulang.
        </p>
      )}

      {izin !== 'tidak-didukung' && (
        <ul className="divide-y divide-stone-300/70 border-y border-stone-300/70 dark:divide-neutral-800 dark:border-neutral-800">
          {WAKTU_TAMPIL.map((w) => (
            <li key={w.key} className="flex min-h-[52px] items-center justify-between">
              <span>{w.label}</span>
              <Switch
                aktif={notifAktif[w.key]}
                label={`Pengingat ${w.label}`}
                onChange={(v) => ubah(w.key, v)}
              />
            </li>
          ))}
        </ul>
      )}

      <p className="mt-3 text-xs leading-relaxed text-stone-500">
        {pushAktif
          ? 'Pengingat dikirim lewat Web Push, jadi tetap muncul tepat waktu meski aplikasi ditutup.'
          : 'Notifikasi tepat waktu saat aplikasi terbuka atau berjalan di latar belakang. Jika browser ditutup penuh, pengingat bisa terlambat atau tidak muncul.'}
      </p>
    </div>
  );
}
