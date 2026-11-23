import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks';
import AdzanPlayer from '@/features/prayer/AdzanPlayer';
import NotifScheduler from '@/features/prayer/NotifScheduler';
import PushSync from '@/features/prayer/PushSync';
import { seoHalaman, useSeo } from '@/lib/seo';
import BottomNav from './BottomNav';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import UpdateBanner from './UpdateBanner';

export default function Layout() {
  const tema = useAppSelector((s) => s.setting.tema);
  const skalaTeks = useAppSelector((s) => s.setting.skalaTeks);
  const { pathname } = useLocation();
  useSeo(seoHalaman[pathname.replace(/\/$/, '') || '/'] ?? null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () =>
      document.documentElement.classList.toggle(
        'dark',
        tema === 'dark' || tema === 'oled' || (tema === 'system' && mq.matches),
      );
    if (tema === 'sepia' || tema === 'oled') document.documentElement.dataset.tema = tema;
    else delete document.documentElement.dataset.tema;
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [tema]);

  useEffect(() => {
    document.documentElement.style.fontSize = skalaTeks === 100 ? '' : `${skalaTeks}%`;
  }, [skalaTeks]);

  return (
    <div className="flex min-h-dvh">
      <NotifScheduler />
      <PushSync />
      <AdzanPlayer />
      <Sidebar />
      <div className="min-w-0 flex-1">
        <TopBar />
        <main className="mx-auto w-full max-w-3xl px-4 pb-[calc(5rem+env(safe-area-inset-bottom))] pt-4 sm:px-6 md:pb-8 md:pt-8">
          <Outlet />
        </main>
        <BottomNav />
        <UpdateBanner />
      </div>
    </div>
  );
}
