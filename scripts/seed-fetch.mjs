import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const OUT = path.resolve('public/data');
const only = process.argv.find((a) => a.startsWith('--only='))?.split('=')[1];

const QURAN_BASE = process.env.VITE_QURAN_API_BASE ?? 'https://equran.id/api/v2';
const QARI = '05';
const JUMLAH_SURAH = 114;
const PARALEL = 6;

const HADIS_BASE = 'https://raw.githubusercontent.com/gadingnst/hadith-api/master/books';
const KITAB_HADIS = [
  'bukhari',
  'muslim',
  'abu-daud',
  'tirmidzi',
  'nasai',
  'ibnu-majah',
  'ahmad',
  'darimi',
  'malik',
];

async function ambil(url, percobaan = 3) {
  for (let i = 1; i <= percobaan; i++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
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

async function seedQuran() {
  const get = async (url) => (await ambil(url)).data;

  const proses = async (nomor) => {
    const [surat, tafsir] = await Promise.all([
      get(`${QURAN_BASE}/surat/${nomor}`),
      get(`${QURAN_BASE}/tafsir/${nomor}`),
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
  };

  const daftar = await get(`${QURAN_BASE}/surat`);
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
        process.stdout.write(`\rQur'an: surah ${++selesai}/${JUMLAH_SURAH}`);
      }
    }),
  );
  console.log();
}

async function seedDoa() {
  const res = await ambil('https://equran.id/api/doa');
  const doa = res.data.map((d) => ({
    id: d.id,
    grup: d.grup.trim(),
    nama: d.nama.trim(),
    arab: d.ar,
    latin: d.tr ?? '',
    indo: d.idn ?? '',
    tentang: d.tentang ?? '',
    tag: d.tag ?? [],
  }));
  await tulis(path.join(OUT, 'doa.json'), doa);
  console.log(`Doa: ${doa.length}`);
}

async function seedDzikir() {
  const base = 'https://raw.githubusercontent.com/trianbasofi/almatsurat-json/main';
  for (const id of ['sugro-pagi', 'sugro-petang', 'kubro-pagi', 'kubro-petang']) {
    const j = await ambil(`${base}/data/${id}.json`);
    const item = j.data.map((x) => ({
      judul: x.title,
      ulang: x.repeat,
      arab: x.arabic,
      latin: x.latin,
      arti: x.translation,
      ...(x.type === 'parent'
        ? {
            ayat: x.data.map((a) => ({
              judul: a.title,
              arab: a.arabic,
              latin: a.latin,
              arti: a.translation,
            })),
          }
        : {}),
    }));
    await tulis(path.join(OUT, 'dzikir', `${id}.json`), { id, item });
    console.log(`Dzikir: ${id} (${item.length})`);
  }
}

async function seedHadis() {
  for (const id of KITAB_HADIS) {
    const data = await ambil(`${HADIS_BASE}/${id}.json`);
    const hadis = data.map((h) => ({ nomor: h.number, arab: h.arab, indo: h.id }));
    await tulis(path.join(OUT, 'hadis', `${id}.json`), hadis);
    console.log(`Hadis: ${id} (${hadis.length})`);
  }
}

if (!only || only === 'quran') await seedQuran();
if (!only || only === 'hadis') await seedHadis();
if (!only || only === 'doa') await seedDoa();
if (!only || only === 'dzikir') await seedDzikir();
console.log('Selesai. Data tersimpan di public/data/');
