import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { setTema } from '@/features/setting/settingSlice';

function useSistemGelap() {
  const [gelap, setGelap] = useState(
    () => window.matchMedia('(prefers-color-scheme: dark)').matches,
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const ubah = () => setGelap(mq.matches);
    mq.addEventListener('change', ubah);
    return () => mq.removeEventListener('change', ubah);
  }, []);
  return gelap;
}

function GantiTema() {
  const dispatch = useAppDispatch();
  const tema = useAppSelector((s) => s.setting.tema);
  const sistemGelap = useSistemGelap();
  const gelap = tema === 'dark' || tema === 'oled' || (tema === 'system' && sistemGelap);

  return (
    <button
      onClick={() => dispatch(setTema(gelap ? 'light' : 'dark'))}
      aria-label={gelap ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'}
      className="-mr-2 flex h-12 w-12 items-center justify-center text-stone-600 active:opacity-60 dark:text-neutral-400"
    >
      {gelap ? <Sun size={20} strokeWidth={1.75} /> : <Moon size={20} strokeWidth={1.75} />}
    </button>
  );
}

export default function TopBar() {
  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-stone-300/70 bg-paper px-4 pt-[env(safe-area-inset-top)] md:hidden dark:border-neutral-800 dark:bg-night">
      <Link
        to="/"
        className="flex h-12 items-center font-display text-lg text-brand-700 dark:text-brand-300"
      >
        Ibadahku
      </Link>
      <GantiTema />
    </header>
  );
}
