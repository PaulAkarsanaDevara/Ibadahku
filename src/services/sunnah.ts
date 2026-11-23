// Selain pengingat sunnah, tipe ini juga memuat 'versiBaru' (kabar versi baru lewat push).
export type JenisSunnah = 'senKam' | 'bidh' | 'jumat' | 'dzikirPagi' | 'dzikirPetang' | 'versiBaru';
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
];

export const sunnahAwal: SunnahAktif = {
  senKam: false,
  bidh: false,
  jumat: false,
  dzikirPagi: false,
  dzikirPetang: false,
  versiBaru: false,
};

export const adaSunnahAktif = (s: SunnahAktif) => Object.values(s).some(Boolean);

export const MENIT_PENGINGAT_MALAM = 20 * 60;
export const MENIT_PENGINGAT_JUMAT = 7 * 60;
export const MENIT_SETELAH_SHOLAT = 20;
