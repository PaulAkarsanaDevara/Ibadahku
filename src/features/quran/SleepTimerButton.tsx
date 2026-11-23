import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Moon } from 'lucide-react';
import Sheet from '@/components/Sheet';
import { formatSisa, OPSI_TIMER_MENIT, type SleepTimer } from './useSleepTimer';

export default function SleepTimerButton({ timer }: { timer: SleepTimer }) {
  const [buka, setBuka] = useState(false);

  return (
    <>
      <button
        aria-label={
          timer.aktif ? `Timer tidur, sisa ${formatSisa(timer.sisaDetik)}` : 'Timer tidur'
        }
        onClick={() => setBuka(true)}
        className={`flex h-12 items-center justify-center gap-1 px-2 ${
          timer.aktif ? 'text-brand-700 dark:text-brand-300' : 'text-stone-500'
        }`}
      >
        <Moon size={18} strokeWidth={1.75} />
        {timer.aktif && <span className="text-xs tabular-nums">{formatSisa(timer.sisaDetik)}</span>}
      </button>

      {buka &&
        createPortal(
          <Sheet judul="Timer tidur" onTutup={() => setBuka(false)}>
            <p className="mb-3 text-sm text-stone-500">
              Audio berhenti otomatis setelah waktu yang dipilih.
            </p>
            <ul className="divide-y divide-stone-300/70 border-y border-stone-300/70 dark:divide-neutral-800 dark:border-neutral-800">
              {OPSI_TIMER_MENIT.map((m) => (
                <li key={m}>
                  <button
                    onClick={() => {
                      timer.atur(m);
                      setBuka(false);
                    }}
                    className="flex min-h-[52px] w-full items-center text-left active:bg-stone-200/50 dark:active:bg-stone-900"
                  >
                    {m} menit
                  </button>
                </li>
              ))}
              {timer.aktif && (
                <li>
                  <button
                    onClick={() => {
                      timer.batal();
                      setBuka(false);
                    }}
                    className="flex min-h-[52px] w-full items-center text-left text-red-700 dark:text-red-400"
                  >
                    Matikan timer ({formatSisa(timer.sisaDetik)} lagi)
                  </button>
                </li>
              )}
            </ul>
          </Sheet>,
          document.body,
        )}
    </>
  );
}
