import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { Pause, Play, SkipBack, SkipForward, X } from 'lucide-react';
import type { Ayat } from '@/types';
import { cariQari, urlAudio } from './qari';
import SleepTimerButton from './SleepTimerButton';
import { useSleepTimer, type SleepTimer } from './useSleepTimer';

export interface AyatAudio {
  index: number | null;
  playing: boolean;
  error: string | null;
  tekan: (i: number) => void;
  toggle: () => void;
  geser: (arah: 1 | -1) => void;
  stop: () => void;
  timer: SleepTimer;
  onPlay: () => void;
  onPause: () => void;
  onEnded: () => void;
  onError: () => void;
}

export function useAyatAudio(
  ayat: Ayat[],
  qariId: string,
  onIndexChange?: (i: number) => void,
): [AyatAudio, RefObject<HTMLAudioElement>] {
  const ref = useRef<HTMLAudioElement>(null);
  const callback = useRef(onIndexChange);
  const [index, setIndex] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stopRef = useRef<() => void>(() => undefined);
  const timer = useSleepTimer(() => stopRef.current());
  const { batal } = timer;

  useEffect(() => {
    callback.current = onIndexChange;
  });

  const mulai = useCallback(
    (i: number) => {
      const el = ref.current;
      if (!el || i < 0 || i >= ayat.length) return;
      setIndex(i);
      setError(null);
      el.src = urlAudio(qariId, ayat[i].surahId, ayat[i].nomorAyat);
      el.play().catch((e: unknown) => {
        if (e instanceof DOMException && e.name === 'AbortError') return;
        setError('Audio tidak dapat diputar. Periksa koneksi internet.');
      });
      callback.current?.(i);
    },
    [ayat, qariId],
  );

  const stop = useCallback(() => {
    const el = ref.current;
    if (el) {
      el.pause();
      el.removeAttribute('src');
      el.load();
    }
    batal();
    setIndex(null);
    setPlaying(false);
    setError(null);
  }, [batal]);

  useEffect(() => {
    stopRef.current = stop;
  }, [stop]);

  const toggle = useCallback(() => {
    const el = ref.current;
    if (!el || index === null) return;
    if (el.paused) el.play().catch(() => setError('Audio tidak dapat diputar.'));
    else el.pause();
  }, [index]);

  const audio: AyatAudio = {
    index,
    playing,
    error,
    tekan: (i) => (i === index ? toggle() : mulai(i)),
    toggle,
    geser: (arah) => index !== null && mulai(index + arah),
    stop,
    timer,
    onPlay: () => setPlaying(true),
    onPause: () => setPlaying(false),
    onEnded: () => (index !== null && index + 1 < ayat.length ? mulai(index + 1) : stop()),
    onError: () => {
      setPlaying(false);
      setError('Audio tidak dapat dimuat. Periksa koneksi internet.');
    },
  };
  return [audio, ref];
}

interface Props {
  audio: AyatAudio;
  audioRef: RefObject<HTMLAudioElement>;
  ayat: Ayat[];
  namaSurah: string;
  qariId: string;
}

export default function AudioPlayer({ audio, audioRef, ayat, namaSurah, qariId }: Props) {
  const aktif = audio.index !== null ? ayat[audio.index] : null;

  return (
    <>
      <audio
        ref={audioRef}
        preload="none"
        onPlay={audio.onPlay}
        onPause={audio.onPause}
        onEnded={audio.onEnded}
        onError={audio.onError}
      />
      {aktif && (
        <div className="fixed inset-x-0 bottom-[calc(56px+env(safe-area-inset-bottom))] z-30 border-t border-stone-300/70 bg-paper md:bottom-0 md:left-56 lg:left-60 dark:border-neutral-800 dark:bg-night">
          <div className="mx-auto flex max-w-3xl items-center gap-1 px-3 sm:px-6">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">
                {namaSurah}, ayat {aktif.nomorAyat}
              </p>
              <p className="truncate text-xs text-stone-500">
                {audio.error ?? cariQari(qariId).nama}
              </p>
            </div>
            <SleepTimerButton timer={audio.timer} />
            <button
              aria-label="Ayat sebelumnya"
              onClick={() => audio.geser(-1)}
              disabled={audio.index === 0}
              className="flex h-12 w-11 items-center justify-center disabled:opacity-30"
            >
              <SkipBack size={20} strokeWidth={1.75} />
            </button>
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
              aria-label="Ayat berikutnya"
              onClick={() => audio.geser(1)}
              disabled={audio.index === ayat.length - 1}
              className="flex h-12 w-11 items-center justify-center disabled:opacity-30"
            >
              <SkipForward size={20} strokeWidth={1.75} />
            </button>
            <button
              aria-label="Tutup pemutar"
              onClick={audio.stop}
              className="-mr-2 flex h-12 w-11 items-center justify-center text-stone-500"
            >
              <X size={18} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
