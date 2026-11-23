import { useSyncExternalStore } from 'react';
import { cariQari, urlAudio, urlAudioPenuh } from './qari';

export type ModeAudio = 'ayat' | 'penuh';
export type UlangPlaylist = 'tidak' | 'surah' | 'semua';

export interface MetaSurah {
  surahId: number;
  namaSurah: string;
  jumlahAyat: number;
  qariId: string;
}

export interface StatusAudio {
  mode: ModeAudio | null;
  surahId: number | null;
  namaSurah: string;
  jumlahAyat: number;
  qariId: string;
  /** Indeks ayat (mulai 0) yang sedang diputar, khusus mode ayat */
  index: number | null;
  playing: boolean;
  error: string | null;
  waktu: number;
  durasi: number;
  timerAktif: boolean;
  sisaDetik: number;
  /** Jumlah surah dalam playlist; 0 bila bukan playlist */
  antrean: number;
  /** Posisi surah yang sedang diputar dalam playlist (mulai 0) */
  posisi: number;
  ulang: UlangPlaylist;
}

const AWAL: StatusAudio = {
  mode: null,
  surahId: null,
  namaSurah: '',
  jumlahAyat: 0,
  qariId: '',
  index: null,
  playing: false,
  error: null,
  waktu: 0,
  durasi: 0,
  timerAktif: false,
  sisaDetik: 0,
  antrean: 0,
  posisi: 0,
  ulang: 'tidak',
};

let status: StatusAudio = AWAL;
const pendengar = new Set<() => void>();
let el: HTMLAudioElement | null = null;
let daftarAntrean: Omit<MetaSurah, 'qariId'>[] = [];
let acakAntrean = false;

function kocok<T>(daftar: T[]): T[] {
  const hasil = [...daftar];
  for (let i = hasil.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [hasil[i], hasil[j]] = [hasil[j], hasil[i]];
  }
  return hasil;
}

function ubah(sebagian: Partial<StatusAudio>) {
  status = { ...status, ...sebagian };
  pendengar.forEach((fn) => fn());
}

/** Berlangganan sebagian status. Selector harus mengembalikan nilai sederhana (angka, string, boolean). */
export function useAudio<T extends string | number | boolean | null>(
  selector: (s: StatusAudio) => T,
): T {
  return useSyncExternalStore(
    (cb) => {
      pendengar.add(cb);
      return () => {
        pendengar.delete(cb);
      };
    },
    () => selector(status),
    () => selector(AWAL),
  );
}

function elemen() {
  if (el) return el;
  const a = new Audio();
  a.preload = 'none';
  a.addEventListener('play', () => ubah({ playing: true }));
  a.addEventListener('pause', () => ubah({ playing: false }));
  a.addEventListener('timeupdate', () => {
    if (status.mode === 'penuh') ubah({ waktu: a.currentTime });
  });
  const durasi = () => status.mode === 'penuh' && ubah({ durasi: a.duration || 0 });
  a.addEventListener('loadedmetadata', durasi);
  a.addEventListener('durationchange', durasi);
  a.addEventListener('ended', () => {
    if (status.mode === 'ayat' && status.index !== null) {
      if (status.index + 1 < status.jumlahAyat) mulaiAyat(status.index + 1);
      else selesaiSurah();
    } else {
      hentikanAudio();
    }
  });
  a.addEventListener('error', () => {
    if (!a.getAttribute('src')) return;
    ubah({ playing: false, error: 'Audio tidak dapat dimuat. Periksa koneksi internet.' });
  });
  el = a;
  return a;
}

function putar(a: HTMLAudioElement) {
  a.play().catch((e: unknown) => {
    if (e instanceof DOMException && e.name === 'AbortError') return;
    ubah({ error: 'Audio tidak dapat diputar. Periksa koneksi internet.' });
  });
}

function perbaruiMediaSession() {
  if (!('mediaSession' in navigator)) return;
  const ms = navigator.mediaSession;
  if (status.mode === null) {
    ms.metadata = null;
    for (const aksi of ['play', 'pause', 'stop', 'previoustrack', 'nexttrack', 'seekto'] as const) {
      ms.setActionHandler(aksi, null);
    }
    return;
  }
  ms.metadata = new MediaMetadata({
    title:
      status.mode === 'ayat'
        ? `${status.namaSurah}, ayat ${(status.index ?? 0) + 1}`
        : `Surah ${status.namaSurah}`,
    artist: cariQari(status.qariId).nama,
    album: 'Ibadahku',
  });
  ms.setActionHandler('play', () => el && putar(el));
  ms.setActionHandler('pause', () => el?.pause());
  ms.setActionHandler('stop', hentikanAudio);
  ms.setActionHandler('seekto', (d) => {
    if (el && d.seekTime !== undefined && status.mode === 'penuh') el.currentTime = d.seekTime;
  });
  if (status.mode === 'ayat') {
    ms.setActionHandler('previoustrack', () => geserAyat(-1));
    ms.setActionHandler('nexttrack', () => geserAyat(1));
  } else {
    ms.setActionHandler('previoustrack', null);
    ms.setActionHandler('nexttrack', null);
  }
}

function mulaiAyat(i: number) {
  const a = elemen();
  if (status.surahId === null || i < 0 || i >= status.jumlahAyat) return;
  ubah({ mode: 'ayat', index: i, error: null, waktu: 0, durasi: 0 });
  a.src = urlAudio(status.qariId, status.surahId, i + 1);
  putar(a);
  perbaruiMediaSession();
}

function mulaiDariAntrean(pos: number) {
  const surah = daftarAntrean[pos];
  if (!surah) return hentikanAudio();
  ubah({ ...surah, mode: 'ayat', posisi: pos, antrean: daftarAntrean.length });
  mulaiAyat(0);
}

function selesaiSurah() {
  if (status.ulang === 'surah') return mulaiAyat(0);
  if (daftarAntrean.length > 0) {
    if (status.posisi + 1 < daftarAntrean.length) return mulaiDariAntrean(status.posisi + 1);
    if (status.ulang === 'semua') {
      if (acakAntrean) daftarAntrean = kocok(daftarAntrean);
      return mulaiDariAntrean(0);
    }
  }
  hentikanAudio();
}

/** Putar beberapa surah berurutan, ayat demi ayat. */
export function mulaiPlaylist(
  surah: Omit<MetaSurah, 'qariId'>[],
  qariId: string,
  opsi: { ulang: UlangPlaylist; acak: boolean },
) {
  if (surah.length === 0) return;
  elemen();
  acakAntrean = opsi.acak;
  daftarAntrean = opsi.acak ? kocok(surah) : [...surah];
  ubah({ qariId, ulang: opsi.ulang });
  mulaiDariAntrean(0);
}

export function surahBerikutnya() {
  if (daftarAntrean.length === 0) return;
  const n = status.posisi + 1;
  if (n < daftarAntrean.length) mulaiDariAntrean(n);
  else if (status.ulang === 'semua') mulaiDariAntrean(0);
  else hentikanAudio();
}

export function surahSebelumnya() {
  if (daftarAntrean.length === 0) return;
  const n = status.posisi - 1;
  mulaiDariAntrean(n >= 0 ? n : status.ulang === 'semua' ? daftarAntrean.length - 1 : 0);
}

/** Putar ayat ke-(index+1) dari surah ini; bila ayat itu sedang diputar, jeda atau lanjutkan. */
export function tekanAyat(meta: MetaSurah, index: number) {
  if (status.mode === 'ayat' && status.surahId === meta.surahId && status.index === index) {
    togglePutar();
    return;
  }
  daftarAntrean = [];
  ubah({ ...meta, mode: 'ayat', antrean: 0, posisi: 0, ulang: 'tidak' });
  mulaiAyat(index);
}

export function mulaiSurahPenuh(meta: MetaSurah) {
  const a = elemen();
  daftarAntrean = [];
  ubah({
    ...meta,
    mode: 'penuh',
    index: null,
    error: null,
    waktu: 0,
    durasi: 0,
    antrean: 0,
    posisi: 0,
    ulang: 'tidak',
  });
  a.src = urlAudioPenuh(meta.qariId, meta.surahId);
  putar(a);
  perbaruiMediaSession();
}

export function geserAyat(arah: 1 | -1) {
  if (status.mode !== 'ayat' || status.index === null) return;
  const n = status.index + arah;
  if (n >= status.jumlahAyat && daftarAntrean.length > 0) surahBerikutnya();
  else mulaiAyat(n);
}

export function togglePutar() {
  if (!el || status.mode === null) return;
  if (el.paused) putar(el);
  else el.pause();
}

export function seekAudio(detik: number) {
  if (el) el.currentTime = detik;
}

let idTimer: ReturnType<typeof setInterval> | null = null;
let akhirTimer = 0;

export function batalTimer() {
  if (idTimer) clearInterval(idTimer);
  idTimer = null;
  ubah({ timerAktif: false, sisaDetik: 0 });
}

export function aturTimer(menit: number) {
  if (idTimer) clearInterval(idTimer);
  akhirTimer = Date.now() + menit * 60_000;
  ubah({ timerAktif: true, sisaDetik: menit * 60 });
  idTimer = setInterval(() => {
    const sisa = Math.max(0, Math.ceil((akhirTimer - Date.now()) / 1000));
    if (sisa <= 0) hentikanAudio();
    else ubah({ sisaDetik: sisa });
  }, 1000);
}

export function hentikanAudio() {
  if (el) {
    el.pause();
    el.removeAttribute('src');
    el.load();
  }
  if (idTimer) clearInterval(idTimer);
  idTimer = null;
  daftarAntrean = [];
  status = { ...AWAL, qariId: status.qariId };
  pendengar.forEach((fn) => fn());
  perbaruiMediaSession();
}
