import { addDays } from 'date-fns';
import { keHijriah } from '@/utils/hijri';

export interface HariRamadhan {
  ke: number;
  tanggal: Date;
}

export interface InfoRamadhan {
  tahun: number;
  hari: HariRamadhan[];
}

const siang = (d: Date, geser: number) => {
  const t = addDays(d, geser);
  t.setHours(12, 0, 0, 0);
  return t;
};

/** Ramadhan yang sedang berlangsung, atau yang berikutnya bila belum/sudah lewat. */
export function cariRamadhan(sekarang: Date): InfoRamadhan | null {
  // Mundur 30 hari supaya sehari setelah Ramadhan masih menampilkan tahun yang sama
  for (let i = -30; i <= 400; i++) {
    const h = keHijriah(siang(sekarang, i));
    if (h.bulan !== 9 || h.hari !== 1) continue;
    const hari: HariRamadhan[] = [];
    for (let k = 0; k < 30; k++) {
      const tanggal = siang(sekarang, i + k);
      const hk = keHijriah(tanggal);
      if (hk.bulan !== 9) break;
      hari.push({ ke: hk.hari, tanggal });
    }
    return { tahun: h.tahun, hari };
  }
  return null;
}

export interface Catatan {
  puasa: number[];
  tarawih: number[];
  juz: number;
  targetKhatam: number;
}

export const CATATAN_AWAL: Catatan = { puasa: [], tarawih: [], juz: 0, targetKhatam: 1 };

const kunci = (tahun: number) => `ramadhan-${tahun}`;

export function bacaCatatan(tahun: number): Catatan {
  try {
    const mentah = localStorage.getItem(kunci(tahun));
    if (!mentah) return CATATAN_AWAL;
    return { ...CATATAN_AWAL, ...(JSON.parse(mentah) as Partial<Catatan>) };
  } catch {
    return CATATAN_AWAL;
  }
}

export function simpanCatatan(tahun: number, c: Catatan) {
  try {
    localStorage.setItem(kunci(tahun), JSON.stringify(c));
  } catch {
    /* penyimpanan penuh atau diblokir */
  }
}

export const JUZ_TOTAL = 30;
