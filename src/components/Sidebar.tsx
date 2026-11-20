import { NavLink } from 'react-router-dom';
import { extraNav, mainNav } from './navItems';

export default function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-dvh w-56 shrink-0 flex-col border-r border-stone-300/70 p-5 md:flex lg:w-60 dark:border-stone-800">
      <div className="mb-8 px-2 font-display text-xl text-brand-700 dark:text-brand-300">
        Ibadahku
      </div>
      <nav aria-label="Navigasi utama" className="flex flex-col gap-0.5">
        {[...mainNav, ...extraNav].map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 border-l-2 px-3 py-2 text-sm ${
                isActive
                  ? 'border-brand-600 font-medium text-brand-700 dark:border-brand-300 dark:text-brand-300'
                  : 'border-transparent text-stone-600 hover:text-ink dark:text-stone-400 dark:hover:text-stone-100'
              }`
            }
          >
            <Icon size={18} strokeWidth={1.75} aria-hidden />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
