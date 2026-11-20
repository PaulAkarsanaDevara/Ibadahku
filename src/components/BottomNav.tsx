import { Link, useLocation } from 'react-router-dom';
import { mainNav, menuAktif } from './navItems';

export default function BottomNav() {
  const { pathname } = useLocation();

  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-stone-300/70 bg-paper pb-[env(safe-area-inset-bottom)] md:hidden dark:border-neutral-800 dark:bg-night"
    >
      <ul className="flex">
        {mainNav.map((item) => {
          const aktif = menuAktif(item, pathname);
          const Icon = item.icon;
          return (
            <li key={item.to} className="flex-1">
              <Link
                to={item.to}
                aria-current={aktif ? 'page' : undefined}
                className={`flex min-h-[56px] flex-col items-center justify-center gap-1 text-[11px] ${
                  aktif ? 'font-semibold text-brand-600 dark:text-brand-300' : 'text-stone-500'
                }`}
              >
                <Icon size={20} strokeWidth={1.75} aria-hidden />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
