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

const HARI_MS = 86_400_000;

const TARGET_HITUNG_MUNDUR = [
  { nama: 'Ramadhan', hari: 1, bulan: 9 },
  { nama: 'Idul Fitri', hari: 1, bulan: 10 },
  { nama: 'Idul Adha', hari: 10, bulan: 12 },
];

export interface HitungMundurHariBesar {
  nama: string;
  sisaHari: number;
  tahun: number;
  berlangsung: number | null;
}

export function hitungMundurHariBesar(sekarang: Date): HitungMundurHariBesar[] {
  const kini = keHijriah(sekarang);
  return TARGET_HITUNG_MUNDUR.map((t) => {
    let sisaHari = 0;
    let tahun = kini.tahun;
    for (let i = 0; i <= 400; i++) {
      const h = keHijriah(new Date(sekarang.getTime() + i * HARI_MS));
      if (h.hari === t.hari && h.bulan === t.bulan) {
        sisaHari = i;
        tahun = h.tahun;
        break;
      }
    }
    return {
      nama: t.nama,
      sisaHari,
      tahun,
      berlangsung: t.bulan === 9 && kini.bulan === 9 ? kini.hari : null,
    };
  });
}
