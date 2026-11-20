import type { Doa } from '@/types';

let cache: Promise<Doa[]> | null = null;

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
    .catch((e: unknown) => {
      cache = null;
      throw e instanceof Error ? e : new Error('Tidak ada koneksi internet');
    });
  return cache;
}
