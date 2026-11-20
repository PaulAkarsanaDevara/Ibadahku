import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import EmptyState from '@/components/EmptyState';
import Loader from '@/components/Loader';
import { getAllSurah, getLastRead } from '@/db/queries';
import type { LastRead, Surah } from '@/types';

export default function SurahListPage() {
  const [daftar, setDaftar] = useState<Surah[] | null>(null);
  const [lastRead, setLastRead] = useState<LastRead | null>(null);
  const [kata, setKata] = useState('');

  useEffect(() => {
    getAllSurah().then(setDaftar);
    getLastRead().then((l) => setLastRead(l ?? null));
  }, []);

  const tampil = useMemo(() => {
    const q = kata.trim().toLowerCase();
    if (!daftar || !q) return daftar;
    return daftar.filter(
      (s) =>
        s.namaLatin.toLowerCase().includes(q) ||
        s.arti.toLowerCase().includes(q) ||
        String(s.id) === q,
    );
  }, [daftar, kata]);

  const terakhir = lastRead && daftar?.find((s) => s.id === lastRead.surahId);

  return (
    <section>
      <h1 className="font-display text-2xl sm:text-3xl">Al-Qur&apos;an</h1>

      {terakhir && lastRead && (
        <Link
          to={`/quran/${terakhir.id}?ayat=${lastRead.nomorAyat}`}
          className="mt-5 flex min-h-[64px] items-center justify-between rounded-md bg-brand-700 px-4 text-white dark:bg-brand-800"
        >
          <span>
            <span className="block text-xs text-brand-100">Lanjut membaca</span>
            <span className="block font-medium">
              {terakhir.namaLatin}, ayat {lastRead.nomorAyat}
            </span>
          </span>
          <span className="font-arab text-2xl" dir="rtl">
            {terakhir.nama}
          </span>
        </Link>
      )}

      <label className="mt-5 flex min-h-[44px] items-center gap-2 rounded-md border border-stone-300 px-3 dark:border-stone-700">
        <Search size={18} className="text-stone-400" />
        <input
          value={kata}
          onChange={(e) => setKata(e.target.value)}
          placeholder="Cari surah atau arti"
          className="min-w-0 flex-1 bg-transparent text-base outline-none"
        />
      </label>

      {!tampil && <Loader />}
      {tampil?.length === 0 && <EmptyState title="Surah tidak ditemukan" />}

      <ul className="mt-4 divide-y divide-stone-300/70 border-y border-stone-300/70 dark:divide-stone-800 dark:border-stone-800">
        {tampil?.map((s) => (
          <li key={s.id}>
            <Link
              to={`/quran/${s.id}`}
              className="flex min-h-[64px] items-center gap-4 py-3 active:bg-stone-200/50 dark:active:bg-stone-900"
            >
              <span className="w-8 shrink-0 text-center text-sm tabular-nums text-stone-500">
                {s.id}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-medium">{s.namaLatin}</span>
                <span className="block truncate text-sm text-stone-500">
                  {s.arti} · {s.jumlahAyat} ayat · {s.tempatTurun}
                </span>
              </span>
              <span className="font-arab text-2xl text-brand-700 dark:text-brand-300" dir="rtl">
                {s.nama}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
