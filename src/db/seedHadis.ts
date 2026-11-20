import type { Hadis } from '@/types';
import { getDb } from './idb';
import { idHadis } from './queries';

interface HadisMentah {
  nomor: number;
  arab: string;
  indo: string;
}

const UKURAN_BATCH = 500;

export type FaseUnduh = 'unduh' | 'simpan';

export async function unduhKitab(
  kitab: { id: string; nama: string },
  onProgress: (fase: FaseUnduh, persen: number) => void,
) {
  onProgress('unduh', 0);
  let res: Response;
  try {
    res = await fetch(`/data/hadis/${kitab.id}.json`);
  } catch {
    throw new Error('Tidak ada koneksi internet');
  }
  if (!res.ok) {
    throw new Error(
      res.status === 404
        ? 'Data belum tersedia. Jalankan "npm run seed:hadis" terlebih dahulu.'
        : `Gagal mengunduh kitab (${res.status})`,
    );
  }
  const mentah = (await res.json()) as HadisMentah[];

  const db = await getDb();
  try {
    for (let i = 0; i < mentah.length; i += UKURAN_BATCH) {
      const tx = db.transaction('hadis', 'readwrite');
      await Promise.all([
        ...mentah.slice(i, i + UKURAN_BATCH).map((h) => {
          const data: Hadis = {
            id: idHadis(kitab.id, h.nomor),
            kitabId: kitab.id,
            nomor: h.nomor,
            arab: h.arab,
            indo: h.indo,
          };
          return tx.store.put(data);
        }),
        tx.done,
      ]);
      onProgress('simpan', Math.round((Math.min(i + UKURAN_BATCH, mentah.length) / mentah.length) * 100));
    }
  } catch {
    throw new Error('Penyimpanan perangkat penuh atau tidak dapat diakses');
  }

  await db.put('kitabHadis', { id: kitab.id, nama: kitab.nama, jumlah: mentah.length });
}
