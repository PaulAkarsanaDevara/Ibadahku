import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { JadwalCache } from '@/types';

interface IbadahkuDB extends DBSchema {
  surah: { key: number; value: Record<string, unknown> };
  ayat: { key: number; value: Record<string, unknown>; indexes: { surahId: number } };
  tafsir: { key: [number, number]; value: Record<string, unknown>; indexes: { surahId: number } };
  kitabHadis: { key: string; value: Record<string, unknown> };
  hadis: {
    key: string;
    value: Record<string, unknown>;
    indexes: { kitabId: string; nomor: number };
  };
  bookmark: {
    key: number;
    value: Record<string, unknown>;
    indexes: { tipe: string; createdAt: number };
  };
  lastRead: { key: string; value: Record<string, unknown> };
  jadwalCache: { key: [string, string]; value: JadwalCache };
  setting: { key: string; value: unknown };
}

let dbPromise: Promise<IDBPDatabase<IbadahkuDB>> | null = null;

export function getDb() {
  dbPromise ??= openDB<IbadahkuDB>('ibadahku-db', 1, {
    upgrade(db) {
      db.createObjectStore('surah', { keyPath: 'id' });
      db.createObjectStore('ayat', { keyPath: 'id' }).createIndex('surahId', 'surahId');
      db.createObjectStore('tafsir', { keyPath: ['surahId', 'ayat'] }).createIndex(
        'surahId',
        'surahId',
      );
      db.createObjectStore('kitabHadis', { keyPath: 'id' });
      const hadis = db.createObjectStore('hadis', { keyPath: 'id' });
      hadis.createIndex('kitabId', 'kitabId');
      hadis.createIndex('nomor', 'nomor');
      const bookmark = db.createObjectStore('bookmark', { keyPath: 'id', autoIncrement: true });
      bookmark.createIndex('tipe', 'tipe');
      bookmark.createIndex('createdAt', 'createdAt');
      db.createObjectStore('lastRead', { keyPath: 'id' });
      db.createObjectStore('jadwalCache', { keyPath: ['lokasiId', 'bulan'] });
      db.createObjectStore('setting');
    },
  });
  return dbPromise;
}
