import { useCallback, useEffect, useState } from 'react';
import { Check, ChevronLeft, SkipForward, X } from 'lucide-react';
import { useAppSelector } from '@/app/hooks';
import type { ItemDzikir } from '@/types';

interface Props {
  judul: string;
  item: ItemDzikir[];
  /** Dipanggil sekali tiap bacaan selesai, dengan indeks bacaan */
  onSelesaiItem: (indeks: number) => void;
  onTutup: () => void;
}

const JEDA_LANJUT_MS = 450;

function getar(ms: number) {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* tidak didukung */
  }
}

export default function DzikirTerpandu({ judul, item, onSelesaiItem, onTutup }: Props) {
  const { fontSizeArab, showLatin, showTerjemah } = useAppSelector((s) => s.setting);
  const [i, setI] = useState(0);
  const [hitung, setHitung] = useState(0);

  const akhir = i >= item.length;
  const aktif = akhir ? null : item[i];
  const selesaiItem = aktif !== null && hitung >= aktif.ulang;

  // Layar tetap menyala selama sesi, karena pengguna terus mengetuk
  useEffect(() => {
    let kunci: WakeLockSentinel | null = null;
    let batal = false;
    navigator.wakeLock
      ?.request('screen')
      .then((k) => {
        if (batal) void k.release();
        else kunci = k;
      })
      .catch(() => undefined);
    return () => {
      batal = true;
      void kunci?.release();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onTutup();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onTutup]);

  const pindah = useCallback((n: number) => {
    setI(n);
    setHitung(0);
  }, []);

  // Lanjut otomatis sebentar setelah hitungan penuh
  useEffect(() => {
    if (!selesaiItem) return;
    onSelesaiItem(i);
    const t = setTimeout(() => pindah(i + 1), JEDA_LANJUT_MS);
    return () => clearTimeout(t);
    // onSelesaiItem sengaja tidak jadi dependensi: hanya dipanggil saat bacaan baru selesai
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selesaiItem, i, pindah]);

  function ketuk() {
    if (!aktif || selesaiItem) return;
    setHitung((h) => h + 1);
    getar(aktif.ulang === 1 ? 30 : 15);
  }

  return (
    <div
      role="dialog"
      data-bisa-ditutup
      aria-label={`Dzikir terpandu: ${judul}`}
      className="fixed inset-0 z-[45] flex flex-col bg-paper pt-[env(safe-area-inset-top)] dark:bg-night"
    >
      <header className="flex items-center justify-between gap-2 border-b border-stone-300/70 px-3 dark:border-neutral-800">
        <button
          onClick={onTutup}
          aria-label="Tutup dzikir terpandu"
          className="flex h-12 w-12 items-center justify-center text-stone-500"
        >
          <X size={22} />
        </button>
        <p className="min-w-0 flex-1 truncate text-center text-sm font-medium">{judul}</p>
        <span className="w-12 text-center text-sm tabular-nums text-stone-500">
          {Math.min(i + 1, item.length)}/{item.length}
        </span>
      </header>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={item.length}
        aria-valuenow={Math.min(i, item.length)}
        className="h-1 bg-stone-300/70 dark:bg-neutral-900"
      >
        <div
          className="h-full bg-brand-600 transition-[width]"
          style={{ width: `${(Math.min(i, item.length) / item.length) * 100}%` }}
        />
      </div>

      {akhir ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-600 text-white">
            <Check size={32} strokeWidth={2.5} />
          </span>
          <h2 className="font-display text-2xl">Selesai</h2>
          <p className="text-sm text-stone-500">
            Semua bacaan dalam {judul.toLowerCase()} sudah dibaca. Semoga diterima.
          </p>
          <div className="mt-2 flex gap-3">
            <button
              onClick={() => pindah(0)}
              className="min-h-[48px] rounded-md border border-stone-300 px-5 text-sm dark:border-neutral-700"
            >
              Ulangi dari awal
            </button>
            <button
              onClick={onTutup}
              className="min-h-[48px] rounded-md bg-brand-600 px-5 text-sm text-white"
            >
              Tutup
            </button>
          </div>
        </div>
      ) : (
        aktif && (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-5">
              <h2 className="text-[15px] font-medium">{aktif.judul}</h2>
              <p className="text-xs text-stone-500">
                Dibaca {aktif.ulang}×{aktif.sumber && ` · ${aktif.sumber}`}
              </p>
              {aktif.catatan && (
                <p className="mt-1 text-xs leading-relaxed text-stone-500">{aktif.catatan}</p>
              )}

              <div className="mt-4">
                {aktif.ayat ? (
                  aktif.ayat.map((a) => (
                    <div key={a.judul} className="mb-5 last:mb-0">
                      <p className="text-xs text-stone-500">{a.judul}</p>
                      <p
                        dir="rtl"
                        lang="ar"
                        className="font-arab"
                        style={{ fontSize: fontSizeArab, lineHeight: 2 }}
                      >
                        {a.arab}
                      </p>
                      {showLatin && (
                        <p className="mt-2 text-sm italic text-brand-700 dark:text-brand-300">
                          {a.latin}
                        </p>
                      )}
                      {showTerjemah && <p className="mt-2 text-[15px] leading-relaxed">{a.arti}</p>}
                    </div>
                  ))
                ) : (
                  <>
                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-arab"
                      style={{ fontSize: fontSizeArab, lineHeight: 2 }}
                    >
                      {aktif.arab}
                    </p>
                    {showLatin && (
                      <p className="mt-3 text-sm italic text-brand-700 dark:text-brand-300">
                        {aktif.latin}
                      </p>
                    )}
                    {showTerjemah && (
                      <p className="mt-3 text-[15px] leading-relaxed">{aktif.arti}</p>
                    )}
                  </>
                )}
              </div>
            </div>

            <footer className="border-t border-stone-300/70 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 dark:border-neutral-800">
              <button
                onClick={ketuk}
                disabled={selesaiItem}
                className={`flex min-h-[72px] w-full flex-col items-center justify-center rounded-lg text-white active:opacity-90 ${
                  selesaiItem ? 'bg-brand-800' : 'bg-brand-600'
                }`}
              >
                {aktif.ulang === 1 ? (
                  <span className="text-base">{selesaiItem ? 'Lanjut...' : 'Sudah dibaca'}</span>
                ) : (
                  <>
                    <span className="text-3xl tabular-nums">
                      {hitung}
                      <span className="text-xl opacity-70"> / {aktif.ulang}</span>
                    </span>
                    <span className="text-xs opacity-80">Ketuk setiap selesai satu kali</span>
                  </>
                )}
              </button>
              <div className="mt-2 flex items-center justify-between">
                <button
                  onClick={() => pindah(Math.max(0, i - 1))}
                  disabled={i === 0}
                  className="flex min-h-[44px] items-center gap-1 px-2 text-sm text-stone-500 disabled:opacity-30"
                >
                  <ChevronLeft size={16} /> Sebelumnya
                </button>
                <button
                  onClick={() => pindah(i + 1)}
                  className="flex min-h-[44px] items-center gap-1 px-2 text-sm text-stone-500"
                >
                  Lewati <SkipForward size={16} />
                </button>
              </div>
            </footer>
          </>
        )
      )}
    </div>
  );
}
