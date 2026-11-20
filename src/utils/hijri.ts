export interface TanggalHijriah {
  hari: number;
  bulan: number;
  tahun: number;
}

const NAMA_BULAN = [
  'Muharram',
  'Safar',
  'Rabiul Awal',
  'Rabiul Akhir',
  'Jumadil Awal',
  'Jumadil Akhir',
  'Rajab',
  "Sya'ban",
  'Ramadhan',
  'Syawal',
  "Dzulqa'dah",
  'Dzulhijjah',
];

const pemformat = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
  day: 'numeric',
  month: 'numeric',
  year: 'numeric',
  timeZone: 'Asia/Jakarta',
});

export function keHijriah(tanggal: Date): TanggalHijriah {
  const bagian = Object.fromEntries(pemformat.formatToParts(tanggal).map((p) => [p.type, p.value]));
  return { hari: Number(bagian.day), bulan: Number(bagian.month), tahun: Number(bagian.year) };
}

export const formatHijriah = ({ hari, bulan, tahun }: TanggalHijriah) =>
  `${hari} ${NAMA_BULAN[bulan - 1]} ${tahun} H`;

const HARI_BESAR: Record<string, string> = {
  '1-1': 'Tahun Baru Hijriah',
  '10-1': 'Hari Asyura',
  '12-3': 'Maulid Nabi',
  '27-7': "Isra Mi'raj",
  '15-8': "Nisfu Sya'ban",
  '1-9': 'Awal Ramadhan',
  '1-10': 'Idul Fitri',
  '9-12': 'Hari Arafah',
  '10-12': 'Idul Adha',
};

export function infoHari(tanggal: Date, h: TanggalHijriah = keHijriah(tanggal)): string[] {
  const info: string[] = [];
  const besar = HARI_BESAR[`${h.hari}-${h.bulan}`];
  if (besar) info.push(besar);
  if (h.bulan === 9 && h.hari > 1) info.push('Bulan Ramadhan');
  if ([13, 14, 15].includes(h.hari) && h.bulan !== 12) info.push('Puasa Ayyamul Bidh');
  const dow = new Date(tanggal.toLocaleString('en-US', { timeZone: 'Asia/Jakarta' })).getDay();
  if (dow === 1 || dow === 4) info.push(`Sunnah puasa ${dow === 1 ? 'Senin' : 'Kamis'}`);
  return info;
}
