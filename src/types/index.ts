export type Tema = 'light' | 'dark' | 'system';

export interface Lokasi {
  id: string;
  lokasi: string;
}

export interface JadwalHari {
  tanggal: string;
  imsak: string;
  subuh: string;
  terbit: string;
  dhuha: string;
  dzuhur: string;
  ashar: string;
  maghrib: string;
  isya: string;
}

export type JadwalBulan = Record<string, JadwalHari>;

export type WaktuSholat = 'imsak' | 'subuh' | 'dzuhur' | 'ashar' | 'maghrib' | 'isya';

export interface JadwalCache {
  lokasiId: string;
  bulan: string;
  data: JadwalBulan;
  fetchedAt: number;
}
