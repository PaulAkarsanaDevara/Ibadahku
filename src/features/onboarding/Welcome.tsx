import { useState } from 'react';
import { BellRing, BookOpen, MapPin, Moon, WifiOff } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import LocationPicker from '@/features/setting/LocationPicker';
import { setLokasi, setNotifAktif } from '@/features/setting/settingSlice';
import { mintaIzin, notifDidukung } from '@/services/notification';
import { WAKTU_TAMPIL } from '@/utils/time';

const KUNCI = 'onboardingSelesai';

const sudahSelesai = () =>
  localStorage.getItem(KUNCI) === '1' || localStorage.getItem('lokasi') !== null;

const fitur = [
  { ikon: Moon, teks: 'Jadwal sholat dan hitung mundur untuk kotamu' },
  { ikon: BookOpen, teks: "Al-Qur'an, hadis, doa, dan dzikir dalam satu tempat" },
  { ikon: WifiOff, teks: 'Data tersimpan di perangkat, bisa dibuka tanpa internet' },
];

const LANGKAH = 3;

export default function Welcome() {
  const dispatch = useAppDispatch();
  const lokasiNama = useAppSelector((s) => s.setting.lokasiNama);
  const [selesai, setSelesai] = useState(sudahSelesai);
  const [langkah, setLangkah] = useState(0);
  const [pilihLokasi, setPilihLokasi] = useState(false);
  const [izinDitolak, setIzinDitolak] = useState(false);

  if (selesai) return null;

  const tutup = () => {
    localStorage.setItem(KUNCI, '1');
    setSelesai(true);
  };
  const lanjut = () => (langkah === LANGKAH - 1 ? tutup() : setLangkah((n) => n + 1));

  async function aktifkanNotif() {
    if (!notifDidukung() || (await mintaIzin()) !== 'granted') {
      setIzinDitolak(true);
      return;
    }
    for (const w of WAKTU_TAMPIL) {
      if (w.key !== 'imsak') dispatch(setNotifAktif({ key: w.key, aktif: true }));
    }
    tutup();
  }

  return (
    <div
      role="dialog"
      aria-label="Selamat datang"
      className="fixed inset-0 z-[35] flex flex-col overflow-y-auto bg-paper px-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-[calc(1.5rem+env(safe-area-inset-top))] dark:bg-night"
    >
      <div className="flex justify-end">
        <button onClick={tutup} className="min-h-[44px] px-2 text-sm text-stone-500">
          Lewati
        </button>
      </div>

      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-6">
        {langkah === 0 && (
          <>
            <h1 className="font-display text-3xl">Selamat datang di Ibadahku</h1>
            <p className="mt-2 text-stone-500">Teman ibadah harian yang ringkas.</p>
            <ul className="mt-8 space-y-5">
              {fitur.map(({ ikon: Ikon, teks }) => (
                <li key={teks} className="flex items-start gap-3">
                  <Ikon
                    size={22}
                    strokeWidth={1.5}
                    className="mt-0.5 shrink-0 text-brand-600 dark:text-brand-300"
                  />
                  <span className="text-[15px] leading-relaxed">{teks}</span>
                </li>
              ))}
            </ul>
          </>
        )}

        {langkah === 1 && (
          <>
            <MapPin size={28} strokeWidth={1.5} className="text-brand-600 dark:text-brand-300" />
            <h1 className="mt-3 font-display text-2xl">Pilih kotamu</h1>
            <p className="mt-2 text-sm text-stone-500">
              Lokasi dipakai untuk menghitung jadwal sholat. Kamu bisa mengubahnya kapan saja di
              Setelan.
            </p>
            <button
              onClick={() => setPilihLokasi(true)}
              className="mt-6 flex min-h-[52px] items-center justify-between gap-3 border-y border-stone-300/70 text-left dark:border-neutral-800"
            >
              <span className="min-w-0 truncate text-[15px]">{lokasiNama}</span>
              <span className="shrink-0 text-sm text-brand-700 dark:text-brand-300">Ubah</span>
            </button>
          </>
        )}

        {langkah === 2 && (
          <>
            <BellRing size={28} strokeWidth={1.5} className="text-brand-600 dark:text-brand-300" />
            <h1 className="mt-3 font-display text-2xl">Pengingat sholat</h1>
            <p className="mt-2 text-sm text-stone-500">
              Terima notifikasi saat waktu sholat tiba. Notifikasi paling andal saat aplikasi
              terbuka atau berjalan di latar belakang.
            </p>
            {izinDitolak && (
              <p className="mt-4 text-sm text-red-700 dark:text-red-400">
                Notifikasi tidak aktif. Izinkan lewat pengaturan situs di browser, atau atur nanti
                di Setelan.
              </p>
            )}
          </>
        )}
      </div>

      <div className="mx-auto w-full max-w-sm">
        <div className="mb-4 flex justify-center gap-1.5" aria-hidden>
          {Array.from({ length: LANGKAH }, (_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                i === langkah ? 'w-6 bg-brand-600' : 'w-1.5 bg-stone-300 dark:bg-neutral-700'
              }`}
            />
          ))}
        </div>
        {langkah === LANGKAH - 1 ? (
          <div className="space-y-2">
            <button
              onClick={aktifkanNotif}
              className="min-h-[48px] w-full rounded-md bg-brand-700 text-white active:opacity-90 dark:bg-brand-600"
            >
              Aktifkan pengingat
            </button>
            <button onClick={tutup} className="min-h-[48px] w-full text-sm text-stone-500">
              Nanti saja
            </button>
          </div>
        ) : (
          <button
            onClick={lanjut}
            className="min-h-[48px] w-full rounded-md bg-brand-700 text-white active:opacity-90 dark:bg-brand-600"
          >
            Lanjut
          </button>
        )}
      </div>

      {pilihLokasi && (
        <LocationPicker
          onTutup={() => setPilihLokasi(false)}
          onPilih={(l) => {
            dispatch(setLokasi(l));
            setPilihLokasi(false);
          }}
        />
      )}
    </div>
  );
}
