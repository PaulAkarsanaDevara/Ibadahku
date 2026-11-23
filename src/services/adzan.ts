import { useSyncExternalStore } from 'react';
import { hentikanAudio } from '@/features/quran/audioStore';
import type { WaktuSholat } from '@/types';

const FILE_UMUM = '/audio/adzan.mp3';
const FILE_SUBUH = '/audio/adzan-subuh.mp3';

export type HasilPutar = 'ok' | 'tertahan' | 'tidak-ada' | 'gagal';

interface Status {
  memutar: boolean;
  tertahan: boolean;
}

const diam: Status = { memutar: false, tertahan: false };
let status = diam;
let audio: HTMLAudioElement | null = null;
const pendengar = new Set<() => void>();

function ubah(baru: Status) {
  status = baru;
  pendengar.forEach((fn) => fn());
}

async function adaFile(url: string) {
  try {
    const res = await fetch(url, { method: 'HEAD' });
    return res.ok && (res.headers.get('content-type') ?? '').startsWith('audio');
  } catch {
    return true;
  }
}

export function hentikanAdzan() {
  if (audio) {
    audio.pause();
    audio.src = '';
    audio = null;
  }
  ubah(diam);
}

export async function putarAdzan(waktu: WaktuSholat): Promise<HasilPutar> {
  hentikanAdzan();
  hentikanAudio();

  const url = waktu === 'subuh' && (await adaFile(FILE_SUBUH)) ? FILE_SUBUH : FILE_UMUM;
  if (url === FILE_UMUM && !(await adaFile(FILE_UMUM))) return 'tidak-ada';

  const a = new Audio(url);
  a.addEventListener('ended', () => audio === a && hentikanAdzan());
  audio = a;
  try {
    await a.play();
    ubah({ memutar: true, tertahan: false });
    return 'ok';
  } catch (e) {
    if ((e as DOMException).name === 'NotAllowedError') {
      ubah({ memutar: false, tertahan: true });
      return 'tertahan';
    }
    hentikanAdzan();
    return 'gagal';
  }
}

async function lanjutkan() {
  if (!audio) return;
  try {
    await audio.play();
    ubah({ memutar: true, tertahan: false });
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
    () => diam,
  );
  return { ...s, lanjutkan };
}
