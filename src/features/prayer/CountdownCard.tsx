import { format } from 'date-fns';
import { formatHitungMundur, type WaktuBerikutnya } from '@/utils/time';

interface Props {
  berikutnya: WaktuBerikutnya | null;
  now: Date;
}

export default function CountdownCard({ berikutnya, now }: Props) {
  if (!berikutnya) return null;

  return (
    <div className="rounded-md bg-brand-700 px-5 py-6 text-white sm:px-8 sm:py-8 dark:bg-neutral-900">
      <p className="text-sm text-brand-100">
        Menuju {berikutnya.label}
        {berikutnya.besok && ' (besok)'}
      </p>
      <p className="mt-1 font-display text-5xl tabular-nums sm:text-6xl">
        {formatHitungMundur(berikutnya.at.getTime() - now.getTime())}
      </p>
      <p className="mt-2 text-sm text-brand-100">
        pukul {format(berikutnya.at, 'HH:mm')}
      </p>
    </div>
  );
}
