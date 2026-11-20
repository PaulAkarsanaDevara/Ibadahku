import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { listKitabTersimpan } from '@/db/queries';
import type { KitabHadis } from '@/types';
import { KITAB } from './kitab';

export default function KitabListPage() {
  const [tersimpan, setTersimpan] = useState<Map<string, KitabHadis> | null>(null);

  useEffect(() => {
    listKitabTersimpan().then((l) => setTersimpan(new Map(l.map((k) => [k.id, k]))));
  }, []);

  return (
    <section>
      <h1 className="font-display text-2xl sm:text-3xl">Hadis</h1>
      <p className="mt-1 text-sm text-stone-500">
        Kitab diunduh satu per satu ke perangkat, lalu bisa dibaca tanpa internet.
      </p>

      <ul className="mt-6 divide-y divide-stone-300/70 border-y border-stone-300/70 dark:divide-neutral-800 dark:border-neutral-800">
        {KITAB.map((k) => {
          const info = tersimpan?.get(k.id);
          return (
            <li key={k.id}>
              <Link
                to={`/hadis/${k.id}`}
                className="flex min-h-[64px] items-center gap-4 py-3 active:bg-stone-200/50 dark:active:bg-stone-900"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-medium">{k.nama}</span>
                  <span className="block truncate text-sm text-stone-500">
                    {!tersimpan
                      ? ' '
                      : info
                        ? `${info.jumlah.toLocaleString('id-ID')} hadis · tersedia offline`
                        : `Belum diunduh · ${k.ukuran}`}
                  </span>
                </span>
                <ChevronRight size={18} className="shrink-0 text-stone-400" />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
