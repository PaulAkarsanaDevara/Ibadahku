import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface Props {
  judul: string;
  onTutup: () => void;
  children: ReactNode;
}

export default function Sheet({ judul, onTutup, children }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onTutup();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onTutup]);

  return (
    <div
      className="fixed inset-0 z-40 flex items-end bg-black/40 sm:items-center sm:justify-center"
      onClick={onTutup}
    >
      <div
        role="dialog"
        data-bisa-ditutup
        aria-label={judul}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[85dvh] w-full flex-col rounded-t-xl bg-paper pb-[env(safe-area-inset-bottom)] sm:max-w-xl sm:rounded-xl dark:bg-night"
      >
        <div className="flex items-center justify-between border-b border-stone-300/70 px-4 dark:border-neutral-800">
          <h2 className="py-3 font-display text-lg">{judul}</h2>
          <button
            onClick={onTutup}
            aria-label="Tutup"
            className="-mr-2 flex h-11 w-11 items-center justify-center text-stone-500"
          >
            <X size={20} />
          </button>
        </div>
        <div className="overflow-y-auto p-4">{children}</div>
      </div>
    </div>
  );
}
