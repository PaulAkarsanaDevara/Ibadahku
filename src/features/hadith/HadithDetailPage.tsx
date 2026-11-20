import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Bookmark, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import EmptyState from '@/components/EmptyState';
import Loader from '@/components/Loader';
import ShareButton from '@/components/ShareButton';
import { getHadis, hadisPertamaSetelah, hadisSebelum } from '@/db/queries';
import { toggleBookmark } from '@/features/bookmark/bookmarkSlice';
import { useSeo } from '@/lib/seo';
import type { Hadis } from '@/types';
import { cariKitab, type InfoKitab } from './kitab';

export default function HadithDetailPage() {
  const { kitabId, nomor } = useParams();
  const kitab = cariKitab(kitabId);
  const n = Number(nomor);

  if (!kitab || !Number.isInteger(n) || n < 1) return <EmptyState title="Hadis tidak ditemukan" />;
  return <Detail key={`${kitab.id}:${n}`} kitab={kitab} nomor={n} />;
}

interface Data {
  hadis: Hadis | undefined;
  sebelum: Hadis | undefined;
  berikut: Hadis | undefined;
}

function Detail({ kitab, nomor }: { kitab: InfoKitab; nomor: number }) {
  const dispatch = useAppDispatch();
  const fontSize = useAppSelector((s) => s.setting.fontSizeArab);
  const refId = `${kitab.id}:${nomor}`;
  const tersimpan = useAppSelector((s) =>
    s.bookmark.items.some((b) => b.tipe === 'hadis' && b.refId === refId),
  );
  const [data, setData] = useState<Data | null>(null);
  useSeo({
    title: `Hadis ${kitab.nama} No. ${nomor}`,
    description: `Hadis ${kitab.nama} nomor ${nomor} dengan teks Arab dan terjemah Indonesia.`,
  });

  useEffect(() => {
    let batal = false;
    Promise.all([
      getHadis(kitab.id, nomor),
      hadisSebelum(kitab.id, nomor),
      hadisPertamaSetelah(kitab.id, nomor + 1),
    ]).then(([hadis, sebelum, berikut]) => !batal && setData({ hadis, sebelum, berikut }));
    return () => {
      batal = true;
    };
  }, [kitab.id, nomor]);

  if (!data) return <Loader />;

  if (!data.hadis) {
    return (
      <div>
        <EmptyState
          title={`Hadis nomor ${nomor} tidak ditemukan`}
          description="Kitab mungkin belum diunduh, atau nomor tersebut tidak ada."
        />
        <div className="text-center">
          <Link to={`/hadis/${kitab.id}`} className="text-sm text-brand-700 dark:text-brand-300">
            Kembali ke {kitab.nama}
          </Link>
        </div>
      </div>
    );
  }

  const { hadis, sebelum, berikut } = data;

  return (
    <section>
      <Link
        to={`/hadis/${kitab.id}`}
        className="-ml-2 inline-flex min-h-[44px] items-center gap-1 px-2 text-sm text-stone-500"
      >
        <ChevronLeft size={16} /> {kitab.nama}
      </Link>

      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl">Hadis No. {hadis.nomor}</h1>
        <div className="-mr-2 flex">
          <ShareButton
            judul={`${kitab.nama} No. ${hadis.nomor}`}
            getTeks={() =>
              [hadis.arab, hadis.indo, `${kitab.nama} No. ${hadis.nomor}`].join('\n\n')
            }
            size={20}
            className="flex h-11 w-11 items-center justify-center text-stone-500"
          />
          <button
            aria-label={tersimpan ? 'Hapus bookmark' : 'Bookmark hadis ini'}
            aria-pressed={tersimpan}
            onClick={() =>
              dispatch(
                toggleBookmark({
                  tipe: 'hadis',
                  refId,
                  label: `${kitab.nama} No. ${hadis.nomor}`,
                }),
              )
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
        {hadis.arab}
      </p>

      <p className="mt-5 whitespace-pre-line border-t border-stone-300/70 pt-5 text-[15px] leading-relaxed dark:border-neutral-800">
        {hadis.indo}
      </p>

      <nav className="mt-8 flex justify-between">
        {sebelum ? (
          <Link
            to={`/hadis/${kitab.id}/${sebelum.nomor}`}
            className="flex min-h-[44px] items-center gap-1 text-sm text-brand-700 dark:text-brand-300"
          >
            <ChevronLeft size={16} /> No. {sebelum.nomor}
          </Link>
        ) : (
          <span />
        )}
        {berikut && (
          <Link
            to={`/hadis/${kitab.id}/${berikut.nomor}`}
            className="flex min-h-[44px] items-center gap-1 text-sm text-brand-700 dark:text-brand-300"
          >
            No. {berikut.nomor} <ChevronRight size={16} />
          </Link>
        )}
      </nav>
    </section>
  );
}
