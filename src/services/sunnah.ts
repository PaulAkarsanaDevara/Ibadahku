export type JenisSunnah = 'senKam' | 'bidh' | 'dzikirPagi' | 'dzikirPetang';
export type SunnahAktif = Record<JenisSunnah, boolean>;

export const DAFTAR_SUNNAH: { key: JenisSunnah; label: string; ket: string }[] = [
  { key: 'senKam', label: 'Puasa Senin dan Kamis', ket: 'Diingatkan pukul 20.00 malam sebelumnya' },
  {
    key: 'bidh',
    label: 'Puasa Ayyamul Bidh',
    ket: 'Tanggal 13, 14, 15 Hijriah, diingatkan pukul 20.00 malam sebelumnya',
  },
  { key: 'dzikirPagi', label: 'Dzikir pagi', ket: '20 menit setelah waktu Subuh' },
  { key: 'dzikirPetang', label: 'Dzikir petang', ket: '20 menit setelah waktu Ashar' },
];

export const sunnahAwal: SunnahAktif = {
  senKam: false,
  bidh: false,
  dzikirPagi: false,
  dzikirPetang: false,
};

export const adaSunnahAktif = (s: SunnahAktif) => Object.values(s).some(Boolean);

export const MENIT_PENGINGAT_MALAM = 20 * 60;
export const MENIT_SETELAH_SHOLAT = 20;
