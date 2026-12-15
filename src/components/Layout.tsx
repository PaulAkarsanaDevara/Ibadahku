import { useEffect, useLayoutEffect, useRef } from 'react';
import { SystemBars, SystemBarsStyle } from '@capacitor/core';
import { Outlet, useLocation } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks';
import AdzanPlayer from '@/features/prayer/AdzanPlayer';
import WajibIzin from '@/features/izin/WajibIzin';
import NotifScheduler from '@/features/prayer/NotifScheduler';
import SinkronWidget from '@/features/prayer/SinkronWidget';
import IqamahBanner from '@/features/prayer/IqamahBanner';
import AkhirWaktuBanner from '@/features/prayer/AkhirWaktuBanner';
import PindahKotaBanner from '@/features/prayer/PindahKotaBanner';
import PushSync from '@/features/prayer/PushSync';
import PemutarQuran from '@/features/quran/PemutarQuran';
import JembatanApk from '@/native/JembatanApk';
import { diApk } from '@/native/platform';
import { seoHalaman, useSeo } from '@/lib/seo';
import BottomNav from './BottomNav';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import UpdateBanner from './UpdateBanner';
import YangBaru from './YangBaru';

export default function Layout() {
  const tema = useAppSelector((s) => s.setting.tema);
  const skalaTeks = useAppSelector((s) => s.setting.skalaTeks);
  const { pathname } = useLocation();
  useSeo(seoHalaman[pathname.replace(/\/$/, '') || '/'] ?? null);

  const isi = useRef<HTMLElement>(null);
  // Hanya opasitas, agar elemen fixed di dalam halaman tidak ikut bergeser
  useLayoutEffect(() => {
    if (!diApk || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    isi.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' });
  }, [pathname]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const gelap = tema === 'dark' || tema === 'oled' || (tema === 'system' && mq.matches);
      document.documentElement.classList.toggle('dark', gelap);
      // Warna bilah status dan bilah navigasi Android mengikuti tema
      const warna =
        tema === 'sepia' ? '#f1e5c9' : tema === 'oled' ? '#000000' : gelap ? '#121212' : '#f6f3ec';
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', warna);
      if (diApk) {
        const style = gelap ? SystemBarsStyle.Dark : SystemBarsStyle.Light;
        void SystemBars.setStyle({ style });
      }
    };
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
      <JembatanApk />
      <NotifScheduler />
      <SinkronWidget />
      <PushSync />
      <AdzanPlayer />
      <PemutarQuran />
      <Sidebar />
      <div className="min-w-0 flex-1">
        <TopBar />
        <main ref={isi} className="mx-auto w-full max-w-3xl px-4 pb-[calc(5rem+var(--tinggi-pemutar,0px)+env(safe-area-inset-bottom))] pt-4 sm:px-6 md:pb-[calc(2rem+var(--tinggi-pemutar,0px))] md:pt-8">
          <IqamahBanner />
          <AkhirWaktuBanner />
          <PindahKotaBanner />
          <Outlet />
        </main>
        <BottomNav />
        <UpdateBanner />
        <YangBaru />
        <WajibIzin />
      </div>
    </div>
  );
}
