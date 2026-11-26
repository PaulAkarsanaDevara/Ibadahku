import type { Doa } from '@/types';
import { doaTambahan } from './doaTambahan';

let cache: Promise<Doa[]> | null = null;

// Doa tambahan diletakkan berdampingan dengan kategori yang sama
function gabung(dasar: Doa[]) {
  const semua = [...dasar, ...doaTambahan];
  const urutan = [...new Set(semua.map((d) => d.grup))];
  return semua.sort((a, b) => urutan.indexOf(a.grup) - urutan.indexOf(b.grup));
}

export function muatDoa(): Promise<Doa[]> {
  cache ??= fetch('/data/doa.json')
    .then((res) => {
      if (!res.ok) {
        throw new Error(
          res.status === 404
            ? 'Data doa belum tersedia. Jalankan "npm run seed:doa" terlebih dahulu.'
            : `Gagal memuat data doa (${res.status})`,
        );
      }
      return res.json() as Promise<Doa[]>;
    })
    .then(gabung)
    .catch((e: unknown) => {
      cache = null;
      throw e instanceof Error ? e : new Error('Tidak ada koneksi internet');
    });
  return cache;
}
