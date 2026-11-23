import { Link, useParams } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { useAppSelector } from '@/app/hooks';
import EmptyState from '@/components/EmptyState';
import ShareButton from '@/components/ShareButton';
import { useSeo } from '@/lib/seo';
import { cariPanduan, CATATAN_MAZHAB, type Panduan } from './panduanData';

function teksBagikan(p: Panduan) {
  return [
    p.judul,
    ...p.bagian.flatMap((b) => [
      ...(b.judul ? [b.judul] : []),
      ...b.langkah.map((l, i) =>
        [`${i + 1}. ${l.teks}`, l.arab, l.latin, l.arti].filter(Boolean).join('\n'),
      ),
    ]),
  ].join('\n\n');
}

export default function PanduanDetailPage() {
  const { id } = useParams();
  const p = cariPanduan(id);
  const fontSize = useAppSelector((s) => s.setting.fontSizeArab);
  useSeo(p ? { title: p.judul, description: `${p.judul}: ${p.ringkas}`.slice(0, 160) } : null);

  if (!p) {
    return (
      <div>
        <EmptyState title="Panduan tidak ditemukan" />
        <div className="text-center">
          <Link to="/panduan" className="text-sm text-brand-700 dark:text-brand-300">
            Kembali ke daftar panduan
          </Link>
        </div>
      </div>
    );
  }

  return (
    <section>
      <Link
        to="/panduan"
        className="-ml-2 inline-flex min-h-[44px] items-center gap-1 px-2 text-sm text-stone-500"
      >
        <ChevronLeft size={16} /> Panduan ibadah
      </Link>

      <div className="mt-1 flex items-start justify-between gap-3">
        <h1 className="font-display text-2xl">{p.judul}</h1>
        <ShareButton
          judul={p.judul}
          getTeks={() => teksBagikan(p)}
          size={20}
          className="-mr-2 -mt-1 flex h-11 w-11 shrink-0 items-center justify-center text-stone-500"
        />
      </div>
      {p.pengantar && <p className="mt-3 text-[15px] leading-relaxed">{p.pengantar}</p>}

      {p.bagian.map((b, bi) => (
        <div key={bi} className="mt-7">
          {b.judul && <h2 className="mb-1 font-display text-lg">{b.judul}</h2>}
          <ol className="divide-y divide-stone-300/70 border-y border-stone-300/70 dark:divide-neutral-800 dark:border-neutral-800">
            {b.langkah.map((l, i) => (
              <li key={i} className="flex gap-3 py-4">
                <span className="mt-0.5 w-6 shrink-0 text-center text-sm tabular-nums text-stone-400">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] leading-relaxed">{l.teks}</p>
                  {l.arab && (
                    <p
                      dir="rtl"
                      lang="ar"
                      className="mt-3 font-arab text-brand-700 dark:text-brand-300"
                      style={{ fontSize, lineHeight: 2 }}
                    >
                      {l.arab}
                    </p>
                  )}
                  {l.latin && (
                    <p className="mt-2 text-sm italic text-brand-700 dark:text-brand-300">
                      {l.latin}
                    </p>
                  )}
                  {l.arti && <p className="mt-1 text-sm text-stone-500">{l.arti}</p>}
                </div>
              </li>
            ))}
          </ol>
        </div>
      ))}

      {p.catatan && (
        <div className="mt-7">
          <h2 className="mb-2 font-display text-lg">Catatan</h2>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-stone-600 dark:text-neutral-400">
            {p.catatan.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-6 text-xs leading-relaxed text-stone-500">{CATATAN_MAZHAB}</p>
    </section>
  );
}
