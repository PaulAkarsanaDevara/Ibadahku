import { redis, type Waktu } from './umum.js';

export type JadwalHari = Record<Waktu, string> & {
  tanggal: string;
  terbit?: string;
  dhuha?: string;
};
export type JadwalBulan = Record<string, JadwalHari>;

const API = process.env.PRAYER_API_BASE ?? 'https://api.myquran.com/v3';
const TTL_DETIK = 7 * 24 * 3600;

export async function ambilJadwal(lokasiId: string, bulan: string): Promise<JadwalBulan | null> {
  const kunci = `push:jadwal:${lokasiId}:${bulan}`;
  const db = redis();
  const cache = await db.get<JadwalBulan>(kunci);
  if (cache) return cache;

  const res = await fetch(`${API}/sholat/jadwal/${lokasiId}/${bulan}`);
  if (!res.ok) return null;
  const body = (await res.json()) as { status: boolean; data?: { jadwal?: JadwalBulan } };
  const jadwal = body.status ? body.data?.jadwal : undefined;
  if (!jadwal) return null;

  await db.set(kunci, jadwal, { ex: TTL_DETIK });
  return jadwal;
}
