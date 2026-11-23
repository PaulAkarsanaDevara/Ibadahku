export interface AyatTajwid {
  /** Teks Arab Utsmani (Tanzil) */
  t: string;
  /** [indeks aturan, awal, akhir) dalam satuan karakter */
  a: [number, number, number][];
}

export interface AturanTajwid {
  id: string;
  nama: string;
  keterangan: string;
}

// Urutan harus sama dengan RULE_TAJWID di scripts/seed-fetch.mjs dan kelas .tj-N di index.css
export const ATURAN_TAJWID: AturanTajwid[] = [
  {
    id: 'ghunnah',
    nama: 'Ghunnah',
    keterangan: 'Dengung pada nun atau mim bertasydid, sekitar 2 harakat.',
  },
  {
    id: 'idghaam_ghunnah',
    nama: 'Idgham bighunnah',
    keterangan: 'Nun mati atau tanwin bertemu huruf ي ن م و, dibaca lebur dengan dengung.',
  },
  {
    id: 'idghaam_no_ghunnah',
    nama: 'Idgham bilaghunnah',
    keterangan: 'Nun mati atau tanwin bertemu huruf ل atau ر, dibaca lebur tanpa dengung.',
  },
  {
    id: 'idghaam_mutajanisayn',
    nama: 'Idgham mutajanisain',
    keterangan: 'Dua huruf satu makhraj dengan sifat berbeda bertemu, huruf pertama sukun.',
  },
  {
    id: 'idghaam_mutaqaribayn',
    nama: 'Idgham mutaqaribain',
    keterangan: 'Dua huruf yang makhraj atau sifatnya berdekatan bertemu, huruf pertama sukun.',
  },
  {
    id: 'idghaam_shafawi',
    nama: 'Idgham syafawi (mimi)',
    keterangan: 'Mim mati bertemu mim, dibaca lebur dengan dengung.',
  },
  {
    id: 'ikhfa',
    nama: 'Ikhfa haqiqi',
    keterangan: 'Nun mati atau tanwin bertemu 15 huruf ikhfa, dibaca samar dengan dengung.',
  },
  {
    id: 'ikhfa_shafawi',
    nama: 'Ikhfa syafawi',
    keterangan: 'Mim mati bertemu huruf ب, dibaca samar dengan dengung.',
  },
  {
    id: 'iqlab',
    nama: 'Iqlab',
    keterangan: 'Nun mati atau tanwin bertemu ب, diganti bunyi mim lalu didengungkan.',
  },
  { id: 'madd_2', nama: 'Mad thabi’i', keterangan: 'Mad asli, dibaca 2 harakat.' },
  {
    id: 'madd_246',
    nama: 'Mad ‘aridh lissukun / layyin',
    keterangan: 'Mad karena waqaf, boleh dibaca 2, 4, atau 6 harakat.',
  },
  {
    id: 'madd_muttasil',
    nama: 'Mad wajib muttasil',
    keterangan: 'Mad bertemu hamzah dalam satu kata, dibaca 4 sampai 5 harakat.',
  },
  {
    id: 'madd_munfasil',
    nama: 'Mad jaiz munfasil',
    keterangan: 'Mad bertemu hamzah di kata berikutnya, dibaca 4 sampai 5 harakat.',
  },
  {
    id: 'madd_6',
    nama: 'Mad lazim',
    keterangan: 'Mad bertemu huruf sukun atau tasydid yang menetap, dibaca 6 harakat.',
  },
  {
    id: 'qalqalah',
    nama: 'Qalqalah',
    keterangan: 'Huruf ق ط ب ج د yang sukun, dibaca memantul.',
  },
  {
    id: 'hamzat_wasl',
    nama: 'Hamzah wasal',
    keterangan: 'Hamzah yang hanya dibaca saat memulai bacaan, hilang bila disambung.',
  },
  {
    id: 'lam_shamsiyyah',
    nama: 'Lam syamsiyyah',
    keterangan: 'Lam pada ال yang tidak dibaca karena melebur ke huruf sesudahnya.',
  },
  { id: 'silent', nama: 'Tidak dibaca', keterangan: 'Huruf yang ditulis tetapi tidak dibunyikan.' },
];

const URUT_PRIORITAS = (a: [number, number, number], b: [number, number, number]) =>
  // ghunnah (0) digambar lebih dulu supaya aturan lain yang tumpang tindih menimpanya
  Number(b[0] === 0) - Number(a[0] === 0) || a[1] - b[1];

export interface Potongan {
  teks: string;
  aturan: number | null;
}

export function buatPotongan({ t, a }: AyatTajwid): Potongan[] {
  const peta = new Array<number>(t.length).fill(-1);
  for (const [r, awal, akhir] of [...a].sort(URUT_PRIORITAS)) {
    for (let i = awal; i < akhir && i < t.length; i++) peta[i] = r;
  }
  const hasil: Potongan[] = [];
  let mulai = 0;
  for (let i = 1; i <= t.length; i++) {
    if (i === t.length || peta[i] !== peta[mulai]) {
      hasil.push({ teks: t.slice(mulai, i), aturan: peta[mulai] === -1 ? null : peta[mulai] });
      mulai = i;
    }
  }
  return hasil;
}

const memori = new Map<number, AyatTajwid[]>();
const NAMA_CACHE = 'tajwid-v1';

export async function muatTajwid(surahId: number): Promise<AyatTajwid[]> {
  const ada = memori.get(surahId);
  if (ada) return ada;

  const url = `/data/tajwid/${surahId}.json`;
  let res: Response | undefined;
  let cache: Cache | null = null;
  try {
    cache = 'caches' in window ? await caches.open(NAMA_CACHE) : null;
    res = await cache?.match(url);
  } catch {
    /* penyimpanan cache tidak tersedia */
  }
  if (!res) {
    const baru = await fetch(url);
    if (!baru.ok) throw new Error(`Data tajwid belum tersedia (${baru.status})`);
    try {
      await cache?.put(url, baru.clone());
    } catch {
      /* penyimpanan penuh */
    }
    res = baru;
  }
  const data = (await res.json()) as AyatTajwid[];
  memori.set(surahId, data);
  return data;
}
