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
  '9-1': "Hari Tasu'a",
  '10-1': 'Hari Asyura',
  '12-3': 'Maulid Nabi',
  '27-7': "Isra Mi'raj",
  '15-8': "Nisfu Sya'ban",
  '1-9': 'Awal Ramadhan',
  '1-10': 'Idul Fitri',
  '9-12': 'Hari Arafah',
  '10-12': 'Idul Adha',
};

export const namaBulanHijriah = (bulan: number) => NAMA_BULAN[bulan - 1];

// Dilebihkan sehari di awal dan akhir karena penetapan resmi bisa berbeda
export const musimRamadhan = (sekarang = new Date()) =>
  [-1, 0, 1].some(
    (geser) => keHijriah(new Date(sekarang.getTime() + geser * 86_400_000)).bulan === 9,
  );

export interface JenisHari {
  besar: string | null;
  ramadhan: boolean;
  bidh: boolean;
  senKam: 'Senin' | 'Kamis' | null;
}

function hariDalamMinggu(tanggal: Date) {
  return new Date(tanggal.toLocaleString('en-US', { timeZone: 'Asia/Jakarta' })).getDay();
}

export function jenisHari(tanggal: Date, h: TanggalHijriah = keHijriah(tanggal)): JenisHari {
  const ramadhan = h.bulan === 9;
  const dilarang = ramadhan || (h.bulan === 10 && h.hari === 1) || (h.bulan === 12 && h.hari >= 10);
  const dow = hariDalamMinggu(tanggal);
  return {
    besar: HARI_BESAR[`${h.hari}-${h.bulan}`] ?? null,
    ramadhan,
    bidh: !dilarang && [13, 14, 15].includes(h.hari),
    senKam: dilarang ? null : dow === 1 ? 'Senin' : dow === 4 ? 'Kamis' : null,
  };
}

export interface KabarPuasa {
  judul: string;
  body: string;
}

// Puasa sunnah tahunan yang diingatkan malam sebelumnya; `besok` adalah tanggal Hijriah esok hari.
export function puasaTahunanBesok({ hari, bulan }: TanggalHijriah): KabarPuasa | null {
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

export function infoHari(tanggal: Date, h: TanggalHijriah = keHijriah(tanggal)): string[] {
  const j = jenisHari(tanggal, h);
  const info: string[] = [];
  if (j.besar) info.push(j.besar);
  if (j.ramadhan && h.hari > 1) info.push('Bulan Ramadhan');
  if (j.bidh) info.push('Puasa Ayyamul Bidh');
  if (j.senKam) info.push(`Sunnah puasa ${j.senKam}`);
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
