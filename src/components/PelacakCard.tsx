import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ListChecks } from 'lucide-react';
import { bacaPelacak, FARDHU, totalQadha } from '@/features/pelacak/pelacak';
import { kunciHari } from '@/utils/time';

export default function PelacakCard() {
  const [data] = useState(bacaPelacak);
  const dicatat = Object.keys(data.harian[kunciHari(new Date())] ?? {}).length;
  const hutang = totalQadha(data);

  return (
    <Link
      to="/pelacak"
      className="mt-3 flex min-h-[64px] items-center gap-3 rounded-md border border-stone-300 px-4 py-2 active:bg-stone-200/50 dark:border-neutral-700 dark:active:bg-stone-900"
    >
      <ListChecks
        size={22}
        strokeWidth={1.5}
        className="shrink-0 text-brand-600 dark:text-brand-300"
      />
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-medium">Catatan sholat hari ini</span>
        <span className="block text-sm text-stone-500">
          {dicatat} dari {FARDHU.length} dicatat{hutang > 0 && ` · ${hutang} qadha`}
        </span>
      </span>
      <ChevronRight size={18} className="shrink-0 text-stone-400" />
    </Link>
  );
}
