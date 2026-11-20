import type { PaketDzikir } from '@/types';

const cache = new Map<string, Promise<PaketDzikir>>();

export function muatDzikir(id: string): Promise<PaketDzikir> {
  let janji = cache.get(id);
  if (!janji) {
    janji = fetch(`/data/dzikir/${id}.json`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(
            res.status === 404
              ? 'Data dzikir belum tersedia. Jalankan "npm run seed:dzikir" terlebih dahulu.'
              : `Gagal memuat data dzikir (${res.status})`,
          );
        }
        return res.json() as Promise<PaketDzikir>;
      })
      .catch((e: unknown) => {
        cache.delete(id);
        throw e instanceof Error ? e : new Error('Tidak ada koneksi internet');
      });
    cache.set(id, janji);
  }
  return janji;
}
