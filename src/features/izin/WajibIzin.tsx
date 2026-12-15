import { BellRing, Check, MapPin, type LucideIcon } from 'lucide-react';
import { diApk } from '@/native/platform';
import { useIzinWajib, type StatusIzin } from './useIzinWajib';

interface BarisProps {
  ikon: LucideIcon;
  judul: string;
  ket: string;
  status: StatusIzin;
  sibuk?: boolean;
  onIzinkan: () => void;
}

function Baris({ ikon: Ikon, judul, ket, status, sibuk, onIzinkan }: BarisProps) {
  return (
    <li className="py-4">
      <div className="flex items-start gap-3">
        <Ikon
          size={22}
          strokeWidth={1.5}
          className="mt-0.5 shrink-0 text-brand-600 dark:text-brand-300"
        />
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-medium">{judul}</p>
          <p className="text-sm text-stone-500">{ket}</p>
        </div>
        {status === 'ok' && (
          <Check
            size={20}
            aria-label="Aktif"
            className="shrink-0 text-brand-600 dark:text-brand-300"
          />
        )}
      </div>
      {status === 'ditolak' && (
        <p role="alert" className="mt-2 text-sm text-red-700 dark:text-red-400">
          {diApk
            ? 'Izin diblokir. Buka setelan aplikasi Ibadahku di HP, izinkan, lalu ketuk Coba lagi.'
            : 'Izin diblokir. Buka pengaturan situs lewat ikon di samping alamat (atau setelan aplikasi di HP), pilih Izinkan, lalu ketuk Coba lagi.'}
        </p>
      )}
      {status !== 'ok' && (
        <button
          onClick={onIzinkan}
          className="mt-3 min-h-[48px] w-full rounded-md bg-brand-700 text-white active:opacity-90 dark:bg-brand-600"
        >
          {sibuk ? 'Mencari lokasi…' : status === 'ditolak' ? 'Coba lagi' : 'Izinkan'}
        </button>
      )}
    </li>
  );
}

export default function WajibIzin() {
  const { notif, lokasi, mencari, izinkanNotif, izinkanLokasi } = useIzinWajib();

  if (lokasi === 'cek' || (lokasi === 'ok' && notif === 'ok')) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end bg-black/60 sm:items-center sm:justify-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Aktifkan izin"
        className="max-h-[90dvh] w-full overflow-y-auto rounded-t-xl bg-paper px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-5 sm:max-w-md sm:rounded-xl dark:bg-night"
      >
        <h2 className="font-display text-xl">Aktifkan lokasi dan notifikasi</h2>
        <p className="mt-1 text-sm text-stone-500">
          Keduanya diperlukan agar jadwal dan pengingat sholat sesuai dengan tempatmu.
        </p>
        <ul className="mt-2 divide-y divide-stone-300/70 dark:divide-neutral-800">
          <Baris
            ikon={MapPin}
            judul="Lokasi"
            ket="Untuk menentukan kota jadwal sholat."
            status={lokasi}
            sibuk={mencari}
            onIzinkan={izinkanLokasi}
          />
          <Baris
            ikon={BellRing}
            judul="Notifikasi"
            ket="Untuk pengingat saat waktu sholat tiba."
            status={notif}
            onIzinkan={izinkanNotif}
          />
        </ul>
        <p className="mt-2 text-xs leading-relaxed text-stone-500">
          Titik lokasi dibulatkan sekitar 1 km lalu dikirim ke nominatim.openstreetmap.org untuk
          mengetahui nama wilayah dan kota. Nama kota itu dicari di api.myquran.com. Izin bisa
          dicabut kapan saja lewat {diApk ? 'setelan aplikasi di HP' : 'pengaturan browser'}.
        </p>
      </div>
    </div>
  );
}
