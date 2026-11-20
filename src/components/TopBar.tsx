import { Link } from 'react-router-dom';
import { extraNav } from './navItems';

export default function TopBar() {
  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-stone-300/70 bg-paper px-4 pt-[env(safe-area-inset-top)] md:hidden dark:border-stone-800 dark:bg-night">
      <Link to="/" className="flex h-12 items-center font-display text-lg text-brand-700 dark:text-brand-300">
        Ibadahku
      </Link>
      <div className="-mr-2 flex">
        {extraNav.filter((i) => !i.sembunyiDiTopBar).map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            aria-label={label}
            className="flex h-12 w-12 items-center justify-center text-stone-600 active:opacity-60 dark:text-stone-400"
          >
            <Icon size={20} strokeWidth={1.75} />
          </Link>
        ))}
      </div>
    </header>
  );
}
