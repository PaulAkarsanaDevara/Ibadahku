import { Link, useLocation } from 'react-router-dom';
import { extraNav, mainNav, menuAktif, type NavItem } from './navItems';

function Item({ item, pathname }: { item: NavItem; pathname: string }) {
  const aktif = menuAktif(item, pathname);
  const Icon = item.icon;

  return (
    <Link
      to={item.to}
      aria-current={aktif ? 'page' : undefined}
      className={`flex items-center gap-3 border-l-2 px-3 py-2 text-sm ${
        aktif
          ? 'border-brand-600 font-medium text-brand-700 dark:border-brand-300 dark:text-brand-300'
          : 'border-transparent text-stone-600 hover:text-ink dark:text-neutral-400 dark:hover:text-stone-100'
      }`}
    >
      <Icon size={18} strokeWidth={1.75} aria-hidden />
      {item.label}
    </Link>
  );
}

export default function Sidebar() {
  const { pathname } = useLocation();

  return (
    <aside className="sticky top-0 hidden h-dvh w-56 shrink-0 flex-col border-r border-stone-300/70 p-5 md:flex lg:w-60 dark:border-neutral-800">
      <div className="mb-8 px-2 font-display text-xl text-brand-700 dark:text-brand-300">
        Ibadahku
      </div>
      <nav aria-label="Navigasi utama" className="flex flex-col gap-0.5">
        {mainNav.map((item) => (
          <Item key={item.to} item={item} pathname={pathname} />
        ))}
      </nav>
      <nav
        aria-label="Navigasi tambahan"
        className="mt-auto flex flex-col gap-0.5 border-t border-stone-300/70 pt-3 dark:border-neutral-800"
      >
        {extraNav.map((item) => (
          <Item key={item.to} item={item} pathname={pathname} />
        ))}
      </nav>
    </aside>
  );
}
