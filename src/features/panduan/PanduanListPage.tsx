import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import SubNav from '@/components/SubNav';
import { tabSholat } from '@/components/navItems';
import { CATATAN_MAZHAB, KELOMPOK_PANDUAN } from './panduanData';

export default function PanduanListPage() {
  return (
    <section>
      <SubNav tabs={tabSholat} />
      <h1 className="font-display text-2xl sm:text-3xl">Panduan ibadah</h1>
      <p className="mt-1 text-sm text-stone-500">
        Tata cara bersuci, sholat, haji, dan umrah, lengkap dengan bacaan.
      </p>

      {KELOMPOK_PANDUAN.map((k) => (
        <div key={k.judul} className="mt-6">
          <h2 className="mb-1 text-sm text-stone-500">{k.judul}</h2>
          <ul className="divide-y divide-stone-300/70 border-y border-stone-300/70 dark:divide-neutral-800 dark:border-neutral-800">
            {k.daftar.map((p) => (
              <li key={p.id}>
                <Link
                  to={`/panduan/${p.id}`}
                  className="flex min-h-[56px] items-center gap-3 py-3 active:bg-stone-100 dark:active:bg-neutral-900"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{p.judul}</span>
                    <span className="block text-sm text-stone-500">{p.ringkas}</span>
                  </span>
                  <ChevronRight size={18} className="shrink-0 text-stone-400" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}

      <p className="mt-4 text-xs leading-relaxed text-stone-500">{CATATAN_MAZHAB}</p>
    </section>
  );
}
