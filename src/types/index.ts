export type Tema = 'light' | 'sepia' | 'dark' | 'oled' | 'system';

export interface Lokasi {
  id: string;
  lokasi: string;
  // Kecamatan atau kelurahan dari GPS, hanya untuk tampilan
  area?: string;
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

export interface Surah {
  id: number;
  nama: string;
  namaLatin: string;
  arti: string;
  jumlahAyat: number;
  tempatTurun: string;
  deskripsi: string;
}

export interface Ayat {
  id: number;
  surahId: number;
  nomorAyat: number;
  teksArab: string;
  teksLatin: string;
  terjemahan: string;
  audioUrl: string;
}

export interface Tafsir {
  surahId: number;
  ayat: number;
  teks: string;
}

export interface LastRead {
  id: 'current';
  surahId: number;
  nomorAyat: number;
  updatedAt: number;
}

export interface Bookmark {
  id?: number;
  tipe: 'ayat' | 'hadis' | 'doa';
  refId: string;
  label: string;
  catatan?: string;
  createdAt: number;
}

export interface KitabHadis {
  id: string;
  nama: string;
  jumlah: number;
}

export interface Hadis {
  id: string;
  kitabId: string;
  nomor: number;
  arab: string;
  indo: string;
}

export interface Doa {
  id: number;
  grup: string;
  nama: string;
  arab: string;
  latin: string;
  indo: string;
  tentang: string;
  tag: string[];
}

export interface AyatDzikir {
  judul: string;
  arab: string;
  latin: string;
  arti: string;
}

export interface ItemDzikir {
  judul: string;
  ulang: number;
  arab: string;
  latin: string;
  arti: string;
  sumber?: string;
  catatan?: string;
  ayat?: AyatDzikir[];
}

export interface PaketDzikir {
  id: string;
  item: ItemDzikir[];
}
