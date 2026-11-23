import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { Pause, Play, X } from 'lucide-react';
import { cariQari, urlAudioPenuh } from './qari';
import SleepTimerButton from './SleepTimerButton';
import { useSleepTimer, type SleepTimer } from './useSleepTimer';

export interface SurahAudio {
  aktif: boolean;
  playing: boolean;
  waktu: number;
  durasi: number;
  error: string | null;
  timer: SleepTimer;
  mulai: () => void;
  toggle: () => void;
  seek: (detik: number) => void;
  stop: () => void;
  onPlay: () => void;
  onPause: () => void;
  onEnded: () => void;
  onError: () => void;
  onTimeUpdate: () => void;
  onMetadata: () => void;
}

export function useSurahAudio(
  surahId: number,
  qariId: string,
  namaSurah: string,
): [SurahAudio, RefObject<HTMLAudioElement>] {
  const ref = useRef<HTMLAudioElement>(null);
  const [aktif, setAktif] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [waktu, setWaktu] = useState(0);
  const [durasi, setDurasi] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const stopRef = useRef<() => void>(() => undefined);
  const timer = useSleepTimer(() => stopRef.current());
  const { batal } = timer;

  const stop = useCallback(() => {
    const el = ref.current;
    if (el) {
      el.pause();
      el.removeAttribute('src');
      el.load();
    }
    batal();
    setAktif(false);
    setPlaying(false);
    setWaktu(0);
    setDurasi(0);
    setError(null);
  }, [batal]);

  useEffect(() => {
    stopRef.current = stop;
  }, [stop]);

  const mulai = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setAktif(true);
    setError(null);
    el.src = urlAudioPenuh(qariId, surahId);
    el.play().catch((e: unknown) => {
      if (e instanceof DOMException && e.name === 'AbortError') return;
      setError('Audio tidak dapat diputar. Periksa koneksi internet.');
    });
  }, [qariId, surahId]);

  const toggle = useCallback(() => {
    const el = ref.current;
    if (!el || !aktif) return;
    if (el.paused) el.play().catch(() => setError('Audio tidak dapat diputar.'));
    else el.pause();
  }, [aktif]);

  const seek = useCallback((detik: number) => {
    const el = ref.current;
    if (el) el.currentTime = detik;
  }, []);

  useEffect(() => {
    if (!aktif || !('mediaSession' in navigator)) return;
    const ms = navigator.mediaSession;
    ms.metadata = new MediaMetadata({
      title: `Surah ${namaSurah}`,
      artist: cariQari(qariId).nama,
      album: 'Ibadahku',
    });
    ms.setActionHandler('play', () => void ref.current?.play());
    ms.setActionHandler('pause', () => ref.current?.pause());
    ms.setActionHandler('stop', () => stopRef.current());
    ms.setActionHandler('seekto', (d) => {
      if (ref.current && d.seekTime !== undefined) ref.current.currentTime = d.seekTime;
    });
    return () => {
      ms.metadata = null;
      for (const aksi of ['play', 'pause', 'stop', 'seekto'] as const) {
        ms.setActionHandler(aksi, null);
      }
    };
  }, [aktif, namaSurah, qariId]);

  const audio: SurahAudio = {
    aktif,
    playing,
    waktu,
    durasi,
    error,
    timer,
    mulai,
    toggle,
    seek,
    stop,
    onPlay: () => setPlaying(true),
    onPause: () => setPlaying(false),
    onEnded: stop,
    onError: () => {
      setPlaying(false);
      setError('Audio tidak dapat dimuat. Periksa koneksi internet.');
    },
    onTimeUpdate: () => setWaktu(ref.current?.currentTime ?? 0),
    onMetadata: () => setDurasi(ref.current?.duration ?? 0),
  };
  return [audio, ref];
}

const format = (detik: number) => {
  if (!Number.isFinite(detik) || detik < 0) return '0:00';
  const m = Math.floor(detik / 60);
  return `${m}:${String(Math.floor(detik % 60)).padStart(2, '0')}`;
};

interface Props {
  audio: SurahAudio;
  audioRef: RefObject<HTMLAudioElement>;
  namaSurah: string;
  qariId: string;
}

export default function SurahPlayer({ audio, audioRef, namaSurah, qariId }: Props) {
  return (
    <>
      <audio
        ref={audioRef}
        preload="none"
        onPlay={audio.onPlay}
        onPause={audio.onPause}
        onEnded={audio.onEnded}
        onError={audio.onError}
        onTimeUpdate={audio.onTimeUpdate}
        onLoadedMetadata={audio.onMetadata}
        onDurationChange={audio.onMetadata}
      />
      {audio.aktif && (
        <div className="fixed inset-x-0 bottom-[calc(56px+env(safe-area-inset-bottom))] z-30 border-t border-stone-300/70 bg-paper md:bottom-0 md:left-56 lg:left-60 dark:border-neutral-800 dark:bg-night">
          <div className="mx-auto max-w-3xl px-3 sm:px-6">
            <div className="flex items-center gap-1">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">Surah {namaSurah}, penuh</p>
                <p className="truncate text-xs text-stone-500">
                  {audio.error ?? cariQari(qariId).nama}
                </p>
              </div>
              <SleepTimerButton timer={audio.timer} />
              <button
                aria-label={audio.playing ? 'Jeda' : 'Putar'}
                onClick={audio.toggle}
                className="flex h-12 w-12 items-center justify-center text-brand-700 dark:text-brand-300"
              >
                {audio.playing ? (
                  <Pause size={24} strokeWidth={1.75} />
                ) : (
                  <Play size={24} strokeWidth={1.75} />
                )}
              </button>
              <button
                aria-label="Tutup pemutar"
                onClick={audio.stop}
                className="-mr-2 flex h-12 w-11 items-center justify-center text-stone-500"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex items-center gap-2 pb-2">
              <span className="w-10 text-xs tabular-nums text-stone-500">
                {format(audio.waktu)}
              </span>
              <input
                type="range"
                aria-label="Posisi audio"
                min={0}
                max={audio.durasi || 0}
                step={1}
                value={Math.min(audio.waktu, audio.durasi || 0)}
                onChange={(e) => audio.seek(Number(e.target.value))}
                disabled={!audio.durasi}
                className="h-6 min-w-0 flex-1 accent-brand-600"
              />
              <span className="w-10 text-right text-xs tabular-nums text-stone-500">
                {format(audio.durasi)}
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
