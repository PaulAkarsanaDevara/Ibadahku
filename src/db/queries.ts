import type { Bookmark, Hadis, JadwalCache, LastRead } from '@/types';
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

export const idHadis = (kitabId: string, nomor: number) =>
  `${kitabId}:${String(nomor).padStart(5, '0')}`;

export async function listKitabTersimpan() {
  return (await getDb()).getAll('kitabHadis');
}

export async function getHadis(kitabId: string, nomor: number) {
  return (await getDb()).get('hadis', idHadis(kitabId, nomor));
}

export async function ambilHadis(
  kitabId: string,
  { setelah = 0, kata = '', batas = 30 }: { setelah?: number; kata?: string; batas?: number },
) {
  const q = kata.trim().toLowerCase();
  const range = IDBKeyRange.bound(idHadis(kitabId, setelah + 1), idHadis(kitabId, 99999));
  let cursor = await (await getDb()).transaction('hadis').store.openCursor(range);
  const items: Hadis[] = [];

  while (cursor) {
    if (!q || cursor.value.indo.toLowerCase().includes(q)) {
      if (items.length === batas) return { items, selesai: false };
      items.push(cursor.value);
    }
    cursor = await cursor.continue();
  }
  return { items, selesai: true };
}

export async function hadisPertamaSetelah(kitabId: string, nomor: number) {
  const range = IDBKeyRange.bound(idHadis(kitabId, nomor), idHadis(kitabId, 99999));
  return (await (await getDb()).getAll('hadis', range, 1))[0];
}

export async function hadisSebelum(kitabId: string, nomor: number) {
  const range = IDBKeyRange.bound(idHadis(kitabId, 0), idHadis(kitabId, nomor - 1));
  const cursor = await (await getDb()).transaction('hadis').store.openCursor(range, 'prev');
  return cursor?.value;
}

export async function updateCatatanBookmark(id: number, catatan: string) {
  const db = await getDb();
  const b = await db.get('bookmark', id);
  if (!b) return;
  if (catatan) b.catatan = catatan;
  else delete b.catatan;
  await db.put('bookmark', b);
}

export async function hapusSemuaHadis() {
  const tx = (await getDb()).transaction(['hadis', 'kitabHadis'], 'readwrite');
  await Promise.all([
    tx.objectStore('hadis').clear(),
    tx.objectStore('kitabHadis').clear(),
    tx.done,
  ]);
}
