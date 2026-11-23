import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import SubNav from '@/components/SubNav';
import { tabDoa } from '@/components/navItems';
import { ASMAUL_HUSNA } from './asmaData';

const normal = (s: string) => s.toLowerCase().replace(/['’`\-\s]/g, '');

export default function AsmaPage() {
  const [params] = useSearchParams();
  const [kata, setKata] = useState('');
  const sorot = Number(params.get('no')) || null;

  const daftar = useMemo(() => {
    const k = normal(kata);
    if (!k) return ASMAUL_HUSNA;
    return ASMAUL_HUSNA.filter(
      (a) =>
        normal(a.latin).includes(k) || normal(a.arti).includes(k) || String(a.no) === kata.trim(),
    );
  }, [kata]);

  useEffect(() => {
    if (!sorot) return;
    document.getElementById(`asma-${sorot}`)?.scrollIntoView({ block: 'center' });
  }, [sorot]);

  return (
    <section>
      <SubNav tabs={tabDoa} />
      <h1 className="font-display text-2xl sm:text-3xl">Asmaul Husna</h1>
      <p className="mt-1 text-sm text-stone-500">
        99 nama Allah yang indah, lengkap dengan artinya.
      </p>

      <label className="relative mt-4 block">
        <Search
          size={18}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
        />
        <input
          type="search"
          value={kata}
          onChange={(e) => setKata(e.target.value)}
          placeholder="Cari nama, arti, atau nomor"
          aria-label="Cari Asmaul Husna"
          className="min-h-[44px] w-full rounded-md border border-stone-300 bg-transparent pl-10 pr-3 text-sm dark:border-neutral-700"
        />
      </label>

      {daftar.length === 0 ? (
        <p className="mt-6 text-center text-sm text-stone-500">Tidak ada nama yang cocok.</p>
      ) : (
        <ul className="mt-4 divide-y divide-stone-300/70 border-y border-stone-300/70 dark:divide-neutral-800 dark:border-neutral-800">
          {daftar.map((a) => (
            <li
              key={a.no}
              id={`asma-${a.no}`}
              className={`flex items-center gap-4 py-3 ${
                sorot === a.no ? 'bg-brand-100 dark:bg-neutral-900' : ''
              }`}
            >
              <span className="w-7 shrink-0 text-center text-sm tabular-nums text-stone-400">
                {a.no}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{a.latin}</span>
                <span className="block text-sm text-stone-500">{a.arti}</span>
              </span>
              <span
                dir="rtl"
                lang="ar"
                className="shrink-0 font-arab text-2xl text-brand-700 dark:text-brand-300"
              >
                {a.arab}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
