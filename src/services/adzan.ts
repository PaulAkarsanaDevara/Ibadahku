import { useSyncExternalStore } from 'react';
import { hentikanAudio } from '@/features/quran/audioStore';
import type { WaktuSholat } from '@/types';
import { buatAudioHening } from './hening';

const FILE_UMUM = '/audio/adzan.mp3';
const FILE_SUBUH = '/audio/adzan-subuh.mp3';
const JEDA_DETAK_MS = 15_000;
const JUDUL_SIAGA = 'Siaga adzan';
const JUDUL_ADZAN = 'Adzan';

export type HasilPutar = 'ok' | 'tertahan' | 'tidak-ada' | 'gagal';
export type StatusSiaga = 'mati' | 'aktif' | 'terputus';

interface Status {
  memutar: boolean;
  tertahan: boolean;
  // Ditolak browser karena halaman belum disentuh, bukan dijeda
  diblokir: boolean;
  siaga: StatusSiaga;
}

const awal: Status = { memutar: false, tertahan: false, diblokir: false, siaga: 'mati' };
let status = awal;
// Satu elemen dipakai untuk hening dan adzan, agar izin putar di latar belakang tetap berlaku
let audio: HTMLAudioElement | null = null;
let mode: 'diam' | 'hening' | 'adzan' = 'diam';
let siagaDiminta = false;
let keteranganSiaga = '';
let sumberHening = '';
let urutan = 0;
let detakTerakhir = 0;
const pendengar = new Set<() => void>();
const pendetak = new Set<() => void>();

function ubah(sebagian: Partial<Status>) {
  status = { ...status, ...sebagian };
  pendengar.forEach((fn) => fn());
}

// Info pemutar Qur'an tidak boleh tertimpa
const infoMilikAdzan = () => {
  const judul = navigator.mediaSession.metadata?.title;
  return judul === undefined || judul === JUDUL_SIAGA || judul === JUDUL_ADZAN;
};

function aturInfoMedia(judul: string | null, keterangan = '') {
  if (!('mediaSession' in navigator) || !infoMilikAdzan()) return;
  navigator.mediaSession.metadata = judul
    ? new MediaMetadata({ title: judul, artist: keterangan, album: 'Ibadahku' })
    : null;
}

function elemen() {
  if (audio) return audio;
  const a = new Audio();
  a.addEventListener('playing', () => {
    if (mode !== 'hening') return;
    ubah({ siaga: 'aktif' });
    aturInfoMedia(JUDUL_SIAGA, keteranganSiaga);
  });
  a.addEventListener('pause', () => {
    if (!a.paused || a.ended) return;
    if (mode === 'hening') ubah({ siaga: 'terputus' });
    if (mode === 'adzan') ubah({ memutar: false, tertahan: true });
  });
  a.addEventListener('ended', () => mode === 'adzan' && hentikanAdzan());
  // Tetap berjalan saat timer halaman diperlambat browser di latar belakang
  a.addEventListener('timeupdate', () => {
    if (mode !== 'hening' || Date.now() - detakTerakhir < JEDA_DETAK_MS) return;
    detakTerakhir = Date.now();
    pendetak.forEach((fn) => fn());
  });
  audio = a;
  return a;
}

function lepas() {
  mode = 'diam';
  if (!audio) return;
  audio.pause();
  audio.removeAttribute('src');
  audio.load();
  aturInfoMedia(null);
}

async function putarHening() {
  const a = elemen();
  sumberHening ||= buatAudioHening();
  mode = 'hening';
  a.loop = true;
  a.src = sumberHening;
  try {
    await a.play();
  } catch (e) {
    if ((e as DOMException).name !== 'AbortError' && mode === 'hening') {
      ubah({ siaga: 'terputus' });
    }
  }
}

export function mulaiSiaga() {
  siagaDiminta = true;
  if (mode === 'adzan' || (mode === 'hening' && audio && !audio.paused)) return;
  void putarHening();
}

export function hentikanSiaga() {
  siagaDiminta = false;
  if (mode === 'hening') lepas();
  if (status.siaga !== 'mati') ubah({ siaga: 'mati' });
}

export function aturKeteranganSiaga(teks: string) {
  if (teks === keteranganSiaga) return;
  keteranganSiaga = teks;
  if (mode === 'hening') aturInfoMedia(JUDUL_SIAGA, teks);
}

export function padaDetak(fn: () => void) {
  pendetak.add(fn);
  return () => {
    pendetak.delete(fn);
  };
}

async function adaFile(url: string) {
  try {
    if ('caches' in window && (await caches.match(url, { ignoreSearch: true }))) return true;
    const res = await fetch(url, { method: 'HEAD' });
    return res.ok && (res.headers.get('content-type') ?? '').startsWith('audio');
  } catch {
    return url === FILE_UMUM;
  }
}

export function hentikanAdzan() {
  urutan++;
  if (mode === 'adzan') {
    if (siagaDiminta) void putarHening();
    else lepas();
  }
  if (status.memutar || status.tertahan) {
    ubah({ memutar: false, tertahan: false, diblokir: false });
  }
}

export async function putarAdzan(waktu: WaktuSholat): Promise<HasilPutar> {
  hentikanAudio();
  const nomor = ++urutan;

  const url = waktu === 'subuh' && (await adaFile(FILE_SUBUH)) ? FILE_SUBUH : FILE_UMUM;
  if (url === FILE_UMUM && !(await adaFile(FILE_UMUM))) return 'tidak-ada';
  if (nomor !== urutan) return 'ok';

  const a = elemen();
  mode = 'adzan';
  a.loop = false;
  a.src = url;
  aturInfoMedia(JUDUL_ADZAN);
  try {
    await a.play();
    ubah({ memutar: true, tertahan: false, diblokir: false });
    return 'ok';
  } catch (e) {
    if (nomor !== urutan) return 'ok';
    if ((e as DOMException).name === 'NotAllowedError') {
      ubah({ memutar: false, tertahan: true, diblokir: true });
      return 'tertahan';
    }
    hentikanAdzan();
    return 'gagal';
  }
}

async function lanjutkan() {
  if (mode !== 'adzan' || !audio) return;
  try {
    await audio.play();
    ubah({ memutar: true, tertahan: false, diblokir: false });
  } catch {
    hentikanAdzan();
  }
}

export function useAdzan() {
  const s = useSyncExternalStore(
    (cb) => {
      pendengar.add(cb);
      return () => {
        pendengar.delete(cb);
      };
    },
    () => status,
    () => awal,
  );
  return { ...s, lanjutkan };
}
