import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AWAL_HALAMAN, AWAL_JUZ } from './mushaf';

export type TabQuran = 'surah' | 'juz' | 'halaman';

const TAB: { id: TabQuran; label: string }[] = [
  { id: 'surah', label: 'Surah' },
  { id: 'juz', label: 'Juz' },
  { id: 'halaman', label: 'Halaman' },
];

export function PilihTabQuran({
  tab,
  onChange,
}: {
  tab: TabQuran;
  onChange: (t: TabQuran) => void;
}) {
  return (
    <div className="mt-5 inline-flex w-full overflow-hidden rounded-md border border-stone-300 dark:border-neutral-700">
      {TAB.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          aria-pressed={tab === t.id}
          className={`min-h-[44px] flex-1 px-4 text-sm ${
            tab === t.id ? 'bg-brand-600 text-white' : 'text-stone-600 dark:text-neutral-300'
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

const tujuan = (surah: number, ayat: number) => `/quran/${surah}?ayat=${ayat}`;

export function DaftarJuz({ namaSurah }: { namaSurah: Map<number, string> }) {
  return (
    <ul className="mt-4 divide-y divide-stone-300/70 border-y border-stone-300/70 dark:divide-neutral-800 dark:border-neutral-800">
      {AWAL_JUZ.map(([surah, ayat], i) => (
        <li key={i}>
          <Link
            to={tujuan(surah, ayat)}
            className="flex min-h-[56px] items-center gap-4 py-3 active:bg-stone-200/50 dark:active:bg-stone-900"
          >
            <span className="w-8 shrink-0 text-center text-sm tabular-nums text-stone-500">
              {i + 1}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-medium">Juz {i + 1}</span>
              <span className="block truncate text-sm text-stone-500">
                Mulai {namaSurah.get(surah) ?? `surah ${surah}`}, ayat {ayat}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function LompatHalaman({ namaSurah }: { namaSurah: Map<number, string> }) {
  const navigate = useNavigate();
  const [isi, setIsi] = useState('');
  const nomor = Number(isi);
  const sah = Number.isInteger(nomor) && nomor >= 1 && nomor <= AWAL_HALAMAN.length;
  const awal = sah ? AWAL_HALAMAN[nomor - 1] : null;

  function buka(e: FormEvent) {
    e.preventDefault();
    if (awal) navigate(tujuan(awal[0], awal[1]));
  }

  return (
    <form onSubmit={buka} className="mt-4">
      <label htmlFor="halaman-quran" className="block text-sm text-stone-500">
        Nomor halaman (1 sampai {AWAL_HALAMAN.length}, mushaf Madinah)
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id="halaman-quran"
          type="number"
          inputMode="numeric"
          min={1}
          max={AWAL_HALAMAN.length}
          value={isi}
          onChange={(e) => setIsi(e.target.value)}
          placeholder="Contoh: 50"
          className="min-h-[44px] min-w-0 flex-1 rounded-md border border-stone-300 bg-transparent px-3 text-base dark:border-neutral-700"
        />
        <button
          type="submit"
          disabled={!awal}
          className="min-h-[44px] rounded-md bg-brand-600 px-5 text-sm text-white disabled:opacity-40"
        >
          Buka
        </button>
      </div>
      {awal && (
        <p className="mt-2 text-sm text-stone-500">
          Halaman {nomor} dimulai dari {namaSurah.get(awal[0]) ?? `surah ${awal[0]}`}, ayat{' '}
          {awal[1]}.
        </p>
      )}
    </form>
  );
}
