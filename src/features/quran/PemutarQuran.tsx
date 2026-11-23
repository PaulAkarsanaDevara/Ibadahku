import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, SkipBack, SkipForward, X } from 'lucide-react';
import {
  aturTimer,
  batalTimer,
  geserAyat,
  hentikanAudio,
  seekAudio,
  surahBerikutnya,
  surahSebelumnya,
  togglePutar,
  useAudio,
} from './audioStore';
import { cariQari } from './qari';
import SleepTimerButton from './SleepTimerButton';

const format = (detik: number) => {
  if (!Number.isFinite(detik) || detik < 0) return '0:00';
  const m = Math.floor(detik / 60);
  return `${m}:${String(Math.floor(detik % 60)).padStart(2, '0')}`;
};

const timer = { atur: aturTimer, batal: batalTimer };

/** Pemutar murottal yang tetap tampil di semua halaman selama audio aktif. */
export default function PemutarQuran() {
  const mode = useAudio((s) => s.mode);
  const surahId = useAudio((s) => s.surahId);
  const namaSurah = useAudio((s) => s.namaSurah);
  const jumlahAyat = useAudio((s) => s.jumlahAyat);
  const qariId = useAudio((s) => s.qariId);
  const index = useAudio((s) => s.index);
  const playing = useAudio((s) => s.playing);
  const error = useAudio((s) => s.error);
  const waktu = useAudio((s) => s.waktu);
  const durasi = useAudio((s) => s.durasi);
  const timerAktif = useAudio((s) => s.timerAktif);
  const sisaDetik = useAudio((s) => s.sisaDetik);
  const antrean = useAudio((s) => s.antrean);
  const posisi = useAudio((s) => s.posisi);
  const ulang = useAudio((s) => s.ulang);
  const kotak = useRef<HTMLDivElement>(null);

  // Memberi tahu elemen tetap lain (banner, tombol adzan) dan konten berapa tinggi pemutar
  useEffect(() => {
    const root = document.documentElement;
    const el = kotak.current;
    if (!el || mode === null) {
      root.style.removeProperty('--tinggi-pemutar');
      return;
    }
    const ukur = () => root.style.setProperty('--tinggi-pemutar', `${el.offsetHeight}px`);
    ukur();
    const ro = new ResizeObserver(ukur);
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty('--tinggi-pemutar');
    };
  }, [mode]);

  if (mode === null || surahId === null) return null;

  const judul =
    mode === 'ayat' ? `${namaSurah}, ayat ${(index ?? 0) + 1}` : `Surah ${namaSurah}, penuh`;
  const tujuan =
    mode === 'ayat' ? `/quran/${surahId}?ayat=${(index ?? 0) + 1}` : `/quran/${surahId}`;

  return (
    <div
      ref={kotak}
      className="fixed inset-x-0 bottom-[calc(56px+env(safe-area-inset-bottom))] z-30 border-t border-stone-300/70 bg-paper md:bottom-0 md:left-56 lg:left-60 dark:border-neutral-800 dark:bg-night"
    >
      <div className="mx-auto max-w-3xl px-3 sm:px-6">
        <div className="flex items-center gap-1">
          <Link to={tujuan} className="min-w-0 flex-1 py-1" aria-label={`Buka ${judul}`}>
            <p className="truncate text-sm font-medium">{judul}</p>
            <p className="truncate text-xs text-stone-500">{error ?? cariQari(qariId).nama}</p>
          </Link>
          <SleepTimerButton
            timer={{ aktif: timerAktif, sisaDetik, atur: timer.atur, batal: timer.batal }}
          />
          {mode === 'ayat' && (
            <button
              aria-label="Ayat sebelumnya"
              onClick={() => geserAyat(-1)}
              disabled={index === 0}
              className="flex h-12 w-11 items-center justify-center disabled:opacity-30"
            >
              <SkipBack size={20} strokeWidth={1.75} />
            </button>
          )}
          <button
            aria-label={playing ? 'Jeda' : 'Putar'}
            onClick={togglePutar}
            className="flex h-12 w-12 items-center justify-center text-brand-700 dark:text-brand-300"
          >
            {playing ? (
              <Pause size={24} strokeWidth={1.75} />
            ) : (
              <Play size={24} strokeWidth={1.75} />
            )}
          </button>
          {mode === 'ayat' && (
            <button
              aria-label="Ayat berikutnya"
              onClick={() => geserAyat(1)}
              disabled={index === jumlahAyat - 1}
              className="flex h-12 w-11 items-center justify-center disabled:opacity-30"
            >
              <SkipForward size={20} strokeWidth={1.75} />
            </button>
          )}
          <button
            aria-label="Tutup pemutar"
            onClick={hentikanAudio}
            className="-mr-2 flex h-12 w-11 items-center justify-center text-stone-500"
          >
            <X size={18} />
          </button>
        </div>
        {antrean > 0 && (
          <div className="flex items-center justify-between gap-2 pb-1 text-xs text-stone-500">
            <span className="min-w-0 truncate">
              Playlist: surah {posisi + 1} dari {antrean}
              {ulang === 'surah' && ' · ulang surah'}
              {ulang === 'semua' && ' · ulang playlist'}
            </span>
            <span className="flex shrink-0">
              <button
                onClick={surahSebelumnya}
                disabled={posisi === 0 && ulang !== 'semua'}
                className="min-h-[36px] px-2 text-brand-700 disabled:opacity-30 dark:text-brand-300"
              >
                Surah sebelumnya
              </button>
              <button
                onClick={surahBerikutnya}
                className="min-h-[36px] px-2 text-brand-700 dark:text-brand-300"
              >
                Surah berikutnya
              </button>
            </span>
          </div>
        )}
        {mode === 'penuh' && (
          <div className="flex items-center gap-2 pb-2">
            <span className="w-10 text-xs tabular-nums text-stone-500">{format(waktu)}</span>
            <input
              type="range"
              aria-label="Posisi audio"
              min={0}
              max={durasi || 0}
              step={1}
              value={Math.min(waktu, durasi || 0)}
              onChange={(e) => seekAudio(Number(e.target.value))}
              disabled={!durasi}
              className="h-6 min-w-0 flex-1 accent-brand-600"
            />
            <span className="w-10 text-right text-xs tabular-nums text-stone-500">
              {format(durasi)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
