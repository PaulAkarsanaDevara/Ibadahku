import { NavLink } from 'react-router-dom';
import { mainNav } from './navItems';

export default function BottomNav() {
  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-stone-300/70 bg-paper pb-[env(safe-area-inset-bottom)] md:hidden dark:border-stone-800 dark:bg-night"
    >
      <ul className="flex">
        {mainNav.map(({ to, label, icon: Icon, end }) => (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex min-h-[56px] flex-col items-center justify-center gap-1 text-[11px] ${
                  isActive
                    ? 'font-semibold text-brand-600 dark:text-brand-300'
                    : 'text-stone-500'
                }`
              }
            >
              <Icon size={20} strokeWidth={1.75} aria-hidden />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
