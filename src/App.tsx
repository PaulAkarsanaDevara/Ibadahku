import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { halaman } from '@/app/halaman';
import Layout from '@/components/Layout';
import RequireSeed from '@/components/RequireSeed';
import ErrorBoundary from '@/components/ErrorBoundary';
import { TAMPILKAN_MASJID } from '@/config';
import HanyaRamadhan from '@/features/ramadhan/HanyaRamadhan';
import HomePage from '@/pages/HomePage';
import LanjutBacaPage from '@/pages/LanjutBacaPage';

const OnboardingPage = halaman(() => import('@/pages/OnboardingPage'));
const PrayerPage = halaman(() => import('@/features/prayer/PrayerPage'));
const SurahListPage = halaman(() => import('@/features/quran/SurahListPage'));
const ReaderPage = halaman(() => import('@/features/quran/ReaderPage'));
const KitabListPage = halaman(() => import('@/features/hadith/KitabListPage'));
const HadithListPage = halaman(() => import('@/features/hadith/HadithListPage'));
const HadithDetailPage = halaman(() => import('@/features/hadith/HadithDetailPage'));
const DoaListPage = halaman(() => import('@/features/doa/DoaListPage'));
const DoaDetailPage = halaman(() => import('@/features/doa/DoaDetailPage'));
const DzikirPage = halaman(() => import('@/features/dzikir/DzikirPage'));
const TasbihPage = halaman(() => import('@/features/tasbih/TasbihPage'));
const KalenderPage = halaman(() => import('@/features/calendar/KalenderPage'));
const MasjidPage = halaman(() => import('@/features/masjid/MasjidPage'));
const AsmaPage = halaman(() => import('@/features/asma/AsmaPage'));
const PanduanListPage = halaman(() => import('@/features/panduan/PanduanListPage'));
const PanduanDetailPage = halaman(() => import('@/features/panduan/PanduanDetailPage'));
const RamadhanPage = halaman(() => import('@/features/ramadhan/RamadhanPage'));
const PelacakPage = halaman(() => import('@/features/pelacak/PelacakPage'));
const IqraListPage = halaman(() => import('@/features/iqra/IqraListPage'));
const IqraDetailPage = halaman(() => import('@/features/iqra/IqraDetailPage'));
const QiblaPage = halaman(() => import('@/features/qibla/QiblaPage'));
const BookmarkPage = halaman(() => import('@/features/bookmark/BookmarkPage'));
const UnduhPage = halaman(() => import('@/features/unduh/UnduhPage'));
const SettingPage = halaman(() => import('@/features/setting/SettingPage'));

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="lanjut" element={<LanjutBacaPage />} />
            <Route path="onboarding" element={<OnboardingPage />} />
            <Route path="sholat" element={<PrayerPage />} />
            <Route element={<RequireSeed />}>
              <Route path="quran" element={<SurahListPage />} />
              <Route path="quran/:surahId" element={<ReaderPage />} />
            </Route>
            <Route path="hadis" element={<KitabListPage />} />
            <Route path="hadis/:kitabId" element={<HadithListPage />} />
            <Route path="hadis/:kitabId/:nomor" element={<HadithDetailPage />} />
            <Route path="doa" element={<DoaListPage />} />
            <Route path="doa/:id" element={<DoaDetailPage />} />
            <Route path="dzikir" element={<DzikirPage />} />
            <Route path="tasbih" element={<TasbihPage />} />
            <Route path="asmaul-husna" element={<AsmaPage />} />
            <Route path="kiblat" element={<QiblaPage />} />
            <Route path="kalender" element={<KalenderPage />} />
            <Route
              path="masjid"
              element={TAMPILKAN_MASJID ? <MasjidPage /> : <Navigate to="/sholat" replace />}
            />
            <Route path="panduan" element={<PanduanListPage />} />
            <Route path="panduan/:id" element={<PanduanDetailPage />} />
            <Route
              path="ramadhan"
              element={
                <HanyaRamadhan>
                  <RamadhanPage />
                </HanyaRamadhan>
              }
            />
            <Route path="pelacak" element={<PelacakPage />} />
            <Route path="iqra" element={<IqraListPage />} />
            <Route path="iqra/:id" element={<IqraDetailPage />} />
            <Route path="bookmark" element={<BookmarkPage />} />
            <Route path="setting" element={<SettingPage />} />
            <Route path="unduh" element={<UnduhPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
