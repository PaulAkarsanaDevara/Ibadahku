import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronLeft, Pause, Play } from 'lucide-react';
import { useAppSelector } from '@/app/hooks';
import EmptyState from '@/components/EmptyState';
import ShareButton from '@/components/ShareButton';
import { tekanAyat, useAudio } from '@/features/quran/audioStore';
import { useSeo } from '@/lib/seo';
import { cariPanduan, CATATAN_MAZHAB, type AudioSurah, type Panduan } from './panduanData';

type ModeBaca = 'normal' | 'tanpaLatin' | 'hafalan';

const MODE: { id: ModeBaca; label: string }[] = [
  { id: 'normal', label: 'Normal' },
  { id: 'tanpaLatin', label: 'Tanpa latin' },
  { id: 'hafalan', label: 'Hafalan' },
];

function teksBagikan(p: Panduan) {
  return [
    p.judul,
    ...p.bagian.flatMap((b) => [
      ...(b.judul ? [b.judul] : []),
      ...b.langkah.map((l, i) =>
        [`${i + 1}. ${l.teks}`, l.arab, l.latin, l.arti].filter(Boolean).join('\n'),
      ),
    ]),
  ].join('\n\n');
}

function TombolAudio({ audio }: { audio: AudioSurah }) {
  const qariId = useAppSelector((s) => s.setting.qariId);
  const aktif = useAudio((s) => s.mode === 'ayat' && s.surahId === audio.surahId);
  const playing = useAudio((s) => s.playing);
  const jalan = aktif && playing;

  return (
    <button
      onClick={() => tekanAyat({ ...audio, qariId }, 0)}
      aria-label={jalan ? `Jeda ${audio.namaSurah}` : `Putar ${audio.namaSurah}`}
      className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-brand-600 px-5 text-sm text-brand-700 dark:border-brand-300 dark:text-brand-300"
    >
      {jalan ? <Pause size={16} strokeWidth={1.75} /> : <Play size={16} strokeWidth={1.75} />}
      {jalan ? 'Jeda' : `Putar ${audio.namaSurah}`}
    </button>
  );
}

export default function PanduanDetailPage() {
  const { id } = useParams();
  const p = cariPanduan(id);
  const fontSize = useAppSelector((s) => s.setting.fontSizeArab);
  const [mode, setMode] = useState<ModeBaca>('normal');
  const [terbuka, setTerbuka] = useState<Set<string>>(new Set());
  useSeo(p ? { title: p.judul, description: `${p.judul}: ${p.ringkas}`.slice(0, 160) } : null);

  if (!p) {
    return (
      <div>
        <EmptyState title="Panduan tidak ditemukan" />
        <div className="text-center">
          <Link to="/panduan" className="text-sm text-brand-700 dark:text-brand-300">
            Kembali ke daftar panduan
          </Link>
        </div>
      </div>
    );
  }

  const adaBacaan = p.bagian.some((b) => b.langkah.some((l) => l.arab));
  const ubahMode = (m: ModeBaca) => {
    setMode(m);
    setTerbuka(new Set());
  };

  return (
    <section>
      <Link
        to="/panduan"
        className="-ml-2 inline-flex min-h-[44px] items-center gap-1 px-2 text-sm text-stone-500"
      >
        <ChevronLeft size={16} /> Panduan ibadah
      </Link>

      <div className="mt-1 flex items-start justify-between gap-3">
        <h1 className="font-display text-2xl">{p.judul}</h1>
        <ShareButton
          judul={p.judul}
          getTeks={() => teksBagikan(p)}
          size={20}
          className="-mr-2 -mt-1 flex h-11 w-11 shrink-0 items-center justify-center text-stone-500"
        />
      </div>
      {p.pengantar && <p className="mt-3 text-[15px] leading-relaxed">{p.pengantar}</p>}

      {adaBacaan && (
        <div className="mt-5">
          <div
            role="group"
            aria-label="Mode membaca"
            className="inline-flex w-full overflow-hidden rounded-md border border-stone-300 sm:w-auto dark:border-neutral-700"
          >
            {MODE.map((m) => (
              <button
                key={m.id}
                onClick={() => ubahMode(m.id)}
                aria-pressed={mode === m.id}
                className={`min-h-[44px] flex-1 px-4 text-sm sm:flex-none ${
                  mode === m.id ? 'bg-brand-600 text-white' : 'text-stone-600 dark:text-neutral-300'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          {mode === 'hafalan' && (
            <p className="mt-2 text-xs text-stone-500">
              Bacaan disembunyikan. Ucapkan dari ingatan, lalu ketuk kotaknya untuk memeriksa.
            </p>
          )}
        </div>
      )}

      {p.bagian.map((b, bi) => (
        <div key={bi} className="mt-7">
          {b.judul && <h2 className="mb-1 font-display text-lg">{b.judul}</h2>}
          <ol className="divide-y divide-stone-300/70 border-y border-stone-300/70 dark:divide-neutral-800 dark:border-neutral-800">
            {b.langkah.map((l, i) => {
              const kunci = `${bi}-${i}`;
              const sembunyi = mode === 'hafalan' && !!l.arab && !terbuka.has(kunci);
              return (
                <li key={i} className="flex gap-3 py-4">
                  <span className="mt-0.5 w-6 shrink-0 text-center text-sm tabular-nums text-stone-400">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] leading-relaxed">{l.teks}</p>

                    {sembunyi ? (
                      <button
                        onClick={() => setTerbuka((s) => new Set(s).add(kunci))}
                        className="mt-3 flex min-h-[88px] w-full items-center justify-center rounded-md border border-dashed border-stone-400 px-4 text-sm text-stone-500 active:bg-stone-200/50 dark:border-neutral-600 dark:active:bg-stone-900"
                      >
                        Ketuk untuk memeriksa bacaan
                      </button>
                    ) : (
                      <>
                        {l.arab && (
                          <p
                            dir="rtl"
                            lang="ar"
                            className="mt-3 font-arab text-brand-700 dark:text-brand-300"
                            style={{ fontSize, lineHeight: 2 }}
                          >
                            {l.arab}
                          </p>
                        )}
                        {l.latin && mode === 'normal' && (
                          <p className="mt-2 text-sm italic text-brand-700 dark:text-brand-300">
                            {l.latin}
                          </p>
                        )}
                        {l.arti && <p className="mt-1 text-sm text-stone-500">{l.arti}</p>}
                      </>
                    )}

                    {l.audio && <TombolAudio audio={l.audio} />}
                    {l.tautan && (
                      <Link
                        to={l.tautan}
                        className="mt-3 flex min-h-[44px] items-center text-sm text-brand-700 dark:text-brand-300"
                      >
                        Buka teksnya di Al-Qur&apos;an
                      </Link>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      ))}

      {p.catatan && (
        <div className="mt-7">
          <h2 className="mb-2 font-display text-lg">Catatan</h2>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-stone-600 dark:text-neutral-400">
            {p.catatan.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      )}

      {adaBacaan && (
        <p className="mt-6 text-xs leading-relaxed text-stone-500">
          {p.bagian.some((b) => b.langkah.some((l) => l.audio))
            ? 'Audio tersedia untuk Al-Fatihah dari murottal di aplikasi. Bacaan lain belum punya audio; pelajari pelafalannya dari guru atau imam.'
            : 'Bacaan di panduan ini belum punya audio; pelajari pelafalannya dari guru atau pembimbing ibadah.'}
        </p>
      )}
      <p className="mt-6 text-xs leading-relaxed text-stone-500">{CATATAN_MAZHAB}</p>
    </section>
  );
}
