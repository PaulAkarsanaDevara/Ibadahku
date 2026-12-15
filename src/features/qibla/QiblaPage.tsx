import SubNav from '@/components/SubNav';
import { tabSholat } from '@/components/navItems';
import { useState } from 'react';
import { Crosshair } from 'lucide-react';
import { diApk } from '@/native/platform';
import { getPosisi, type Koordinat } from '@/services/geo';
import { hitungBearing, selisihSudut } from '@/utils/bearing';
import CompassDial from './CompassDial';
import { useCompass } from './useCompass';

const KUNCI = 'koordinat';

function muatKoordinat(): Koordinat | null {
  try {
    return JSON.parse(localStorage.getItem(KUNCI) ?? 'null') as Koordinat | null;
  } catch {
    return null;
  }
}

export default function QiblaPage() {
  const [koordinat, setKoordinat] = useState<Koordinat | null>(muatKoordinat);
  const [memuat, setMemuat] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { heading, status, akurasi, aktifkan } = useCompass(koordinat);

  async function deteksi() {
    setMemuat(true);
    setError(null);
    try {
      const k = await getPosisi();
      localStorage.setItem(KUNCI, JSON.stringify(k));
      setKoordinat(k);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal mendeteksi lokasi');
    } finally {
      setMemuat(false);
    }
  }

  const bearing = koordinat ? hitungBearing(koordinat.lat, koordinat.lng) : null;
  const searah =
    bearing !== null && heading !== null && Math.abs(selisihSudut(bearing, heading)) <= 3;

  return (
    <section>
      <SubNav tabs={tabSholat} />
      <h1 className="font-display text-2xl sm:text-3xl">Arah Kiblat</h1>

      {bearing === null ? (
        <div className="mt-8 text-center">
          <p className="text-sm text-stone-500">
            Lokasi dibutuhkan untuk menghitung arah ke Ka&apos;bah. Lokasi tidak dikirim ke mana pun
            untuk perhitungan ini.
          </p>
          <button
            onClick={deteksi}
            disabled={memuat}
            className="mx-auto mt-4 flex min-h-[44px] items-center gap-2 rounded-md bg-brand-600 px-5 text-sm text-white disabled:opacity-50"
          >
            <Crosshair size={18} strokeWidth={1.75} />
            {memuat ? 'Mendeteksi…' : 'Gunakan lokasi saya'}
          </button>
          {error && <p className="mt-3 text-sm text-red-700 dark:text-red-400">{error}</p>}
        </div>
      ) : (
        <div className="mt-6">
          <CompassDial bearing={bearing} heading={heading} searah={searah} />

          <div className="mt-4 text-center">
            <p className="font-display text-4xl tabular-nums">{Math.round(bearing)}°</p>
            <p className="text-sm text-stone-500">dari arah utara, searah jarum jam</p>
            {searah && (
              <p className="mt-2 font-medium text-brand-700 dark:text-brand-300">
                Anda menghadap kiblat
              </p>
            )}
          </div>

          <div className="mt-6 flex flex-col items-center gap-2 text-center text-sm">
            {status === 'idle' && (
              <button
                onClick={aktifkan}
                className="min-h-[44px] rounded-md border border-brand-600 px-5 text-brand-700 dark:border-brand-300 dark:text-brand-300"
              >
                Aktifkan kompas
              </button>
            )}
            {status === 'aktif' && heading === null && (
              <p className="text-stone-500">
                Menunggu sensor. Perangkat tanpa sensor kompas hanya menampilkan sudut di atas.
              </p>
            )}
            {diApk && status === 'aktif' && heading !== null && akurasi !== null && akurasi < 2 && (
              <p className="text-stone-500">
                Kompas kurang akurat. Gerakkan HP membentuk angka 8 beberapa kali, jauh dari logam
                dan magnet.
              </p>
            )}
            {status === 'ditolak' && (
              <p className="text-stone-500">
                Izin sensor ditolak. Aktifkan lewat pengaturan {diApk ? 'aplikasi' : 'browser'},
                lalu muat ulang halaman.
              </p>
            )}
            {status === 'tidak-didukung' && (
              <p className="text-stone-500">Perangkat ini tidak mendukung sensor kompas.</p>
            )}
            <button
              onClick={deteksi}
              disabled={memuat}
              className="min-h-[44px] text-stone-500 underline-offset-2 hover:underline disabled:opacity-50"
            >
              {memuat ? 'Mendeteksi…' : 'Perbarui lokasi'}
            </button>
            {error && <p className="text-red-700 dark:text-red-400">{error}</p>}
          </div>
        </div>
      )}
    </section>
  );
}
