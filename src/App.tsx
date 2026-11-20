import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from '@/components/Layout';
import RequireSeed from '@/components/RequireSeed';
import ErrorBoundary from '@/components/ErrorBoundary';
import HomePage from '@/pages/HomePage';
import OnboardingPage from '@/pages/OnboardingPage';
import PrayerPage from '@/features/prayer/PrayerPage';
import SurahListPage from '@/features/quran/SurahListPage';
import ReaderPage from '@/features/quran/ReaderPage';
import KitabListPage from '@/features/hadith/KitabListPage';
import HadithListPage from '@/features/hadith/HadithListPage';
import HadithDetailPage from '@/features/hadith/HadithDetailPage';
import DoaListPage from '@/features/doa/DoaListPage';
import DoaDetailPage from '@/features/doa/DoaDetailPage';
import DzikirPage from '@/features/dzikir/DzikirPage';
import TasbihPage from '@/features/tasbih/TasbihPage';
import QiblaPage from '@/features/qibla/QiblaPage';
import BookmarkPage from '@/features/bookmark/BookmarkPage';
import SettingPage from '@/features/setting/SettingPage';

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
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
            <Route path="kiblat" element={<QiblaPage />} />
            <Route path="bookmark" element={<BookmarkPage />} />
            <Route path="setting" element={<SettingPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
