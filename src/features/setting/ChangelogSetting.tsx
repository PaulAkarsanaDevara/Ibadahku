import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import ChangelogSheet, { useVersiTerbaru } from '@/components/ChangelogSheet';

export default function ChangelogSetting() {
  const [buka, setBuka] = useState(false);
  const versi = useVersiTerbaru();

  return (
    <div>
      <h2 className="mb-2 mt-8 text-sm text-stone-500">Tentang</h2>
      <button
        onClick={() => setBuka(true)}
        className="flex min-h-[52px] w-full items-center justify-between border-y border-stone-300/70 text-left active:bg-stone-200/50 dark:border-neutral-800 dark:active:bg-stone-900"
      >
        <span>Riwayat perubahan</span>
        <span className="flex items-center gap-1 text-sm text-stone-500">
          {versi && `v${versi}`}
          <ChevronRight size={18} />
        </span>
      </button>

      {buka && <ChangelogSheet onTutup={() => setBuka(false)} />}
    </div>
  );
}
