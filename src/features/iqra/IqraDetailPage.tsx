import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, ChevronLeft, ChevronRight, Eye, EyeOff } from 'lucide-react';
import { useAppSelector } from '@/app/hooks';
import EmptyState from '@/components/EmptyState';
import { useSeo } from '@/lib/seo';
import { cariPelajaran, PELAJARAN } from './iqraData';
import { bacaSelesai, simpanSelesai } from './progres';

export default function IqraDetailPage() {
  const { id } = useParams();
  const p = cariPelajaran(id);
  const fontSize = useAppSelector((s) => s.setting.fontSizeArab);
  const [selesai, setSelesai] = useState(bacaSelesai);
  const [latihan, setLatihan] = useState(false);
  const [terbuka, setTerbuka] = useState<Set<number>>(new Set());
  useSeo(p ? { title: `Belajar ${p.judul}`, description: p.ringkas } : null);

  if (!p) {
    return (
      <div>
        <EmptyState title="Pelajaran tidak ditemukan" />
        <div className="text-center">
          <Link to="/iqra" className="text-sm text-brand-700 dark:text-brand-300">
            Kembali ke daftar pelajaran
          </Link>
        </div>
      </div>
    );
  }

  const idx = PELAJARAN.findIndex((x) => x.id === p.id);
  const sebelum = PELAJARAN[idx - 1];
  const berikut = PELAJARAN[idx + 1];
  const ok = selesai.includes(p.id);

  const tandai = () => {
    const baru = ok ? selesai.filter((x) => x !== p.id) : [...selesai, p.id];
    setSelesai(baru);
    simpanSelesai(baru);
  };
  const buka = (i: number) => setTerbuka((s) => new Set(s).add(i));
  const ukuran = fontSize + 8;

  return (
    <section>
      <Link
        to="/iqra"
        className="-ml-2 inline-flex min-h-[44px] items-center gap-1 px-2 text-sm text-stone-500"
      >
        <ChevronLeft size={16} /> Daftar pelajaran
      </Link>
      <p className="text-sm text-stone-500">
        Pelajaran {idx + 1} dari {PELAJARAN.length}
      </p>
      <h1 className="font-display text-2xl">{p.judul}</h1>
      {p.pengantar.map((t) => (
        <p key={t} className="mt-3 text-[15px] leading-relaxed">
          {t}
        </p>
      ))}

      {p.sel && (
        <>
          <button
            onClick={() => {
              setLatihan((v) => !v);
              setTerbuka(new Set());
            }}
            aria-pressed={latihan}
            className={`mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-md border px-4 text-sm ${
              latihan
                ? 'border-brand-600 bg-brand-600 text-white'
                : 'border-stone-300 text-stone-600 dark:border-neutral-700 dark:text-neutral-300'
            }`}
          >
            {latihan ? <EyeOff size={16} /> : <Eye size={16} />}
            {latihan ? 'Mode latihan: ketuk untuk melihat bacaan' : 'Latihan: sembunyikan latin'}
          </button>

          <ul dir="rtl" className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {p.sel.map((s, i) => {
              const tampil = !latihan || terbuka.has(i);
              return (
                <li key={i}>
                  <button
                    onClick={() => buka(i)}
                    className="flex min-h-[88px] w-full flex-col items-center justify-center rounded-md border border-stone-300/70 px-1 py-2 active:bg-stone-200/50 dark:border-neutral-800 dark:active:bg-stone-900"
                  >
                    <span
                      lang="ar"
                      className="font-arab text-brand-700 dark:text-brand-300"
                      style={{ fontSize: ukuran, lineHeight: 1.6 }}
                    >
                      {s.arab}
                    </span>
                    <span dir="ltr" className="mt-1 min-h-[1.25rem] text-sm text-stone-500">
                      {tampil ? s.latin || ' ' : '?'}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {p.sambung && (
        <div className="mt-5 overflow-x-auto rounded-md border border-stone-300/70 dark:border-neutral-800">
          <table className="w-full min-w-[340px] text-center">
            <thead className="bg-stone-200/50 text-xs text-stone-500 dark:bg-neutral-900">
              <tr>
                <th className="px-2 py-2 text-left font-medium">Huruf</th>
                <th className="px-2 py-2 font-medium">Akhir</th>
                <th className="px-2 py-2 font-medium">Tengah</th>
                <th className="px-2 py-2 font-medium">Awal</th>
                <th className="px-2 py-2 font-medium">Sendiri</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-300/60 dark:divide-neutral-800">
              {p.sambung.map((s) => (
                <tr key={s.huruf}>
                  <td className="px-2 py-1 text-left text-sm text-stone-500">{s.nama}</td>
                  {[s.akhir, s.tengah, s.awal, s.sendiri].map((b, i) => (
                    <td
                      key={i}
                      lang="ar"
                      dir="rtl"
                      className="px-2 font-arab text-brand-700 dark:text-brand-300"
                      style={{ fontSize: ukuran, lineHeight: 1.6 }}
                    >
                      {b ?? <span className="text-sm text-stone-400">-</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {p.tips && (
        <ul className="mt-5 list-disc space-y-2 pl-5 text-sm leading-relaxed text-stone-600 dark:text-neutral-400">
          {p.tips.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      )}

      <button
        onClick={tandai}
        aria-pressed={ok}
        className={`mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md px-4 text-sm sm:w-auto ${
          ok
            ? 'border border-brand-600 text-brand-700 dark:border-brand-300 dark:text-brand-300'
            : 'bg-brand-600 text-white'
        }`}
      >
        <Check size={16} strokeWidth={2.5} />
        {ok ? 'Sudah selesai (ketuk untuk membatalkan)' : 'Tandai selesai'}
      </button>

      <nav className="mt-8 flex justify-between">
        {sebelum ? (
          <Link
            to={`/iqra/${sebelum.id}`}
            className="flex min-h-[44px] items-center gap-1 text-sm text-brand-700 dark:text-brand-300"
          >
            <ChevronLeft size={16} /> {sebelum.judul}
          </Link>
        ) : (
          <span />
        )}
        {berikut && (
          <Link
            to={`/iqra/${berikut.id}`}
            className="flex min-h-[44px] items-center gap-1 text-sm text-brand-700 dark:text-brand-300"
          >
            {berikut.judul} <ChevronRight size={16} />
          </Link>
        )}
      </nav>
    </section>
  );
}
