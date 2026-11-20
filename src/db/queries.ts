import type { JadwalCache } from '@/types';
import { getDb } from './idb';

export async function getJadwalCache(lokasiId: string, bulan: string) {
  return (await getDb()).get('jadwalCache', [lokasiId, bulan]);
}

export async function putJadwalCache(cache: JadwalCache) {
  await (await getDb()).put('jadwalCache', cache);
}
