import { useCallback, useEffect, useState } from 'react';
import { AdzanNative, type StatusAdzanNative } from '@/native/adzan';

const TOMBOL = 'min-h-[44px] text-sm text-brand-700 dark:text-brand-300';

/** Uji dan pemeriksaan pemutar adzan bawaan APK */
export default function AdzanApkSettings() {
  const [status, setStatus] = useState<StatusAdzanNative | null>(null);

  const segarkan = useCallback(() => {
    AdzanNative.status()
      .then(setStatus)
      .catch(() => setStatus(null));
  }, []);

  useEffect(() => {
    segarkan();
    // Pengguna kembali dari layar setelan sistem
    document.addEventListener('visibilitychange', segarkan);
    return () => document.removeEventListener('visibilitychange', segarkan);
  }, [segarkan]);

  return (
    <div className="mt-1">
      <div className="flex flex-wrap gap-x-5">
        <button className={TOMBOL} onClick={() => void AdzanNative.tes({ subuh: false })}>
          Tes suara adzan
        </button>
        <button className={TOMBOL} onClick={() => void AdzanNative.tes({ subuh: true })}>
          Tes adzan Subuh
        </button>
        <button className={TOMBOL} onClick={() => void AdzanNative.hentikan()}>
          Hentikan
        </button>
      </div>
      {status && !status.alarmTepat && (
        <p className="text-sm text-red-700 dark:text-red-400">
          Izin alarm tepat waktu belum aktif, jadi adzan bisa terlambat.{' '}
          <button className="underline" onClick={() => void AdzanNative.bukaPengaturanAlarm()}>
            Aktifkan
          </button>
        </p>
      )}
      {status?.dibatasiBaterai && (
        <p className="text-sm text-red-700 dark:text-red-400">
          Penghemat baterai bisa mematikan adzan saat aplikasi ditutup.{' '}
          <button className="underline" onClick={() => void AdzanNative.bukaPengaturanBaterai()}>
            Izinkan tanpa batas
          </button>
        </p>
      )}
    </div>
  );
}
