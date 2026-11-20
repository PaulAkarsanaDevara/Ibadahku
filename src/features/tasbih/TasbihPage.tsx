import SubNav from '@/components/SubNav';
import { tabDoa } from '@/components/navItems';
import { useEffect, useState } from 'react';
import { RotateCcw, Undo2, Vibrate, VibrateOff } from 'lucide-react';
import { useAppSelector } from '@/app/hooks';
import { OPSI_TARGET, PRESET } from './presets';
import { useTasbih } from './useTasbih';

const KELILING = 2 * Math.PI * 46;

function useLayarMenyala() {
  useEffect(() => {
    let kunci: WakeLockSentinel | null = null;
    let batal = false;

    const minta = async () => {
      try {
        const k = await navigator.wakeLock?.request('screen');
        if (batal) await k?.release();
        else kunci = k ?? null;
      } catch {
        /* wake lock tidak tersedia */
      }
    };
    const onVisible = () => document.visibilityState === 'visible' && minta();

    minta();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      batal = true;
      document.removeEventListener('visibilitychange', onVisible);
      kunci?.release();
    };
  }, []);
}

export default function TasbihPage() {
  const t = useTasbih();
  const fontSize = useAppSelector((s) => s.setting.fontSizeArab);
  const [konfirmasi, setKonfirmasi] = useState(false);
  useLayarMenyala();

  useEffect(() => {
    if (!konfirmasi) return;
    const timer = setTimeout(() => setKonfirmasi(false), 3000);
    return () => clearTimeout(timer);
  }, [konfirmasi]);

  const adaTarget = t.target > 0;
  const progres = adaTarget ? Math.min(t.hitung / t.target, 1) : 0;
  const tercapai = adaTarget && t.hitung >= t.target;
  const putaran = adaTarget ? Math.floor(t.hitung / t.target) : 0;

  return (
    <section>
      <SubNav tabs={tabDoa} />
      <h1 className="font-display text-2xl sm:text-3xl">Tasbih</h1>

      <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
        {PRESET.map((p) => (
          <button
            key={p.id}
            onClick={() => t.pilihPreset(p.id)}
            aria-pressed={p.id === t.preset.id}
            className={`min-h-[40px] shrink-0 rounded-full border px-4 text-sm ${
              p.id === t.preset.id
                ? 'border-brand-600 bg-brand-600 text-white'
                : 'border-stone-300 text-stone-600 dark:border-neutral-700 dark:text-neutral-300'
            }`}
          >
            {p.nama.length > 18 ? `${p.nama.slice(0, 16)}…` : p.nama}
          </button>
        ))}
      </div>

      <div className="mt-4 text-center">
        {t.preset.arab && (
          <p dir="rtl" lang="ar" className="font-arab" style={{ fontSize, lineHeight: 1.8 }}>
            {t.preset.arab}
          </p>
        )}
        <p className="text-sm text-stone-500">{t.preset.nama}</p>
      </div>

      <div className="mt-5 flex justify-center">
        <button
          onClick={t.tambah}
          aria-label={`Tambah hitungan, saat ini ${t.hitung}`}
          className="relative aspect-square w-full max-w-[300px] select-none rounded-full active:scale-[0.98]"
        >
          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90">
            <circle
              cx="50"
              cy="50"
              r="46"
              fill="none"
              strokeWidth="3"
              className="stroke-stone-300/70 dark:stroke-neutral-800"
            />
            <circle
              cx="50"
              cy="50"
              r="46"
              fill="none"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={KELILING}
              strokeDashoffset={KELILING * (1 - progres)}
              className="stroke-brand-600 transition-[stroke-dashoffset] duration-150 dark:stroke-brand-300"
            />
          </svg>
          <span className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-7xl tabular-nums">{t.hitung}</span>
            <span className="mt-1 text-sm text-stone-500">
              {adaTarget ? `dari ${t.target}` : 'tanpa target'}
            </span>
          </span>
        </button>
      </div>

      <p
        aria-live="polite"
        className="mt-3 min-h-[20px] text-center text-sm text-brand-700 dark:text-brand-300"
      >
        {tercapai && (putaran > 1 ? `Target tercapai ${putaran} kali` : 'Target tercapai')}
      </p>

      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {OPSI_TARGET.map((o) => (
          <button
            key={o}
            onClick={() => t.setTarget(o)}
            aria-pressed={t.target === o}
            className={`min-h-[40px] min-w-[52px] rounded-md border px-3 text-sm ${
              t.target === o
                ? 'border-brand-600 bg-brand-600 text-white'
                : 'border-stone-300 text-stone-600 dark:border-neutral-700 dark:text-neutral-300'
            }`}
          >
            {o === 0 ? '∞' : o}
          </button>
        ))}
      </div>

      <div className="mt-5 flex justify-center gap-2">
        <button
          onClick={t.kurang}
          disabled={t.hitung === 0}
          className="flex min-h-[44px] items-center gap-2 rounded-md border border-stone-300 px-4 text-sm disabled:opacity-40 dark:border-neutral-700"
        >
          <Undo2 size={16} strokeWidth={1.75} /> Kurangi
        </button>
        <button
          onClick={() => {
            if (konfirmasi) {
              t.reset();
              setKonfirmasi(false);
            } else setKonfirmasi(true);
          }}
          disabled={t.hitung === 0 && !konfirmasi}
          className={`flex min-h-[44px] items-center gap-2 rounded-md border px-4 text-sm disabled:opacity-40 ${
            konfirmasi
              ? 'border-red-700 bg-red-700 text-white'
              : 'border-stone-300 dark:border-neutral-700'
          }`}
        >
          <RotateCcw size={16} strokeWidth={1.75} />
          {konfirmasi ? 'Ketuk lagi untuk reset' : 'Reset'}
        </button>
        <button
          onClick={t.toggleGetar}
          aria-pressed={t.getar}
          aria-label={t.getar ? 'Matikan getar' : 'Aktifkan getar'}
          className="flex h-11 w-11 items-center justify-center rounded-md border border-stone-300 dark:border-neutral-700"
        >
          {t.getar ? (
            <Vibrate size={18} strokeWidth={1.75} />
          ) : (
            <VibrateOff size={18} strokeWidth={1.75} className="text-stone-400" />
          )}
        </button>
      </div>
    </section>
  );
}
