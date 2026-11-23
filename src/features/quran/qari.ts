export interface Qari {
  id: string;
  nama: string;
  dir: string;
}

export const QARI: Qari[] = [
  { id: '01', nama: 'Abdullah Al-Juhany', dir: 'Abdullah-Al-Juhany' },
  { id: '02', nama: 'Abdul Muhsin Al-Qasim', dir: 'Abdul-Muhsin-Al-Qasim' },
  { id: '03', nama: 'Abdurrahman As-Sudais', dir: 'Abdurrahman-as-Sudais' },
  { id: '04', nama: 'Ibrahim Al-Dossari', dir: 'Ibrahim-Al-Dossari' },
  { id: '05', nama: 'Misyari Rasyid Al-Afasi', dir: 'Misyari-Rasyid-Al-Afasi' },
  { id: '06', nama: 'Yasser Al-Dosari', dir: 'Yasser-Al-Dosari' },
];

export const QARI_AWAL = '05';

export const cariQari = (id: string) => QARI.find((q) => q.id === id) ?? QARI[4];

const pad = (n: number) => String(n).padStart(3, '0');

export const urlAudioPenuh = (qariId: string, surahId: number) =>
  `https://cdn.equran.id/audio-full/${cariQari(qariId).dir}/${pad(surahId)}.mp3`;

export const urlAudio = (qariId: string, surahId: number, nomorAyat: number) =>
  `https://cdn.equran.id/audio-partial/${cariQari(qariId).dir}/${pad(surahId)}${pad(nomorAyat)}.mp3`;
