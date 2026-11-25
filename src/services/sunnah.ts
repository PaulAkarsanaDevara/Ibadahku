// Selain pengingat sunnah, tipe ini juga memuat 'isiPelacak' dan 'versiBaru' (kabar lewat push).
export type JenisSunnah =
  | 'senKam'
  | 'bidh'
  | 'jumat'
  | 'dzikirPagi'
  | 'dzikirPetang'
  | 'dhuha'
  | 'tahajud'
  | 'puasaTahunan'
  | 'isiPelacak'
  | 'versiBaru';
export type SunnahAktif = Record<JenisSunnah, boolean>;

export const DAFTAR_SUNNAH: { key: JenisSunnah; label: string; ket: string }[] = [
  { key: 'senKam', label: 'Puasa Senin dan Kamis', ket: 'Diingatkan pukul 20.00 malam sebelumnya' },
  {
    key: 'bidh',
    label: 'Puasa Ayyamul Bidh',
    ket: 'Tanggal 13, 14, 15 Hijriah, diingatkan pukul 20.00 malam sebelumnya',
  },
  {
    key: 'jumat',
    label: 'Pengingat hari Jumat',
    ket: 'Baca Surah Al-Kahfi dan perbanyak sholawat, diingatkan pukul 07.00 pagi',
  },
  { key: 'dzikirPagi', label: 'Dzikir pagi', ket: '20 menit setelah waktu Subuh' },
  { key: 'dzikirPetang', label: 'Dzikir petang', ket: '20 menit setelah waktu Ashar' },
  { key: 'dhuha', label: 'Sholat Dhuha', ket: 'Diingatkan saat waktu Dhuha masuk' },
  {
    key: 'tahajud',
    label: 'Tahajud',
    ket: 'Diingatkan saat sepertiga malam terakhir dimulai, biasanya lewat tengah malam',
  },
  {
    key: 'puasaTahunan',
    label: 'Puasa sunnah tahunan',
    ket: "Enam hari Syawal, Arafah, Tasu'a, dan Asyura, diingatkan pukul 20.00 malam sebelumnya",
  },
];

export const sunnahAwal: SunnahAktif = {
  senKam: false,
  bidh: false,
  jumat: false,
  dzikirPagi: false,
  dzikirPetang: false,
  dhuha: false,
  tahajud: false,
  puasaTahunan: false,
  isiPelacak: false,
  versiBaru: false,
};

export const adaSunnahAktif = (s: SunnahAktif) => Object.values(s).some(Boolean);

export const MENIT_PENGINGAT_MALAM = 20 * 60;
export const MENIT_PENGINGAT_JUMAT = 7 * 60;
export const MENIT_PENGINGAT_PELACAK = 21 * 60;
export const MENIT_SETELAH_SHOLAT = 20;
