import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { extraNav, mainNav } from '@/components/navItems';

const items = [...mainNav.slice(1), ...extraNav];

export default function HomePage() {
  return (
    <section>
      <p className="text-sm text-stone-500">{format(new Date(), 'EEEE, d MMMM yyyy', { locale: id })}</p>
      <h1 className="mt-1 font-display text-3xl">Ibadahku</h1>

      <ul className="mt-8 divide-y divide-stone-300/70 border-y border-stone-300/70 dark:divide-stone-800 dark:border-stone-800">
        {items.map(({ to, label, desc, icon: Icon }) => (
          <li key={to}>
            <Link
              to={to}
              className="flex min-h-[64px] items-center gap-4 py-3 active:bg-stone-200/50 dark:active:bg-stone-900"
            >
              <Icon size={22} strokeWidth={1.5} className="shrink-0 text-brand-600 dark:text-brand-300" />
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-medium">{label}</span>
                <span className="block truncate text-sm text-stone-500">{desc}</span>
              </span>
              <ChevronRight size={18} className="shrink-0 text-stone-400" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
