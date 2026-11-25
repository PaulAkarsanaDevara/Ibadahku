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

// Isya sengaja tidak ada: akhirnya Subuh, sehingga peringatannya akan membangunkan orang
export const AKHIR_WAKTU = [
  { key: 'subuh', label: 'Subuh', akhir: 'terbit', penanda: 'matahari terbit' },
  { key: 'dzuhur', label: 'Dzuhur', akhir: 'ashar', penanda: 'masuk waktu Ashar' },
  { key: 'ashar', label: 'Ashar', akhir: 'maghrib', penanda: 'masuk waktu Maghrib' },
  { key: 'maghrib', label: 'Maghrib', akhir: 'isya', penanda: 'masuk waktu Isya' },
] as const;

const WAKTU_HITUNG = WAKTU_TAMPIL.filter((w) => w.key !== 'imsak');

export const keMenit = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};
export const keJam = (menit: number) =>
  `${String(Math.floor(menit / 60)).padStart(2, '0')}:${String(menit % 60).padStart(2, '0')}`;

export interface WaktuTerlarang {
  label: string;
  mulai: string;
  selesai: string;
}

const MENIT_ISTIWA = 10;
const MENIT_SENJA = 15;
const MENIT_TERBIT_DEFAULT = 15;

export function hitungWaktuTerlarang(hari: JadwalHari): WaktuTerlarang[] {
  return [
    {
      label: 'Saat matahari terbit',
      mulai: hari.terbit,
      selesai: hari.dhuha || keJam(keMenit(hari.terbit) + MENIT_TERBIT_DEFAULT),
    },
    {
      label: 'Tengah hari (istiwa)',
      mulai: keJam(keMenit(hari.dzuhur) - MENIT_ISTIWA),
      selesai: hari.dzuhur,
    },
    {
      label: 'Menjelang matahari terbenam',
      mulai: keJam(keMenit(hari.maghrib) - MENIT_SENJA),
      selesai: hari.maghrib,
    },
  ];
}

// Awal sepertiga malam terakhir (menit dalam sehari), dihitung dari Maghrib sampai Subuh.
export function menitSepertigaMalam(maghrib: string, subuh: string) {
  const m = keMenit(maghrib);
  const panjang = keMenit(subuh) + 1440 - m;
  return (m + Math.round((panjang * 2) / 3)) % 1440;
}

export function hitungSepertigaMalam(hari: JadwalHari, besok?: JadwalHari) {
  const subuh = (besok ?? hari).subuh;
  return { mulai: keJam(menitSepertigaMalam(hari.maghrib, subuh)), selesai: subuh };
}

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
