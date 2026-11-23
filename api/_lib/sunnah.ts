export const JENIS_SUNNAH = [
  'senKam',
  'bidh',
  'jumat',
  'dzikirPagi',
  'dzikirPetang',
  'versiBaru',
] as const;
export type JenisSunnah = (typeof JENIS_SUNNAH)[number];

export const MENIT_PENGINGAT_MALAM = 20 * 60;
export const MENIT_PENGINGAT_JUMAT = 7 * 60;
export const MENIT_SETELAH_SHOLAT = 20;

export const hariJumat = (tanggal: string) => new Date(`${tanggal}T12:00:00Z`).getUTCDay() === 5;

const pemformatHijriah = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
  day: 'numeric',
  month: 'numeric',
  timeZone: 'UTC',
});

export function puasaBesok(tanggal: string): { senKam: 'Senin' | 'Kamis' | null; bidh: boolean } {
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
  };
}
