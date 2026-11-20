import { Fragment, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Search } from 'lucide-react';
import EmptyState from '@/components/EmptyState';
import Loader from '@/components/Loader';
import Sorot from '@/components/Sorot';
import type { Doa } from '@/types';
import { muatDoa } from './doaData';

export default function DoaListPage() {
  const [data, setData] = useState<Doa[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [percobaan, setPercobaan] = useState(0);
  const [kata, setKata] = useState('');
  const [grup, setGrup] = useState('');

  useEffect(() => {
    let batal = false;
    muatDoa()
      .then((d) => !batal && setData(d))
      .catch((e: Error) => !batal && setError(e.message));
    return () => {
      batal = true;
    };
  }, [percobaan]);

  const daftarGrup = useMemo(() => [...new Set(data?.map((d) => d.grup))], [data]);

  const tampil = useMemo(() => {
    const q = kata.trim().toLowerCase();
    return (data ?? []).filter(
      (d) =>
        (!grup || d.grup === grup) &&
        (!q ||
          d.nama.toLowerCase().includes(q) ||
          d.indo.toLowerCase().includes(q) ||
          d.latin.toLowerCase().includes(q) ||
          d.tag.some((t) => t.toLowerCase().includes(q))),
    );
  }, [data, kata, grup]);

  const perGrup = useMemo(() => {
    const peta = new Map<string, Doa[]>();
    for (const d of tampil) peta.set(d.grup, [...(peta.get(d.grup) ?? []), d]);
    return [...peta.entries()];
  }, [tampil]);

  return (
    <section>
      <h1 className="font-display text-2xl sm:text-3xl">Doa Harian</h1>
      <p className="mt-1 text-sm text-stone-500">
        {data ? `${data.length} doa dan dzikir dari Hisnul Muslim.` : ' '}
      </p>

      <Link
        to="/dzikir"
        className="mt-5 flex min-h-[56px] items-center justify-between rounded-md border border-stone-300 px-4 active:bg-stone-200/50 dark:border-stone-700 dark:active:bg-stone-900"
      >
        <span>
          <span className="block text-[15px] font-medium">Dzikir pagi dan petang</span>
          <span className="block text-xs text-stone-500">Al-Ma&apos;tsurat Sugro dan Kubro</span>
        </span>
        <ChevronRight size={18} className="text-stone-400" />
      </Link>

      {error && (
        <EmptyState
          title="Doa belum bisa dimuat"
          description={error}
          onRetry={() => {
            setError(null);
            setPercobaan((n) => n + 1);
          }}
        />
      )}
      {!data && !error && <Loader />}

      {data && (
        <>
          <label className="mt-5 flex min-h-[44px] items-center gap-2 rounded-md border border-stone-300 px-3 dark:border-stone-700">
            <Search size={18} className="text-stone-400" />
            <input
              type="search"
              value={kata}
              onChange={(e) => setKata(e.target.value)}
              placeholder="Cari doa, misalnya tidur atau makan"
              className="min-w-0 flex-1 bg-transparent text-base outline-none"
            />
          </label>

          <select
            aria-label="Kategori doa"
            value={grup}
            onChange={(e) => setGrup(e.target.value)}
            className="mt-3 min-h-[44px] w-full rounded-md border border-stone-300 bg-transparent px-3 text-sm dark:border-stone-700"
          >
            <option value="" className="text-ink">
              Semua kategori
            </option>
            {daftarGrup.map((g) => (
              <option key={g} value={g} className="text-ink">
                {g}
              </option>
            ))}
          </select>

          {tampil.length === 0 && <EmptyState title="Doa tidak ditemukan" />}

          {perGrup.map(([nama, doa]) => (
            <Fragment key={nama}>
              <h2 className="mb-1 mt-7 font-display text-lg">{nama}</h2>
              <ul className="divide-y divide-stone-300/70 border-y border-stone-300/70 dark:divide-stone-800 dark:border-stone-800">
                {doa.map((d) => (
                  <li key={d.id}>
                    <Link
                      to={`/doa/${d.id}`}
                      className="block min-h-[56px] py-3 active:bg-stone-200/50 dark:active:bg-stone-900"
                    >
                      <span className="block text-[15px] font-medium">
                        <Sorot teks={d.nama} kata={kata} />
                      </span>
                      <span className="mt-0.5 line-clamp-2 block text-sm text-stone-500">
                        {d.indo}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Fragment>
          ))}
        </>
      )}
    </section>
  );
}
