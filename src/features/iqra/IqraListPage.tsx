import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { PELAJARAN } from './iqraData';
import { bacaSelesai } from './progres';

export default function IqraListPage() {
  const [selesai] = useState(bacaSelesai);

  return (
    <section>
      <Link
        to="/quran"
        className="-ml-2 inline-flex min-h-[44px] items-center gap-1 px-2 text-sm text-stone-500"
      >
        <ChevronLeft size={16} /> Al-Qur&apos;an
      </Link>
      <h1 className="font-display text-2xl sm:text-3xl">Belajar membaca Al-Qur&apos;an</h1>
      <p className="mt-1 text-sm text-stone-500">
        Dari mengenal huruf sampai tasydid, selangkah demi selangkah. {selesai.length} dari{' '}
        {PELAJARAN.length} pelajaran selesai.
      </p>

      <ol className="mt-4 divide-y divide-stone-300/70 border-y border-stone-300/70 dark:divide-neutral-800 dark:border-neutral-800">
        {PELAJARAN.map((p, i) => {
          const ok = selesai.includes(p.id);
          return (
            <li key={p.id}>
              <Link
                to={`/iqra/${p.id}`}
                className="flex min-h-[60px] items-center gap-4 py-3 active:bg-stone-200/50 dark:active:bg-stone-900"
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm tabular-nums ${
                    ok
                      ? 'border-brand-600 bg-brand-600 text-white'
                      : 'border-stone-300 text-stone-500 dark:border-neutral-700'
                  }`}
                >
                  {ok ? <Check size={16} strokeWidth={3} /> : i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-medium">{p.judul}</span>
                  <span className="block text-sm text-stone-500">{p.ringkas}</span>
                </span>
                <ChevronRight size={18} className="shrink-0 text-stone-400" />
              </Link>
            </li>
          );
        })}
      </ol>

      <p className="mt-4 text-xs leading-relaxed text-stone-500">
        Aplikasi ini membantu mengenal huruf dan tanda baca. Untuk bacaan yang benar, terutama
        makhraj dan tajwid, belajarlah langsung kepada guru.
      </p>
    </section>
  );
}
