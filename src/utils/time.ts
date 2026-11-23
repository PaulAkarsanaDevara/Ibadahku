import { addDays, format } from 'date-fns';
import type { JadwalBulan, JadwalHari, WaktuSholat } from '@/types';

export const WAKTU_TAMPIL: { key: WaktuSholat; label: string }[] = [
  { key: 'imsak', label: 'Imsak' },
  { key: 'subuh', label: 'Subuh' },
  { key: 'dzuhur', label: 'Dzuhur' },
  { key: 'ashar', label: 'Ashar' },
  { key: 'maghrib', label: 'Maghrib' },
  { key: 'isya', label: 'Isya' },
];

export const KOLOM_JADWAL: { key: WaktuSholat | 'terbit'; label: string }[] = [
  ...WAKTU_TAMPIL.slice(0, 2),
  { key: 'terbit', label: 'Terbit' },
  ...WAKTU_TAMPIL.slice(2),
];

const WAKTU_HITUNG = WAKTU_TAMPIL.filter((w) => w.key !== 'imsak');

export const kunciHari = (d: Date) => format(d, 'yyyy-MM-dd');
export const kunciBulan = (d: Date) => format(d, 'yyyy-MM');

export function keTanggal(dasar: Date, hhmm: string): Date {
  const [h, m] = hhmm.split(':').map(Number);
  const d = new Date(dasar);
  d.setHours(h, m, 0, 0);
  return d;
}

export interface WaktuBerikutnya {
  key: WaktuSholat;
  label: string;
  at: Date;
  besok: boolean;
}

export function cariWaktuBerikutnya(
  hariIni: JadwalHari | undefined,
  besok: JadwalHari | undefined,
  now: Date,
): WaktuBerikutnya | null {
  if (hariIni) {
    for (const w of WAKTU_HITUNG) {
      const at = keTanggal(now, hariIni[w.key]);
      if (at > now) return { ...w, at, besok: false };
    }
  }
  if (besok) {
    const w = WAKTU_HITUNG[0];
    return { ...w, at: keTanggal(addDays(now, 1), besok[w.key]), besok: true };
  }
  return null;
}

export function ambilHari(data: JadwalBulan | undefined, d: Date) {
  return data?.[kunciHari(d)];
}

export function formatHitungMundur(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return [h, m, s].map((n) => String(n).padStart(2, '0')).join(':');
}
