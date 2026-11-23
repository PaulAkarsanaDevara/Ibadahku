import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { asmaHariIni } from '@/features/asma/asmaData';

export default function AsmaHarian() {
  const asma = useMemo(() => asmaHariIni(), []);

  return (
    <Link
      to={`/asmaul-husna?no=${asma.no}`}
      className="mt-3 flex items-center justify-between gap-4 rounded-md border border-stone-300 px-4 py-3 active:bg-stone-200/50 dark:border-neutral-700 dark:active:bg-stone-900"
    >
      <span className="min-w-0">
        <span className="block text-xs text-stone-500">Asmaul Husna hari ini · No. {asma.no}</span>
        <span className="mt-0.5 block font-medium">{asma.latin}</span>
        <span className="block text-sm text-stone-500">{asma.arti}</span>
      </span>
      <span
        dir="rtl"
        lang="ar"
        className="shrink-0 font-arab text-3xl text-brand-700 dark:text-brand-300"
      >
        {asma.arab}
      </span>
    </Link>
  );
}
