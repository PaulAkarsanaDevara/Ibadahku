export interface InfoKitab {
  id: string;
  nama: string;
  ukuran: string;
}

export const KITAB: InfoKitab[] = [
  { id: 'bukhari', nama: 'Shahih Bukhari', ukuran: '± 13 MB' },
  { id: 'muslim', nama: 'Shahih Muslim', ukuran: '± 12 MB' },
  { id: 'abu-daud', nama: 'Sunan Abu Daud', ukuran: '± 9 MB' },
  { id: 'tirmidzi', nama: 'Sunan Tirmidzi', ukuran: '± 9 MB' },
  { id: 'nasai', nama: "Sunan Nasa'i", ukuran: '± 9 MB' },
  { id: 'ibnu-majah', nama: 'Sunan Ibnu Majah', ukuran: '± 6 MB' },
  { id: 'ahmad', nama: 'Musnad Ahmad', ukuran: '± 8 MB' },
  { id: 'darimi', nama: 'Sunan Darimi', ukuran: '± 4 MB' },
  { id: 'malik', nama: "Muwatha' Malik", ukuran: '± 2 MB' },
];

export const cariKitab = (id: string | undefined) => KITAB.find((k) => k.id === id);
