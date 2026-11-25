import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useWindowVirtualizer } from '@tanstack/react-virtual';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import EmptyState from '@/components/EmptyState';
import Loader from '@/components/Loader';
import { getAyatBySurah, getSurah, putLastRead } from '@/db/queries';
import { toggleBookmark } from '@/features/bookmark/bookmarkSlice';
import { useSeo } from '@/lib/seo';
import type { Ayat, Surah } from '@/types';
import AyahItem from './AyahItem';
import { mulaiSurahPenuh, tekanAyat, useAudio, type MetaSurah } from './audioStore';
import GulirOtomatis from './GulirOtomatis';
import ReaderSettings from './ReaderSettings';
import { muatTajwid, type AyatTajwid } from './tajwid';
import TafsirSheet from './TafsirSheet';

const TANPA_BASMALAH = [1, 9];

// Tombol putar surah penuh disembunyikan dulu. Ubah ke true untuk menampilkannya lagi.
const TAMPILKAN_SURAH_PENUH = false;

export default function ReaderPage() {
  const surahId = Number(useParams().surahId);
  const [params] = useSearchParams();
  const ayatTujuan = Number(params.get('ayat')) || 1;

  if (!Number.isInteger(surahId) || surahId < 1 || surahId > 114) {
    return <EmptyState title="Surah tidak ditemukan" />;
  }
  return <ReaderData key={surahId} surahId={surahId} ayatTujuan={ayatTujuan} />;
}

function ReaderData({ surahId, ayatTujuan }: { surahId: number; ayatTujuan: number }) {
  const [surah, setSurah] = useState<Surah | null>(null);
  const [ayat, setAyat] = useState<Ayat[] | null>(null);
  const { fontSizeArab, showLatin, showTerjemah, showTajwid, qariId } = useAppSelector(
    (s) => s.setting,
  );
  const [tajwid, setTajwid] = useState<AyatTajwid[] | null>(null);
  const [tajwidGagal, setTajwidGagal] = useState(false);

  useEffect(() => {
    if (!showTajwid) return;
    let batal = false;
    muatTajwid(surahId)
      .then((d) => {
        if (batal) return;
        setTajwid(d);
        setTajwidGagal(false);
      })
      .catch(() => !batal && setTajwidGagal(true));
    return () => {
      batal = true;
    };
  }, [surahId, showTajwid]);

  useEffect(() => {
    let batal = false;
    Promise.all([getSurah(surahId), getAyatBySurah(surahId)]).then(([s, a]) => {
      if (batal) return;
      setSurah(s ?? null);
      setAyat(a);
    });
    return () => {
      batal = true;
    };
  }, [surahId]);

  useSeo(
    surah
      ? {
          title: `Surah ${surah.namaLatin} (${surah.arti}): Teks Arab, Latin, dan Terjemah`,
          description: `Baca Surah ${surah.namaLatin} (${surah.nama}), ${surah.arti}, ${surah.jumlahAyat} ayat, turun di ${surah.tempatTurun}. Teks Arab, latin, terjemah Indonesia, tafsir, dan audio murottal.`,
        }
      : null,
  );

  if (!surah || !ayat) return <Loader />;
  if (ayat.length === 0) return <EmptyState title="Data surah belum tersedia" />;

  return (
    <Reader
      surah={surah}
      ayat={ayat}
      ayatTujuan={ayatTujuan}
      tampilan={{ fontSize: fontSizeArab, showLatin, showTerjemah, qariId }}
      tajwid={showTajwid ? tajwid : null}
      tajwidGagal={showTajwid && tajwidGagal}
    />
  );
}

interface ReaderProps {
  surah: Surah;
  ayat: Ayat[];
  ayatTujuan: number;
  tampilan: { fontSize: number; showLatin: boolean; showTerjemah: boolean; qariId: string };
  tajwid: AyatTajwid[] | null;
  tajwidGagal: boolean;
}

function Reader({ surah, ayat, ayatTujuan, tampilan, tajwid, tajwidGagal }: ReaderProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);
  const [tafsirAyat, setTafsirAyat] = useState<number | null>(null);
  const dispatch = useAppDispatch();
  const bookmarks = useAppSelector((s) => s.bookmark.items);
  const tersimpan = useMemo(
    () => new Set(bookmarks.filter((b) => b.tipe === 'ayat').map((b) => b.refId)),
    [bookmarks],
  );

  const virtualizer = useWindowVirtualizer({
    count: ayat.length,
    estimateSize: () => 220,
    overscan: 4,
    scrollMargin: offset,
  });

  const meta: MetaSurah = useMemo(
    () => ({
      surahId: surah.id,
      namaSurah: surah.namaLatin,
      jumlahAyat: ayat.length,
      qariId: tampilan.qariId,
    }),
    [surah.id, surah.namaLatin, ayat.length, tampilan.qariId],
  );
  const indexAudio = useAudio((s) =>
    s.mode === 'ayat' && s.surahId === surah.id ? s.index : null,
  );
  const playingAudio = useAudio((s) => s.playing);
  const penuhAktif = useAudio((s) => s.mode === 'penuh' && s.surahId === surah.id);
  const mulaiPenuh = useCallback(() => mulaiSurahPenuh(meta), [meta]);

  // Gulir mengikuti ayat yang sedang diputar, hanya saat ayat berganti di halaman ini
  const indexSebelumnya = useRef(indexAudio);
  useEffect(() => {
    if (indexAudio !== null && indexAudio !== indexSebelumnya.current) {
      virtualizer.scrollToIndex(indexAudio, { align: 'center' });
    }
    indexSebelumnya.current = indexAudio;
  }, [indexAudio, virtualizer]);

  const bookmarkAyat = useCallback(
    (n: number) =>
      dispatch(
        toggleBookmark({
          tipe: 'ayat',
          refId: `${surah.id}:${n}`,
          label: `${surah.namaLatin}: ${n}`,
        }),
      ),
    [dispatch, surah],
  );
  const putar = useCallback((n: number) => tekanAyat(meta, n - 1), [meta]);
  const buatTeks = useCallback(
    (n: number) => {
      const a = ayat.find((x) => x.nomorAyat === n);
      if (!a) return '';
      return [a.teksArab, a.teksLatin, `"${a.terjemahan}"`, `QS. ${surah.namaLatin}: ${n}`]
        .filter(Boolean)
        .join('\n\n');
    },
    [ayat, surah.namaLatin],
  );

  useEffect(() => {
    setOffset(listRef.current?.offsetTop ?? 0);
  }, []);

  useEffect(() => {
    const idx = ayat.findIndex((a) => a.nomorAyat === ayatTujuan);
    if (idx > 0) virtualizer.scrollToIndex(idx, { align: 'start' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    // Dibatasi, bukan ditunda: gulir otomatis memicu scroll tanpa henti
    const simpan = () => {
      timer ??= setTimeout(() => {
        timer = undefined;
        const mulai = virtualizer.range?.startIndex ?? 0;
        putLastRead(surah.id, ayat[mulai].nomorAyat);
      }, 800);
    };
    window.addEventListener('scroll', simpan, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', simpan);
    };
  }, [virtualizer, surah.id, ayat]);

  return (
    <section className="pb-16">
      <Link
        to="/quran"
        className="-ml-2 inline-flex min-h-[44px] items-center gap-1 px-2 text-sm text-stone-500"
      >
        <ChevronLeft size={16} /> Daftar surah
      </Link>

      <header className="border-b border-stone-300/70 pb-5 text-center dark:border-neutral-800">
        <p className="font-arab text-4xl text-brand-700 dark:text-brand-300" dir="rtl">
          {surah.nama}
        </p>
        <h1 className="mt-1 font-display text-2xl">{surah.namaLatin}</h1>
        <p className="text-sm text-stone-500">
          {surah.arti} · {surah.jumlahAyat} ayat · {surah.tempatTurun}
        </p>
        {TAMPILKAN_SURAH_PENUH && !penuhAktif && (
          <button
            onClick={mulaiPenuh}
            className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-brand-600 px-5 text-sm text-brand-700 dark:border-brand-300 dark:text-brand-300"
          >
            <Play size={16} strokeWidth={1.75} /> Putar surah penuh
          </button>
        )}
        {!TANPA_BASMALAH.includes(surah.id) && (
          <p className="mt-4 font-arab text-3xl" dir="rtl" lang="ar">
            بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
          </p>
        )}
      </header>

      <ReaderSettings denganTajwid />
      {tajwidGagal && (
        <p role="status" className="pb-2 text-sm text-red-700 dark:text-red-400">
          Data tajwid belum bisa dimuat. Periksa koneksi internet lalu coba lagi.
        </p>
      )}

      <div ref={listRef} style={{ height: virtualizer.getTotalSize(), position: 'relative' }}>
        {virtualizer.getVirtualItems().map((v) => (
          <div
            key={v.key}
            ref={virtualizer.measureElement}
            data-index={v.index}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              transform: `translateY(${v.start - virtualizer.options.scrollMargin}px)`,
            }}
          >
            <AyahItem
              ayat={ayat[v.index]}
              fontSize={tampilan.fontSize}
              showLatin={tampilan.showLatin}
              showTerjemah={tampilan.showTerjemah}
              tajwid={tajwid?.[ayat[v.index].nomorAyat - 1]}
              aktif={indexAudio === v.index}
              playing={indexAudio === v.index && playingAudio}
              bookmarked={tersimpan.has(`${surah.id}:${ayat[v.index].nomorAyat}`)}
              onPlay={putar}
              onTafsir={setTafsirAyat}
              onBookmark={bookmarkAyat}
              buatTeks={buatTeks}
              judul={surah.namaLatin}
            />
          </div>
        ))}
      </div>

      <nav className="mt-6 flex justify-between">
        {surah.id > 1 ? (
          <Link
            to={`/quran/${surah.id - 1}`}
            className="flex min-h-[44px] items-center gap-1 text-sm text-brand-700 dark:text-brand-300"
          >
            <ChevronLeft size={16} /> Surah sebelumnya
          </Link>
        ) : (
          <span />
        )}
        {surah.id < 114 && (
          <Link
            to={`/quran/${surah.id + 1}`}
            className="flex min-h-[44px] items-center gap-1 text-sm text-brand-700 dark:text-brand-300"
          >
            Surah berikutnya <ChevronRight size={16} />
          </Link>
        )}
      </nav>

      <GulirOtomatis
        tertutup={tafsirAyat !== null}
        murottal={indexAudio !== null && playingAudio}
      />

      {tafsirAyat !== null && (
        <TafsirSheet
          surahId={surah.id}
          nomorAyat={tafsirAyat}
          namaSurah={surah.namaLatin}
          onTutup={() => setTafsirAyat(null)}
        />
      )}
    </section>
  );
}
