import { useEffect, useState } from 'react';
import { ExternalLink, MapPin, Navigation } from 'lucide-react';
import EmptyState from '@/components/EmptyState';
import Loader from '@/components/Loader';
import SubNav from '@/components/SubNav';
import { tabSholat } from '@/components/navItems';
import { diApk } from '@/native/platform';
import { getPosisi } from '@/services/geo';
import { cariMasjid, formatJarak, OPSI_RADIUS, type Masjid } from '@/services/masjid';

const KUNCI_IZIN = 'masjidIzin';

type Hasil = { kunci: string; data: Masjid[] } | { kunci: string; galat: string };

function bacaIzin() {
  try {
    return localStorage.getItem(KUNCI_IZIN) === '1';
  } catch {
    return false;
  }
}

function simpanIzin(nilai: boolean) {
  try {
    if (nilai) localStorage.setItem(KUNCI_IZIN, '1');
    else localStorage.removeItem(KUNCI_IZIN);
  } catch {
    /* penyimpanan tidak tersedia */
  }
}

function Persetujuan({ onSetuju }: { onSetuju: () => void }) {
  if (diApk) return <PersetujuanApk onSetuju={onSetuju} />;

  return (
    <div className="mt-4 rounded-md border border-stone-300 px-4 py-4 dark:border-neutral-700">
      <p className="font-medium">Cari masjid di sekitar Anda</p>
      <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-neutral-300">
        Untuk menampilkan masjid terdekat, aplikasi memakai lokasi perangkat Anda. Yang dikirim
        bukan posisi tepat, melainkan titik kotak berukuran sekitar 1 km. Titik itu dikirim ke
        server Ibadahku, yang meneruskannya ke server Overpass API, yaitu layanan data OpenStreetMap
        yang dijalankan beberapa penyedia publik (overpass.private.coffee, overpass.kumi.systems,
        dan overpass-api.de). Jarak ke tiap masjid dihitung di perangkat Anda.
      </p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-stone-600 dark:text-neutral-300">
        <li>
          Server Ibadahku menyimpan hasil pencarian per kotak area sebagai cache, tanpa identitas
          Anda. Penyedia hosting dan server Overpass bisa mencatat alamat IP seperti layanan web
          pada umumnya.
        </li>
        <li>
          Bila server Ibadahku tidak tersedia atau gagal, titik kotak yang sama dikirim langsung
          dari perangkat Anda ke server Overpass, termasuk overpass.openstreetmap.fr.
        </li>
        <li>Izin ini bisa dicabut kapan saja dari halaman ini.</li>
      </ul>
      <button
        onClick={onSetuju}
        className="mt-4 min-h-[44px] w-full rounded-md bg-brand-600 px-5 text-sm text-white sm:w-auto"
      >
        Izinkan dan cari masjid
      </button>
    </div>
  );
}

function ItemMasjid({ m }: { m: Masjid }) {
  const rute = `https://www.google.com/maps/dir/?api=1&destination=${m.lat},${m.lng}`;
  const peta = `https://www.openstreetmap.org/?mlat=${m.lat}&mlon=${m.lng}#map=18/${m.lat}/${m.lng}`;
  const tautan =
    'flex min-h-[44px] items-center gap-1.5 text-sm text-brand-700 dark:text-brand-300';

  return (
    <li className="py-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-medium">{m.nama}</p>
          <p className="text-sm text-stone-500">
            {m.jenis} · {m.arah}
          </p>
          {m.alamat && <p className="mt-0.5 text-sm text-stone-500">{m.alamat}</p>}
        </div>
        <p className="shrink-0 font-display text-lg tabular-nums text-brand-700 dark:text-brand-300">
          {formatJarak(m.jarak)}
        </p>
      </div>
      <div className="mt-1 flex gap-5">
        <a href={rute} target="_blank" rel="noopener noreferrer" className={tautan}>
          <Navigation size={15} strokeWidth={1.75} /> Rute
        </a>
        <a href={peta} target="_blank" rel="noopener noreferrer" className={tautan}>
          <ExternalLink size={15} strokeWidth={1.75} /> Lihat di peta
        </a>
      </div>
    </li>
  );
}

function PersetujuanApk({ onSetuju }: { onSetuju: () => void }) {
  return (
    <div className="mt-4 rounded-md border border-stone-300 px-4 py-4 dark:border-neutral-700">
      <p className="font-medium">Cari masjid di sekitar Anda</p>
      <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-neutral-300">
        Untuk menampilkan masjid terdekat, aplikasi memakai lokasi perangkat Anda. Yang dikirim
        bukan posisi tepat, melainkan titik kotak berukuran sekitar 1 km. Titik itu dikirim langsung
        dari perangkat Anda ke server Overpass API, yaitu layanan data OpenStreetMap yang dijalankan
        beberapa penyedia publik (overpass.openstreetmap.fr, overpass.private.coffee,
        overpass.kumi.systems, dan overpass-api.de). Jarak ke tiap masjid dihitung di perangkat
        Anda.
      </p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-stone-600 dark:text-neutral-300">
        <li>Server Overpass bisa mencatat alamat IP seperti layanan web pada umumnya.</li>
        <li>Izin ini bisa dicabut kapan saja dari halaman ini.</li>
      </ul>
      <button
        onClick={onSetuju}
        className="mt-4 min-h-[44px] w-full rounded-md bg-brand-600 px-5 text-sm text-white sm:w-auto"
      >
        Izinkan dan cari masjid
      </button>
    </div>
  );
}

export default function MasjidPage() {
  const [izin, setIzin] = useState(bacaIzin);
  const [radius, setRadius] = useState(OPSI_RADIUS[1]);
  const [ulang, setUlang] = useState(0);
  const [hasil, setHasil] = useState<Hasil | null>(null);

  const kunci = `${radius}:${ulang}`;

  useEffect(() => {
    if (!izin) return;
    let batal = false;
    (async () => {
      try {
        const posisi = await getPosisi();
        const data = await cariMasjid(posisi, radius);
        if (!batal) setHasil({ kunci, data });
      } catch (e) {
        if (!batal) {
          setHasil({ kunci, galat: e instanceof Error ? e.message : 'Gagal mencari masjid' });
        }
      }
    })();
    return () => {
      batal = true;
    };
  }, [izin, radius, kunci]);

  const setuju = () => {
    simpanIzin(true);
    setIzin(true);
  };

  const cabut = () => {
    simpanIzin(false);
    setIzin(false);
    setHasil(null);
  };

  const terbaru = hasil && hasil.kunci === kunci ? hasil : null;

  return (
    <section>
      <SubNav tabs={tabSholat} />
      <h1 className="font-display text-2xl sm:text-3xl">Masjid Terdekat</h1>

      {!izin ? (
        <Persetujuan onSetuju={setuju} />
      ) : (
        <>
          <div className="mt-4 inline-flex w-full overflow-hidden rounded-md border border-stone-300 sm:w-auto dark:border-neutral-700">
            {OPSI_RADIUS.map((r) => (
              <button
                key={r}
                onClick={() => setRadius(r)}
                aria-pressed={radius === r}
                className={`min-h-[44px] flex-1 px-5 text-sm sm:flex-none ${
                  radius === r ? 'bg-brand-600 text-white' : 'text-stone-600 dark:text-neutral-300'
                }`}
              >
                {r / 1000} km
              </button>
            ))}
          </div>

          {!terbaru && <Loader />}

          {terbaru && 'galat' in terbaru && (
            <EmptyState
              title="Masjid belum bisa dimuat"
              description={terbaru.galat}
              onRetry={() => setUlang((n) => n + 1)}
            />
          )}

          {terbaru && 'data' in terbaru && (
            <>
              <p className="mt-4 flex items-center gap-1.5 text-sm text-stone-500">
                <MapPin size={14} strokeWidth={1.75} />
                {terbaru.data.length > 0
                  ? `${terbaru.data.length} tempat ditemukan dalam ${radius / 1000} km`
                  : `Tidak ada masjid tercatat dalam ${radius / 1000} km`}
              </p>
              {terbaru.data.length > 0 && (
                <ul className="mt-1 divide-y divide-stone-300/70 border-y border-stone-300/70 dark:divide-neutral-800 dark:border-neutral-800">
                  {terbaru.data.map((m) => (
                    <ItemMasjid key={m.id} m={m} />
                  ))}
                </ul>
              )}
            </>
          )}

          <p className="mt-4 text-xs leading-relaxed text-stone-500">
            Data &copy; kontributor OpenStreetMap (lisensi ODbL), diambil lewat Overpass API. Data
            peta dikerjakan relawan sehingga bisa belum lengkap atau kurang akurat. Tombol Rute dan
            Lihat di peta membuka situs luar di tab baru.
          </p>
          <button
            onClick={cabut}
            className="mt-1 min-h-[44px] text-sm text-red-700 dark:text-red-400"
          >
            Cabut izin lokasi untuk fitur ini
          </button>
        </>
      )}
    </section>
  );
}
