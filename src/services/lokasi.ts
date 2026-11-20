import { config } from '@/config';
import type { Lokasi } from '@/types';
import { getJson, HttpError } from './http';

interface ApiResponse<T> {
  status: boolean;
  message: string;
  data: T;
}

export async function cariKota(keyword: string): Promise<Lokasi[]> {
  const kata = keyword.trim();
  if (kata.length < 3) return [];
  try {
    const res = await getJson<ApiResponse<Lokasi[]>>(
      `${config.prayerApi}/sholat/kota/cari/${encodeURIComponent(kata)}`,
    );
    return res.status ? res.data : [];
  } catch (e) {
    if (e instanceof HttpError && e.status === 404) return [];
    throw e;
  }
}
