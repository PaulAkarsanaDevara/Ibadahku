import type { ItemDzikir } from '@/types';
import { DZIKIR_SETELAH_SHOLAT } from './dzikirSholatData';

// Disusun dari hadis yang masyhur tentang adab sebelum tidur. Teks Al-Qur'an dan tasbih memakai
// ulang data dzikir setelah sholat agar penulisannya sama.
const ambil = (judul: string) => {
  const item = DZIKIR_SETELAH_SHOLAT.find((i) => i.judul === judul);
  if (!item) throw new Error(`Dzikir "${judul}" tidak ditemukan`);
  return item;
};

const tasbihFatimah = (judul: string, ulang: number): ItemDzikir => ({
  ...ambil(judul),
  ulang,
  sumber: 'HR. Bukhari dan Muslim',
  catatan: 'Tasbih sebelum tidur: tasbih 33, tahmid 33, dan takbir 34 kali.',
});

export const DZIKIR_SEBELUM_TIDUR: ItemDzikir[] = [
  { ...ambil('Ayat Kursi'), sumber: 'QS. Al-Baqarah: 255. HR. Bukhari' },
  {
    ...ambil('Al-Ikhlas, Al-Falaq, dan An-Nas'),
    ulang: 3,
    sumber: 'HR. Bukhari',
    catatan:
      'Kumpulkan kedua telapak tangan, tiupkan, lalu bacakan ketiga surah itu. Usapkan ke seluruh tubuh yang terjangkau, mulai dari kepala, wajah, dan tubuh bagian depan. Lakukan tiga kali.',
  },
  tasbihFatimah('Tasbih', 33),
  tasbihFatimah('Tahmid', 33),
  tasbihFatimah('Takbir', 34),
  {
    judul: 'Doa akan tidur',
    ulang: 1,
    sumber: 'HR. Bukhari',
    catatan: 'Dibaca ketika berbaring, dianjurkan di sisi kanan.',
    arab: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
    latin: 'Bismika Allaahumma amuutu wa ahyaa.',
    arti: 'Dengan nama-Mu, ya Allah, aku mati dan aku hidup.',
  },
];
