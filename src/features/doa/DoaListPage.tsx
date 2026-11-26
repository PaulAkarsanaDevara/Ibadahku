import SubNav from '@/components/SubNav';
import { tabDoa } from '@/components/navItems';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import Pilihan from '@/components/Pilihan';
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
      <SubNav tabs={tabDoa} />
      <h1 className="font-display text-2xl sm:text-3xl">Doa Harian</h1>
      <p className="mt-1 text-sm text-stone-500">
        {data ? `${data.length} doa dan dzikir. Sumbernya tercantum di tiap doa.` : ' '}
      </p>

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
          <label className="mt-5 flex min-h-[44px] items-center gap-2 rounded-md border border-stone-300 px-3 dark:border-neutral-700">
            <Search size={18} className="text-stone-400" />
            <input
              type="search"
              value={kata}
              onChange={(e) => setKata(e.target.value)}
              placeholder="Cari doa, misalnya tidur atau makan"
              className="min-w-0 flex-1 bg-transparent text-base outline-none"
            />
          </label>

          <Pilihan
            className="mt-3"
            label="Kategori doa"
            bisaCari
            value={grup}
            onChange={setGrup}
            opsi={[
              { value: '', label: 'Semua kategori' },
              ...daftarGrup.map((g) => ({ value: g, label: g })),
            ]}
          />

          {tampil.length === 0 && <EmptyState title="Doa tidak ditemukan" />}

          {perGrup.map(([nama, doa]) => (
            <Fragment key={nama}>
              <h2 className="mb-1 mt-7 font-display text-lg">{nama}</h2>
              <ul className="divide-y divide-stone-300/70 border-y border-stone-300/70 dark:divide-neutral-800 dark:border-neutral-800">
                {doa.map((d) => (
                  <li key={d.id}>
                    <Link
                      to={`/doa/${d.id}`}
                      className="block min-h-[56px] py-3 active:bg-stone-200/50 dark:active:bg-stone-900"
                    >
                      <span className="block text-[15px] font-medium">
                        <Sorot teks={d.nama} kata={kata} />
                      </span>
                      {d.arab && (
                        <span
                          dir="rtl"
                          lang="ar"
                          className="mt-1.5 line-clamp-2 block font-arab text-xl text-brand-700 dark:text-brand-300"
                          style={{ lineHeight: 1.9 }}
                        >
                          {d.arab}
                        </span>
                      )}
                      <span className="mt-1 line-clamp-2 block text-sm text-stone-500">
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
