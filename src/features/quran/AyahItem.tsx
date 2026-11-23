import { memo } from 'react';
import { Bookmark, BookText, Pause, Play } from 'lucide-react';
import ShareButton from '@/components/ShareButton';
import type { Ayat } from '@/types';
import { halamanDimulai, juzDimulai } from './mushaf';
import { buatPotongan, type AyatTajwid } from './tajwid';

interface Props {
  ayat: Ayat;
  fontSize: number;
  showLatin: boolean;
  showTerjemah: boolean;
  tajwid?: AyatTajwid | null;
  aktif: boolean;
  playing: boolean;
  bookmarked: boolean;
  onPlay: (nomorAyat: number) => void;
  onTafsir: (nomorAyat: number) => void;
  onBookmark: (nomorAyat: number) => void;
  buatTeks: (nomorAyat: number) => string;
  judul: string;
}

const tombol =
  'flex h-10 w-10 items-center justify-center rounded-md text-stone-500 active:bg-stone-200/60 dark:active:bg-stone-800';

function AyahItem({
  ayat,
  fontSize,
  showLatin,
  showTerjemah,
  tajwid,
  aktif,
  playing,
  bookmarked,
  onPlay,
  onTafsir,
  onBookmark,
  buatTeks,
  judul,
}: Props) {
  const n = ayat.nomorAyat;
  const juz = juzDimulai(ayat.surahId, n);
  const halaman = halamanDimulai(ayat.surahId, n);

  return (
    <article
      className={`border-b border-stone-300/70 py-4 dark:border-neutral-800 ${
        aktif ? 'bg-brand-50 dark:bg-neutral-900/60' : ''
      }`}
    >
      <div className="mb-2 flex items-center justify-between">
        <span className="flex h-7 w-7 items-center justify-center rounded-full border border-stone-300 text-xs tabular-nums text-stone-500 dark:border-neutral-700">
          {n}
        </span>
        {(juz || halaman) && (
          <span className="mr-auto pl-2 text-xs text-stone-500">
            {[juz && `Juz ${juz}`, halaman && `Hal. ${halaman}`].filter(Boolean).join(' · ')}
          </span>
        )}
        <div className="flex">
          <button
            className={`${tombol} ${aktif ? 'text-brand-700 dark:text-brand-300' : ''}`}
            aria-label={playing ? `Jeda ayat ${n}` : `Putar ayat ${n}`}
            onClick={() => onPlay(n)}
          >
            {playing ? (
              <Pause size={18} strokeWidth={1.75} />
            ) : (
              <Play size={18} strokeWidth={1.75} />
            )}
          </button>
          <ShareButton judul={`${judul}: ${n}`} getTeks={() => buatTeks(n)} className={tombol} />
          <button className={tombol} aria-label={`Tafsir ayat ${n}`} onClick={() => onTafsir(n)}>
            <BookText size={18} strokeWidth={1.75} />
          </button>
          <button
            className={`${tombol} ${bookmarked ? 'text-brand-700 dark:text-brand-300' : ''}`}
            aria-label={bookmarked ? `Hapus bookmark ayat ${n}` : `Bookmark ayat ${n}`}
            aria-pressed={bookmarked}
            onClick={() => onBookmark(n)}
          >
            <Bookmark size={18} strokeWidth={1.75} fill={bookmarked ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>
      <p dir="rtl" lang="ar" className="font-arab" style={{ fontSize, lineHeight: 2 }}>
        {tajwid
          ? buatPotongan(tajwid).map((p, i) =>
              p.aturan === null ? (
                p.teks
              ) : (
                <span key={i} className={`tj-${p.aturan}`}>
                  {p.teks}
                </span>
              ),
            )
          : ayat.teksArab}
      </p>
      {showLatin && (
        <p className="mt-3 text-sm italic text-brand-700 dark:text-brand-300">{ayat.teksLatin}</p>
      )}
      {showTerjemah && <p className="mt-2 text-[15px] leading-relaxed">{ayat.terjemahan}</p>}
    </article>
  );
}

export default memo(AyahItem);
