import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const BASE = process.env.VITE_QURAN_API_BASE ?? 'https://equran.id/api/v2';
const OUT = path.resolve('public/data');
const QARI = '05';
const JUMLAH_SURAH = 114;
const PARALEL = 6;

async function get(url, percobaan = 3) {
  for (let i = 1; i <= percobaan; i++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return (await res.json()).data;
    } catch (e) {
      if (i === percobaan) throw new Error(`${url}: ${e.message}`);
      await new Promise((r) => setTimeout(r, 500 * i));
    }
  }
}

async function tulis(file, data) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(data));
}

async function proses(nomor) {
  const [surat, tafsir] = await Promise.all([
    get(`${BASE}/surat/${nomor}`),
    get(`${BASE}/tafsir/${nomor}`),
  ]);

  await tulis(
    path.join(OUT, 'ayat', `${nomor}.json`),
    surat.ayat.map((a) => ({
      id: nomor * 1000 + a.nomorAyat,
      surahId: nomor,
      nomorAyat: a.nomorAyat,
      teksArab: a.teksArab,
      teksLatin: a.teksLatin.trim(),
      terjemahan: a.teksIndonesia,
      audioUrl: a.audio[QARI],
    })),
  );

  await tulis(
    path.join(OUT, 'tafsir', `${nomor}.json`),
    tafsir.tafsir.map((t) => ({ surahId: nomor, ayat: t.ayat, teks: t.teks })),
  );
}

const daftar = await get(`${BASE}/surat`);
await tulis(
  path.join(OUT, 'surah.json'),
  daftar.map((s) => ({
    id: s.nomor,
    nama: s.nama,
    namaLatin: s.namaLatin,
    arti: s.arti,
    jumlahAyat: s.jumlahAyat,
    tempatTurun: s.tempatTurun,
    deskripsi: s.deskripsi,
  })),
);

const antrean = Array.from({ length: JUMLAH_SURAH }, (_, i) => i + 1);
let selesai = 0;
await Promise.all(
  Array.from({ length: PARALEL }, async () => {
    for (let n = antrean.shift(); n; n = antrean.shift()) {
      await proses(n);
      process.stdout.write(`\rSurah ${++selesai}/${JUMLAH_SURAH}`);
    }
  }),
);
console.log('\nSelesai. Data tersimpan di public/data/');
