import type { Bookmark, JadwalCache, LastRead } from '@/types';
import { getDb } from './idb';

export async function getJadwalCache(lokasiId: string, bulan: string) {
  return (await getDb()).get('jadwalCache', [lokasiId, bulan]);
}

export async function putJadwalCache(cache: JadwalCache) {
  await (await getDb()).put('jadwalCache', cache);
}

export async function getSeedVersion() {
  const v = await (await getDb()).get('setting', 'seedVersion');
  return typeof v === 'number' ? v : 0;
}

export async function getAllSurah() {
  return (await getDb()).getAll('surah');
}

export async function getSurah(id: number) {
  return (await getDb()).get('surah', id);
}

export async function getAyatBySurah(surahId: number) {
  const list = await (await getDb()).getAllFromIndex('ayat', 'surahId', surahId);
  return list.sort((a, b) => a.nomorAyat - b.nomorAyat);
}

export async function getLastRead() {
  return (await getDb()).get('lastRead', 'current');
}

export async function putLastRead(surahId: number, nomorAyat: number) {
  const data: LastRead = { id: 'current', surahId, nomorAyat, updatedAt: Date.now() };
  await (await getDb()).put('lastRead', data);
}

export async function getTafsir(surahId: number, ayat: number) {
  return (await getDb()).get('tafsir', [surahId, ayat]);
}

export async function listBookmark() {
  const semua = await (await getDb()).getAll('bookmark');
  return semua.sort((a, b) => b.createdAt - a.createdAt);
}

export async function addBookmark(b: Bookmark) {
  return (await getDb()).add('bookmark', b);
}

export async function deleteBookmark(id: number) {
  await (await getDb()).delete('bookmark', id);
}

export interface HasilCariAyat {
  surahId: number;
  nomorAyat: number;
  terjemahan: string;
}

export async function cariAyat(kata: string, batas = 50) {
  const q = kata.trim().toLowerCase();
  const hasil: HasilCariAyat[] = [];
  if (q.length < 3) return { hasil, terpotong: false };

  let cursor = await (await getDb()).transaction('ayat').store.openCursor();
  while (cursor) {
    const a = cursor.value;
    if (a.terjemahan.toLowerCase().includes(q)) {
      if (hasil.length === batas) return { hasil, terpotong: true };
      hasil.push({ surahId: a.surahId, nomorAyat: a.nomorAyat, terjemahan: a.terjemahan });
    }
    cursor = await cursor.continue();
  }
  return { hasil, terpotong: false };
}
