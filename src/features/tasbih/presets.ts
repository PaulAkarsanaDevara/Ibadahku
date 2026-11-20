export interface PresetTasbih {
  id: string;
  nama: string;
  arab?: string;
  target: number;
}

export const PRESET: PresetTasbih[] = [
  { id: 'subhanallah', nama: 'Subhanallah', arab: 'سُبْحَانَ اللّٰهِ', target: 33 },
  { id: 'alhamdulillah', nama: 'Alhamdulillah', arab: 'اَلْحَمْدُ لِلّٰهِ', target: 33 },
  { id: 'allahu-akbar', nama: 'Allahu Akbar', arab: 'اَللّٰهُ أَكْبَرُ', target: 33 },
  { id: 'istighfar', nama: 'Astaghfirullah', arab: 'أَسْتَغْفِرُ اللّٰهَ', target: 100 },
  { id: 'tahlil', nama: 'Laa ilaaha illallah', arab: 'لَا إِلٰهَ إِلَّا اللّٰهُ', target: 100 },
  {
    id: 'hauqalah',
    nama: 'Laa haula wa laa quwwata illaa billaah',
    arab: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللّٰهِ',
    target: 100,
  },
  { id: 'sholawat', nama: 'Sholawat', arab: 'اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ', target: 100 },
  { id: 'bebas', nama: 'Bebas', target: 0 },
];

export const OPSI_TARGET = [33, 99, 100, 1000, 0];

export const cariPreset = (id: string) => PRESET.find((p) => p.id === id) ?? PRESET[0];
