export const JENIS_SUNNAH = [
  'senKam',
  'bidh',
  'jumat',
  'dzikirPagi',
  'dzikirPetang',
  'dhuha',
  'tahajud',
  'puasaTahunan',
  'isiPelacak',
  'versiBaru',
] as const;
export type JenisSunnah = (typeof JENIS_SUNNAH)[number];

export const MENIT_PENGINGAT_MALAM = 20 * 60;
export const MENIT_PENGINGAT_JUMAT = 7 * 60;
export const MENIT_PENGINGAT_PELACAK = 21 * 60;
export const MENIT_SETELAH_SHOLAT = 20;

export const hariJumat = (tanggal: string) => new Date(`${tanggal}T12:00:00Z`).getUTCDay() === 5;

const pemformatHijriah = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
  day: 'numeric',
  month: 'numeric',
  timeZone: 'UTC',
});

export interface KabarPuasa {
  judul: string;
  body: string;
}

function puasaTahunan(hari: number, bulan: number): KabarPuasa | null {
  if (bulan === 10 && hari === 2) {
    return {
      judul: 'Puasa 6 hari Syawal',
      body: 'Puasa enam hari di bulan Syawal bisa dimulai besok. Niatkan dan siapkan sahur.',
    };
  }
  if (bulan === 10 && hari === 21) {
    return {
      judul: 'Puasa 6 hari Syawal',
      body: 'Masih ada waktu untuk puasa enam hari Syawal sebelum bulan berakhir.',
    };
  }
  if (bulan === 12 && hari === 9) {
    return { judul: 'Besok puasa Arafah', body: 'Niatkan puasa dan siapkan sahur.' };
  }
  if (bulan === 1 && hari === 9) {
    return { judul: "Besok puasa Tasu'a (9 Muharram)", body: 'Niatkan puasa dan siapkan sahur.' };
  }
  if (bulan === 1 && hari === 10) {
    return { judul: 'Besok puasa Asyura (10 Muharram)', body: 'Niatkan puasa dan siapkan sahur.' };
  }
  return null;
}

const keMenit = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

// Awal sepertiga malam terakhir (menit dalam sehari), dihitung dari Maghrib sampai Subuh.
export function mulaiSepertigaMalam(maghrib: string, subuh: string) {
  const m = keMenit(maghrib);
  const panjang = keMenit(subuh) + 1440 - m;
  return (m + Math.round((panjang * 2) / 3)) % 1440;
}

export function puasaBesok(tanggal: string): {
  senKam: 'Senin' | 'Kamis' | null;
  bidh: boolean;
  tahunan: KabarPuasa | null;
} {
  const besok = new Date(`${tanggal}T12:00:00Z`);
  besok.setUTCDate(besok.getUTCDate() + 1);

  const bagian = Object.fromEntries(
    pemformatHijriah.formatToParts(besok).map((p) => [p.type, p.value]),
  );
  const hari = Number(bagian.day);
  const bulan = Number(bagian.month);
  const dow = besok.getUTCDay();

  const dilarang = bulan === 9 || (bulan === 10 && hari === 1) || (bulan === 12 && hari >= 10);
  return {
    senKam: dilarang ? null : dow === 1 ? 'Senin' : dow === 4 ? 'Kamis' : null,
    bidh: !dilarang && [13, 14, 15].includes(hari),
    tahunan: puasaTahunan(hari, bulan),
  };
}
