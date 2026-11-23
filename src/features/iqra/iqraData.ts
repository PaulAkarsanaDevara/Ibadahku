export interface Sel {
  arab: string;
  latin: string;
  /** Keterangan tambahan, misalnya nama huruf */
  nama?: string;
}

export interface Sambung {
  huruf: string;
  nama: string;
  sendiri: string;
  awal: string | null;
  tengah: string | null;
  akhir: string;
}

export interface Pelajaran {
  id: string;
  judul: string;
  ringkas: string;
  pengantar: string[];
  tips?: string[];
  sel?: Sel[];
  sambung?: Sambung[];
}

const FATHAH = 'َ';
const KASRAH = 'ِ';
const DHAMMAH = 'ُ';
const FATHATAIN = 'ً';
const DHAMMATAIN = 'ٌ';
const KASRATAIN = 'ٍ';
const SUKUN = 'ْ';
const SYADDAH = 'ّ';
const ZWJ = '‍';

interface Huruf {
  h: string;
  nama: string;
  /** Latin untuk huruf mati atau konsonan */
  lat: string;
  /** Huruf penyangga bila berbeda, misalnya alif memakai hamzah */
  dasar?: string;
  /** Tidak bisa disambung ke huruf sesudahnya */
  putus?: boolean;
}

export const HURUF: Huruf[] = [
  { h: 'ا', nama: 'Alif', lat: '', dasar: 'أ', putus: true },
  { h: 'ب', nama: 'Ba', lat: 'b' },
  { h: 'ت', nama: 'Ta', lat: 't' },
  { h: 'ث', nama: 'Tsa', lat: 'ts' },
  { h: 'ج', nama: 'Jim', lat: 'j' },
  { h: 'ح', nama: 'Ha', lat: 'ḥ' },
  { h: 'خ', nama: 'Kha', lat: 'kh' },
  { h: 'د', nama: 'Dal', lat: 'd', putus: true },
  { h: 'ذ', nama: 'Dzal', lat: 'dz', putus: true },
  { h: 'ر', nama: 'Ra', lat: 'r', putus: true },
  { h: 'ز', nama: 'Zai', lat: 'z', putus: true },
  { h: 'س', nama: 'Sin', lat: 's' },
  { h: 'ش', nama: 'Syin', lat: 'sy' },
  { h: 'ص', nama: 'Shad', lat: 'sh' },
  { h: 'ض', nama: 'Dhad', lat: 'dh' },
  { h: 'ط', nama: 'Tha', lat: 'th' },
  { h: 'ظ', nama: 'Zha', lat: 'zh' },
  { h: 'ع', nama: "'Ain", lat: '‘' },
  { h: 'غ', nama: 'Ghain', lat: 'gh' },
  { h: 'ف', nama: 'Fa', lat: 'f' },
  { h: 'ق', nama: 'Qaf', lat: 'q' },
  { h: 'ك', nama: 'Kaf', lat: 'k' },
  { h: 'ل', nama: 'Lam', lat: 'l' },
  { h: 'م', nama: 'Mim', lat: 'm' },
  { h: 'ن', nama: 'Nun', lat: 'n' },
  { h: 'ه', nama: 'Ha', lat: 'h' },
  { h: 'و', nama: 'Waw', lat: 'w', putus: true },
  { h: 'ي', nama: 'Ya', lat: 'y' },
];

const dasar = (x: Huruf, kasrah = false) => (x.dasar ? (kasrah ? 'إ' : x.dasar) : x.h);

function harakat(tanda: string, vokal: string, untukKasrah = false): Sel[] {
  return HURUF.map((x) => ({
    arab: dasar(x, untukKasrah) + tanda,
    latin: x.lat + vokal,
  }));
}

function tanwin(tanda: string, bunyi: string, denganAlif = false): Sel[] {
  return HURUF.map((x) => ({
    arab: dasar(x, tanda === KASRATAIN) + tanda + (denganAlif && x.h !== 'ا' ? 'ا' : ''),
    latin: x.lat + bunyi,
  }));
}

const tanpaAlif = HURUF.filter((x) => x.h !== 'ا');

const gandakan = (lat: string) => lat[0] + lat;

const SAMBUNG: Sambung[] = HURUF.map((x) => ({
  huruf: x.h,
  nama: x.nama,
  sendiri: x.h,
  awal: x.putus ? null : x.h + ZWJ,
  tengah: x.putus ? null : ZWJ + x.h + ZWJ,
  akhir: ZWJ + x.h,
}));

export const PELAJARAN: Pelajaran[] = [
  {
    id: 'huruf',
    judul: 'Huruf hijaiyah',
    ringkas: 'Mengenal 28 huruf dan namanya.',
    pengantar: [
      'Al-Qur’an ditulis dengan huruf hijaiyah yang berjumlah 28 dan dibaca dari kanan ke kiri.',
      'Ketuk setiap huruf untuk melihat namanya. Hafalkan bentuk dan namanya sebelum lanjut.',
    ],
    tips: [
      'Beberapa huruf mirip bentuknya dan dibedakan oleh titik: ب ت ث, ج ح خ, د ذ, ر ز, س ش, ص ض, ط ظ, ع غ, ف ق.',
      'Huruf ح dan ه sama-sama ditulis “h” dalam latin Indonesia, tetapi bunyinya berbeda. ح keluar dari tengah tenggorokan, sedangkan ه dari pangkal tenggorokan.',
    ],
    sel: HURUF.map((x) => ({ arab: x.h, latin: x.nama })),
  },
  {
    id: 'sambung',
    judul: 'Huruf sambung',
    ringkas: 'Bentuk huruf di awal, tengah, dan akhir kata.',
    pengantar: [
      'Dalam sebuah kata, bentuk huruf berubah menurut posisinya: sendiri, di awal, di tengah, atau di akhir.',
      'Enam huruf tidak bisa disambung ke huruf sesudahnya: ا د ذ ر ز و. Karena itu huruf-huruf ini tidak punya bentuk awal dan tengah.',
    ],
    sambung: SAMBUNG,
  },
  {
    id: 'fathah',
    judul: 'Fathah',
    ringkas: 'Tanda baris atas, dibaca “a”.',
    pengantar: [
      'Fathah adalah garis kecil miring di atas huruf. Bunyinya “a”: ب menjadi “ba”.',
      'Bacalah satu per satu dari kanan ke kiri, lalu ulangi sampai lancar.',
    ],
    sel: harakat(FATHAH, 'a'),
  },
  {
    id: 'kasrah',
    judul: 'Kasrah',
    ringkas: 'Tanda baris bawah, dibaca “i”.',
    pengantar: ['Kasrah adalah garis kecil miring di bawah huruf. Bunyinya “i”: ب menjadi “bi”.'],
    sel: harakat(KASRAH, 'i', true),
  },
  {
    id: 'dhammah',
    judul: 'Dhammah',
    ringkas: 'Tanda baris depan, dibaca “u”.',
    pengantar: [
      'Dhammah berbentuk seperti huruf “و” kecil di atas huruf. Bunyinya “u”: ب menjadi “bu”.',
    ],
    sel: harakat(DHAMMAH, 'u'),
  },
  {
    id: 'tanwin',
    judul: 'Tanwin',
    ringkas: 'Baris dua, dibaca “an”, “in”, “un”.',
    pengantar: [
      'Tanwin adalah baris yang ditulis dua kali dan menambah bunyi “n” di akhir.',
      'Fathatain dibaca “an”, kasratain “in”, dan dhammatain “un”. Pada fathatain biasanya ditulis alif sesudahnya, tetapi alif itu tidak dibaca.',
    ],
    sel: [
      ...tanwin(FATHATAIN, 'an', true),
      ...tanwin(KASRATAIN, 'in'),
      ...tanwin(DHAMMATAIN, 'un'),
    ],
  },
  {
    id: 'sukun',
    judul: 'Sukun',
    ringkas: 'Tanda mati: huruf dibaca tanpa vokal.',
    pengantar: [
      'Sukun berbentuk lingkaran kecil di atas huruf. Huruf itu dibaca mati, tanpa vokal, dan menyatu dengan huruf sebelumnya.',
      'Contoh: أَبْ dibaca “ab”, bukan “aba”.',
    ],
    sel: tanpaAlif.map((x) => ({ arab: 'أَ' + x.h + SUKUN, latin: 'a' + x.lat })),
  },
  {
    id: 'mad',
    judul: 'Mad thabi’i',
    ringkas: 'Bacaan panjang dua harakat dengan alif, ya, dan waw.',
    pengantar: [
      'Fathah yang diikuti alif dibaca panjang “ā”, kasrah yang diikuti ya mati dibaca panjang “ī”, dan dhammah yang diikuti waw mati dibaca panjang “ū”.',
      'Panjangnya dua harakat, kira-kira dua ketukan.',
    ],
    sel: HURUF.flatMap((x) => [
      { arab: dasar(x) + FATHAH + 'ا', latin: x.lat + 'ā' },
      { arab: dasar(x, true) + KASRAH + 'ي' + SUKUN, latin: x.lat + 'ī' },
      { arab: dasar(x) + DHAMMAH + 'و' + SUKUN, latin: x.lat + 'ū' },
    ]),
  },
  {
    id: 'tasydid',
    judul: 'Tasydid',
    ringkas: 'Huruf bertanda syaddah dibaca dua kali.',
    pengantar: [
      'Tasydid (syaddah) berbentuk seperti huruf “w” kecil di atas huruf. Huruf itu dibaca dua kali: sekali mati, sekali hidup.',
      'Contoh: بَّ dibaca “bba”, dengan tekanan pada huruf b.',
    ],
    sel: tanpaAlif.map((x) => ({
      arab: x.h + SYADDAH + FATHAH,
      latin: gandakan(x.lat) + 'a',
    })),
  },
];

export function cariPelajaran(id: string | undefined) {
  return PELAJARAN.find((p) => p.id === id);
}
