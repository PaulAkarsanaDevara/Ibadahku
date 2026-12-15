import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { App } from '@capacitor/app';
import { LocalNotifications } from '@capacitor/local-notifications';
import { diApk } from './platform';

/** Menghubungkan tombol kembali Android dan ketukan notifikasi dengan router */
export default function JembatanApk() {
  const navigate = useNavigate();

  useEffect(() => {
    if (!diApk) return;
    const kembali = App.addListener('backButton', ({ canGoBack }) => {
      // Panel yang sedang terbuka ditutup dulu; semuanya sudah mendengarkan tombol Escape
      if (document.querySelector('[data-bisa-ditutup]')) {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      } else if (canGoBack) window.history.back();
      else void App.minimizeApp();
    });
    return () => void kembali.then((h) => h.remove());
  }, []);

  useEffect(() => {
    if (!diApk) return;
    const ketuk = LocalNotifications.addListener('localNotificationActionPerformed', (aksi) => {
      const url = (aksi.notification.extra as { url?: string } | undefined)?.url;
      if (url) navigate(url);
    });
    return () => void ketuk.then((h) => h.remove());
  }, [navigate]);

  return null;
}
