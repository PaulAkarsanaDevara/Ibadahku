import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ListMusic, Search } from 'lucide-react';
import EmptyState from '@/components/EmptyState';
import Loader from '@/components/Loader';
import Sorot from '@/components/Sorot';
import { cariAyat, getAllSurah, getLastRead, type HasilCariAyat } from '@/db/queries';
import type { LastRead, Surah } from '@/types';
import PlaylistSheet from './PlaylistSheet';
import { DaftarJuz, LompatHalaman, PilihTabQuran, type TabQuran } from './MushafNav';

const BATAS_HASIL = 50;

export default function SurahListPage() {
  const [daftar, setDaftar] = useState<Surah[] | null>(null);
  const [lastRead, setLastRead] = useState<LastRead | null>(null);
  const [kata, setKata] = useState('');
  const [tab, setTab] = useState<TabQuran>('surah');
  const [playlist, setPlaylist] = useState(false);
  const [debounced, setDebounced] = useState('');
  const [ayat, setAyat] = useState<{
    q: string;
    hasil: HasilCariAyat[];
    terpotong: boolean;
  } | null>(null);

  useEffect(() => {
    getAllSurah().then(setDaftar);
    getLastRead().then((l) => setLastRead(l ?? null));
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(kata.trim()), 300);
    return () => clearTimeout(t);
  }, [kata]);

  useEffect(() => {
    if (debounced.length < 3) return;
    let batal = false;
    cariAyat(debounced, BATAS_HASIL).then((r) => !batal && setAyat({ q: debounced, ...r }));
    return () => {
      batal = true;
    };
  }, [debounced]);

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

  const namaSurah = useMemo(() => new Map(daftar?.map((s) => [s.id, s.namaLatin])), [daftar]);
  const terakhir = lastRead && daftar?.find((s) => s.id === lastRead.surahId);
  const mencariAyat = kata.trim().length >= 3;
  const hasilAyat = mencariAyat && ayat?.q === debounced ? ayat : null;
  const menunggu = mencariAyat && !hasilAyat;

  return (
    <section>
      <h1 className="font-display text-2xl sm:text-3xl">Al-Qur&apos;an</h1>

      {terakhir && lastRead && !kata && (
        <Link
          to={`/quran/${terakhir.id}?ayat=${lastRead.nomorAyat}`}
          className="mt-5 flex min-h-[64px] items-center justify-between rounded-md bg-brand-700 px-4 text-white dark:bg-neutral-900"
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

      <label className="mt-5 flex min-h-[44px] items-center gap-2 rounded-md border border-stone-300 px-3 dark:border-neutral-700">
        <Search size={18} className="text-stone-400" />
        <input
          type="search"
          value={kata}
          onChange={(e) => setKata(e.target.value)}
          placeholder="Cari surah, arti, atau isi ayat"
          className="min-w-0 flex-1 bg-transparent text-base outline-none"
        />
      </label>

      {!kata && (
        <Link
          to="/iqra"
          className="mt-4 flex min-h-[52px] items-center justify-between rounded-md border border-stone-300 px-4 text-sm dark:border-neutral-700"
        >
          <span>
            <span className="block font-medium">Belajar membaca Al-Qur&apos;an</span>
            <span className="block text-stone-500">Huruf hijaiyah, harakat, dan tajwid dasar</span>
          </span>
          <ChevronRight size={18} className="text-stone-400" />
        </Link>
      )}
      {!kata && daftar && (
        <button
          onClick={() => setPlaylist(true)}
          className="mt-3 flex min-h-[52px] w-full items-center justify-between rounded-md border border-stone-300 px-4 text-left text-sm dark:border-neutral-700"
        >
          <span>
            <span className="block font-medium">Playlist murottal</span>
            <span className="block text-stone-500">Putar beberapa surah berurutan</span>
          </span>
          <ListMusic size={18} className="text-stone-400" />
        </button>
      )}
      {playlist && daftar && <PlaylistSheet surah={daftar} onTutup={() => setPlaylist(false)} />}
      {!kata && <PilihTabQuran tab={tab} onChange={setTab} />}
      {!kata && tab === 'juz' && <DaftarJuz namaSurah={namaSurah} />}
      {!kata && tab === 'halaman' && <LompatHalaman namaSurah={namaSurah} />}

      {!tampil && <Loader />}

      {tampil && tampil.length > 0 && (kata || tab === 'surah') && (
        <ul className="mt-4 divide-y divide-stone-300/70 border-y border-stone-300/70 dark:divide-neutral-800 dark:border-neutral-800">
          {tampil.map((s) => (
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
      )}

      {mencariAyat && (
        <div className="mt-8">
          <h2 className="font-display text-lg">Ayat yang memuat &ldquo;{kata.trim()}&rdquo;</h2>
          {menunggu && <Loader />}
          {hasilAyat && hasilAyat.hasil.length === 0 && (
            <p className="mt-2 text-sm text-stone-500">Tidak ada ayat yang cocok.</p>
          )}
          {hasilAyat && hasilAyat.hasil.length > 0 && (
            <>
              <p className="mt-1 text-sm text-stone-500">
                {hasilAyat.terpotong
                  ? `Menampilkan ${BATAS_HASIL} hasil pertama, persempit kata kunci untuk hasil lebih tepat.`
                  : `${hasilAyat.hasil.length} ayat ditemukan.`}
              </p>
              <ul className="mt-3 divide-y divide-stone-300/70 border-y border-stone-300/70 dark:divide-neutral-800 dark:border-neutral-800">
                {hasilAyat.hasil.map((h) => (
                  <li key={`${h.surahId}:${h.nomorAyat}`}>
                    <Link
                      to={`/quran/${h.surahId}?ayat=${h.nomorAyat}`}
                      className="block py-3 active:bg-stone-200/50 dark:active:bg-stone-900"
                    >
                      <span className="block text-sm font-medium text-brand-700 dark:text-brand-300">
                        {namaSurah.get(h.surahId)}: {h.nomorAyat}
                      </span>
                      <span className="mt-0.5 block text-[15px] leading-relaxed">
                        <Sorot teks={h.terjemahan} kata={debounced} />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}

      {tampil?.length === 0 && !mencariAyat && <EmptyState title="Surah tidak ditemukan" />}
    </section>
  );
}
