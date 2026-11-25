import { useCallback, useState } from 'react';
import { ChevronsDown, Minus, Pause, Play, Plus, X } from 'lucide-react';
import { useLayarMenyala } from '@/services/useLayarMenyala';
import { KECEPATAN_GULIR, useGulirOtomatis } from './useGulirOtomatis';

const KUNCI = 'kecepatanGulir';
const TINGKAT_AWAL = 2;

const bacaTingkat = () => {
  const n = Number(localStorage.getItem(KUNCI) ?? TINGKAT_AWAL);
  return KECEPATAN_GULIR[n] ? n : TINGKAT_AWAL;
};

const POSISI =
  'fixed bottom-[calc(4.75rem+var(--tinggi-pemutar,0px)+env(safe-area-inset-bottom))] z-20 border border-stone-300 bg-paper shadow-md md:bottom-[calc(1.5rem+var(--tinggi-pemutar,0px))] dark:border-neutral-700 dark:bg-night';

const tombol = 'flex h-12 w-11 items-center justify-center disabled:opacity-30';

interface Props {
  /** Lembar tafsir terbuka */
  tertutup: boolean;
  /** Murottal surah ini sedang diputar dan menggulir sendiri mengikuti ayat */
  murottal: boolean;
}

export default function GulirOtomatis({ tertutup, murottal }: Props) {
  const [aktif, setAktif] = useState(false);
  const [dijeda, setDijeda] = useState(false);
  const [tingkat, setTingkat] = useState(bacaTingkat);
  const jalan = aktif && !dijeda && !tertutup && !murottal;

  const mentok = useCallback(() => setAktif(false), []);
  useGulirOtomatis(jalan, tingkat, mentok);
  useLayarMenyala(jalan);

  const ubahTingkat = (n: number) => {
    setTingkat(n);
    localStorage.setItem(KUNCI, String(n));
  };

  if (!aktif) {
    return (
      <button
        onClick={() => {
          setDijeda(false);
          setAktif(true);
        }}
        className={`${POSISI} right-4 flex min-h-[48px] items-center gap-2 rounded-md px-4 text-sm text-brand-700 dark:text-brand-300`}
      >
        <ChevronsDown size={18} strokeWidth={1.75} /> Gulir
      </button>
    );
  }

  return (
    <div role="group" aria-label="Gulir otomatis" className={`${POSISI} right-4 rounded-md px-1`}>
      <div className="flex items-center">
        <button
          aria-label={dijeda ? 'Lanjutkan gulir' : 'Jeda gulir'}
          onClick={() => setDijeda(!dijeda)}
          className={`${tombol} text-brand-700 dark:text-brand-300`}
        >
          {dijeda ? <Play size={22} strokeWidth={1.75} /> : <Pause size={22} strokeWidth={1.75} />}
        </button>
        <button
          aria-label="Perlambat gulir"
          disabled={tingkat === 0}
          onClick={() => ubahTingkat(tingkat - 1)}
          className={tombol}
        >
          <Minus size={18} />
        </button>
        <span aria-live="polite" className="w-14 text-center text-xs tabular-nums text-stone-500">
          <span className="block text-sm text-current">{tingkat + 1}</span>
          kecepatan
        </span>
        <button
          aria-label="Percepat gulir"
          disabled={tingkat === KECEPATAN_GULIR.length - 1}
          onClick={() => ubahTingkat(tingkat + 1)}
          className={tombol}
        >
          <Plus size={18} />
        </button>
        <button
          aria-label="Hentikan gulir otomatis"
          onClick={() => setAktif(false)}
          className={`${tombol} text-stone-500`}
        >
          <X size={18} />
        </button>
      </div>
      {murottal && (
        <p role="status" className="max-w-[14rem] pb-1 text-center text-xs text-stone-500">
          Dijeda selama murottal diputar
        </p>
      )}
    </div>
  );
}
