import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Bookmark, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import EmptyState from '@/components/EmptyState';
import Loader from '@/components/Loader';
import ShareButton from '@/components/ShareButton';
import { toggleBookmark } from '@/features/bookmark/bookmarkSlice';
import { useSeo } from '@/lib/seo';
import type { Doa } from '@/types';
import { muatDoa } from './doaData';

export default function DoaDetailPage() {
  const id = Number(useParams().id);
  const dispatch = useAppDispatch();
  const fontSize = useAppSelector((s) => s.setting.fontSizeArab);
  const tersimpan = useAppSelector((s) =>
    s.bookmark.items.some((b) => b.tipe === 'doa' && b.refId === String(id)),
  );
  const [data, setData] = useState<Doa[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let batal = false;
    muatDoa()
      .then((d) => !batal && setData(d))
      .catch((e: Error) => !batal && setError(e.message));
    return () => {
      batal = true;
    };
  }, []);

  const doaAktif = data?.find((d) => d.id === id);
  useSeo(
    doaAktif
      ? {
          title: doaAktif.nama,
          description:
            `${doaAktif.nama}: teks Arab, latin, dan artinya. ${doaAktif.indo ?? ''}`.slice(0, 160),
        }
      : null,
  );

  if (error) return <EmptyState title="Doa belum bisa dimuat" description={error} />;
  if (!data) return <Loader />;

  const idx = data.findIndex((d) => d.id === id);
  if (idx === -1) {
    return (
      <div>
        <EmptyState title="Doa tidak ditemukan" />
        <div className="text-center">
          <Link to="/doa" className="text-sm text-brand-700 dark:text-brand-300">
            Kembali ke daftar doa
          </Link>
        </div>
      </div>
    );
  }

  const doa = data[idx];
  const sebelum = data[idx - 1];
  const berikut = data[idx + 1];

  return (
    <section>
      <Link
        to="/doa"
        className="-ml-2 inline-flex min-h-[44px] items-center gap-1 px-2 text-sm text-stone-500"
      >
        <ChevronLeft size={16} /> Daftar doa
      </Link>

      <p className="text-sm text-stone-500">{doa.grup}</p>
      <div className="mt-1 flex items-start justify-between gap-3">
        <h1 className="font-display text-2xl">{doa.nama}</h1>
        <div className="-mr-2 -mt-1 flex shrink-0">
          <ShareButton
            judul={doa.nama}
            getTeks={() => [doa.nama, doa.arab, doa.latin, doa.indo].filter(Boolean).join('\n\n')}
            size={20}
            className="flex h-11 w-11 items-center justify-center text-stone-500"
          />
          <button
            aria-label={tersimpan ? 'Hapus bookmark' : 'Bookmark doa ini'}
            aria-pressed={tersimpan}
            onClick={() =>
              dispatch(toggleBookmark({ tipe: 'doa', refId: String(doa.id), label: doa.nama }))
            }
            className={`flex h-11 w-11 items-center justify-center ${
              tersimpan ? 'text-brand-700 dark:text-brand-300' : 'text-stone-500'
            }`}
          >
            <Bookmark size={20} strokeWidth={1.75} fill={tersimpan ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>

      <p dir="rtl" lang="ar" className="mt-5 font-arab" style={{ fontSize, lineHeight: 2 }}>
        {doa.arab}
      </p>

      {doa.latin && (
        <p className="mt-4 text-sm italic text-brand-700 dark:text-brand-300">{doa.latin}</p>
      )}
      {doa.indo && <p className="mt-3 text-[15px] leading-relaxed">{doa.indo}</p>}

      {doa.tentang && (
        <details className="mt-6 border-t border-stone-300/70 pt-4 dark:border-neutral-800">
          <summary className="min-h-[44px] cursor-pointer text-sm text-stone-500">
            Keterangan dan sumber
          </summary>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-stone-600 dark:text-neutral-400">
            {doa.tentang}
          </p>
        </details>
      )}

      <nav className="mt-8 flex justify-between">
        {sebelum ? (
          <Link
            to={`/doa/${sebelum.id}`}
            className="flex min-h-[44px] items-center gap-1 text-sm text-brand-700 dark:text-brand-300"
          >
            <ChevronLeft size={16} /> Sebelumnya
          </Link>
        ) : (
          <span />
        )}
        {berikut && (
          <Link
            to={`/doa/${berikut.id}`}
            className="flex min-h-[44px] items-center gap-1 text-sm text-brand-700 dark:text-brand-300"
          >
            Berikutnya <ChevronRight size={16} />
          </Link>
        )}
      </nav>
    </section>
  );
}
