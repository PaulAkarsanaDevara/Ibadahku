import { NavLink } from 'react-router-dom';
import type { TabItem } from './navItems';

export default function SubNav({ tabs }: { tabs: TabItem[] }) {
  return (
    <nav
      aria-label="Submenu"
      className="-mx-4 mb-5 flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden border-b border-stone-300/70 px-4 sm:mx-0 sm:px-0 dark:border-neutral-800"
    >
      {tabs
        .filter((t) => t.tampil?.() ?? true)
        .map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end
            className={({ isActive }) =>
              `-mb-px flex min-h-[44px] items-center whitespace-nowrap border-b-2 px-4 text-sm ${
                isActive
                  ? 'border-brand-600 font-medium text-brand-700 dark:border-brand-300 dark:text-brand-300'
                  : 'border-transparent text-stone-500'
              }`
            }
          >
            {t.label}
          </NavLink>
        ))}
    </nav>
  );
}
