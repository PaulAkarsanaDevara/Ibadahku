import { SEED_VERSION } from '@/config';
import type { Ayat, Surah, Tafsir } from '@/types';
import { getDb } from './idb';
import { getSeedVersion } from './queries';

const JUMLAH_SURAH = 114;

async function ambil<T>(path: string): Promise<T> {
  const res = await fetch(path);
  if (!res.ok) {
    throw new Error(
      res.status === 404
        ? 'Data belum tersedia. Jalankan "npm run seed:fetch" terlebih dahulu.'
        : `Gagal memuat ${path} (${res.status})`,
    );
  }
  return res.json() as Promise<T>;
}

const jeda = () => new Promise<void>((r) => setTimeout(r, 0));

export async function perluSeed() {
  return (await getSeedVersion()) < SEED_VERSION;
}

export async function jalankanSeed(onProgress: (persen: number) => void) {
  const db = await getDb();

  const daftar = await ambil<Surah[]>('/data/surah.json');
  const tx = db.transaction('surah', 'readwrite');
  await Promise.all([...daftar.map((s) => tx.store.put(s)), tx.done]);
  onProgress(1);

  for (let n = 1; n <= JUMLAH_SURAH; n++) {
    const [ayat, tafsir] = await Promise.all([
      ambil<Ayat[]>(`/data/ayat/${n}.json`),
      ambil<Tafsir[]>(`/data/tafsir/${n}.json`),
    ]);

    const t = db.transaction(['ayat', 'tafsir'], 'readwrite');
    await Promise.all([
      ...ayat.map((a) => t.objectStore('ayat').put(a)),
      ...tafsir.map((f) => t.objectStore('tafsir').put(f)),
      t.done,
    ]);

    onProgress(Math.round((n / JUMLAH_SURAH) * 100));
    await jeda();
  }

  await db.put('setting', SEED_VERSION, 'seedVersion');
}
