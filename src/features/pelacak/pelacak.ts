import type { WaktuSholat } from '@/types';
import { WAKTU_TAMPIL } from '@/utils/time';

export type WaktuFardhu = Exclude<WaktuSholat, 'imsak'>;
export type Status = 'jamaah' | 'sendiri' | 'terlewat';

export const FARDHU = WAKTU_TAMPIL.filter((w) => w.key !== 'imsak') as {
  key: WaktuFardhu;
  label: string;
}[];

export const STATUS: { key: Status; label: string; singkat: string }[] = [
  { key: 'jamaah', label: 'Jamaah', singkat: 'J' },
  { key: 'sendiri', label: 'Sendiri', singkat: 'S' },
  { key: 'terlewat', label: 'Terlewat', singkat: 'T' },
];

export const QADHA_MAKS = 99_999;

export type CatatanHari = Partial<Record<WaktuFardhu, Status>>;

export interface Pelacak {
  /** Kunci: tanggal yyyy-MM-dd */
  harian: Record<string, CatatanHari>;
  qadha: Record<WaktuFardhu, number>;
}

const KUNCI = 'pelacakSholat';

const qadhaKosong: Pelacak['qadha'] = { subuh: 0, dzuhur: 0, ashar: 0, maghrib: 0, isya: 0 };

const batasi = (n: number) => Math.min(QADHA_MAKS, Math.max(0, Math.trunc(n) || 0));

export function bacaPelacak(): Pelacak {
  try {
    const t = JSON.parse(localStorage.getItem(KUNCI) ?? 'null') as Partial<Pelacak> | null;
    return { harian: t?.harian ?? {}, qadha: { ...qadhaKosong, ...t?.qadha } };
  } catch {
    return { harian: {}, qadha: { ...qadhaKosong } };
  }
}

/** Dikirim setiap catatan berubah, supaya jadwal pengingat dihitung ulang. */
export const PERISTIWA_PELACAK = 'pelacak-ubah';

export function simpanPelacak(p: Pelacak) {
  localStorage.setItem(KUNCI, JSON.stringify(p));
  window.dispatchEvent(new Event(PERISTIWA_PELACAK));
}

export const hariLengkap = (p: Pelacak, tanggal: string) =>
  FARDHU.every((w) => p.harian[tanggal]?.[w.key]);

export const ubahQadha = (p: Pelacak, waktu: WaktuFardhu, jumlah: number): Pelacak => ({
  ...p,
  qadha: { ...p.qadha, [waktu]: batasi(jumlah) },
});

/** Menandai Terlewat menambah hutang qadha, membatalkannya mengurangi lagi. */
export function ubahStatus(
  p: Pelacak,
  tanggal: string,
  waktu: WaktuFardhu,
  status: Status | undefined,
): Pelacak {
  const lama = p.harian[tanggal]?.[waktu];
  if (lama === status) return p;

  const hari: CatatanHari = { ...p.harian[tanggal], [waktu]: status };
  if (!status) delete hari[waktu];
  const harian = { ...p.harian, [tanggal]: hari };
  if (Object.keys(hari).length === 0) delete harian[tanggal];

  const selisih = Number(status === 'terlewat') - Number(lama === 'terlewat');
  return ubahQadha({ ...p, harian }, waktu, p.qadha[waktu] + selisih);
}

export const totalQadha = (p: Pelacak) => FARDHU.reduce((n, w) => n + p.qadha[w.key], 0);

export function rekapBulan(p: Pelacak, bulan: string): Record<Status, number> {
  const hasil: Record<Status, number> = { jamaah: 0, sendiri: 0, terlewat: 0 };
  for (const [tanggal, hari] of Object.entries(p.harian)) {
    if (!tanggal.startsWith(bulan)) continue;
    for (const status of Object.values(hari)) hasil[status]++;
  }
  return hasil;
}
