import { createHash } from 'node:crypto';
import { Redis } from '@upstash/redis';
import type { JenisSunnah } from './sunnah.js';

export const WAKTU = ['imsak', 'subuh', 'dzuhur', 'ashar', 'maghrib', 'isya'] as const;
export type Waktu = (typeof WAKTU)[number];

export const judulNotif = (label: string, menitSebelum: number) =>
  menitSebelum > 0 ? `${menitSebelum} menit lagi ${label}` : `Waktu ${label}`;

export const LABEL: Record<Waktu, string> = {
  imsak: 'Imsak',
  subuh: 'Subuh',
  dzuhur: 'Dzuhur',
  ashar: 'Ashar',
  maghrib: 'Maghrib',
  isya: 'Isya',
};

export const AKHIR_WAKTU: Partial<Record<Waktu, { akhir: Waktu | 'terbit'; penanda: string }>> = {
  subuh: { akhir: 'terbit', penanda: 'matahari terbit' },
  dzuhur: { akhir: 'ashar', penanda: 'masuk waktu Ashar' },
  ashar: { akhir: 'maghrib', penanda: 'masuk waktu Maghrib' },
  maghrib: { akhir: 'isya', penanda: 'masuk waktu Isya' },
};

export interface Langganan {
  endpoint: string;
  keys: { p256dh: string; auth: string };
  lokasiId: string;
  lokasiNama: string;
  tz: string;
  waktu: Waktu[];
  menitSebelum?: number;
  /** Menit dari adzan ke iqamah per waktu sholat; kosong bila tidak mau notifikasi iqamah */
  iqamah?: Partial<Record<Waktu, number>>;
  /** Menit sebelum waktu sholat habis; 0 bila tidak mau diperingatkan */
  menitAkhir?: number;
  sunnah?: JenisSunnah[];
  versiApp?: string;
  updatedAt: number;
}

export const KUNCI_LANGGANAN = 'push:langganan';

export const redis = () => Redis.fromEnv();

export const idLangganan = (endpoint: string) =>
  createHash('sha256').update(endpoint).digest('hex');

export const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

export async function bacaBody(request: Request): Promise<unknown> {
  const teks = await request.text();
  if (teks.length > 4096) throw new Error('Permintaan terlalu besar');
  return JSON.parse(teks);
}

export function zonaValid(tz: string): boolean {
  try {
    new Intl.DateTimeFormat('en', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export function waktuLokal(sekarang: Date, tz: string) {
  const bagian = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: tz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(sekarang)
      .map((p) => [p.type, p.value]),
  );
  return {
    tanggal: `${bagian.year}-${bagian.month}-${bagian.day}`,
    bulan: `${bagian.year}-${bagian.month}`,
    menit: Number(bagian.hour) * 60 + Number(bagian.minute),
  };
}
