import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import ChangelogSheet from './ChangelogSheet';

const CEK_ULANG_MS = 30 * 60 * 1000;
const JEDA_CEK_MS = 60 * 1000;
const BATAS_TUNGGU_MS = 4000;

// Muat ulang bawaan plugin diam saja bila halaman dibuka sebelum dikontrol service worker
async function pasangVersiBaru() {
  const sw = navigator.serviceWorker;
  const reg = await sw.getRegistration().catch(() => undefined);
  if (!reg?.waiting) return location.reload();
  sw.addEventListener('controllerchange', () => location.reload(), { once: true });
  setTimeout(() => location.reload(), BATAS_TUNGGU_MS);
  reg.waiting.postMessage({ type: 'SKIP_WAITING', muatSendiri: true });
}

export default function UpdateBanner() {
  const [lihat, setLihat] = useState(false);
  const [ditunda, setDitunda] = useState(false);
  const [memuat, setMemuat] = useState(false);
  const {
    needRefresh: [perluMuat],
  } = useRegisterSW({
    onRegisteredSW(_url, reg) {
      if (!reg) return;
      let terakhir = 0;
      const cek = () => {
        if (Date.now() - terakhir < JEDA_CEK_MS) return;
        terakhir = Date.now();
        reg.update().catch(() => undefined);
      };
      setInterval(cek, CEK_ULANG_MS);
      window.addEventListener('online', cek);
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') cek();
      });
    },
  });

  if (!perluMuat) return null;

  return (
    <>
      {!ditunda && (
        <div
          role="status"
          className="fixed inset-x-4 bottom-[calc(4.75rem+var(--tinggi-pemutar,0px)+env(safe-area-inset-bottom))] z-30 mx-auto flex max-w-md items-center gap-3 rounded-md border border-stone-300 bg-paper py-2 pl-4 pr-2 shadow-lg md:bottom-[calc(1.5rem+var(--tinggi-pemutar,0px))] dark:border-neutral-700 dark:bg-night"
        >
          <RefreshCw
            size={20}
            strokeWidth={1.5}
            className="shrink-0 text-brand-600 dark:text-brand-300"
          />
          <div className="min-w-0 flex-1 text-sm">
            <p>Versi baru tersedia.</p>
            <button
              onClick={() => setLihat(true)}
              className="text-brand-700 underline dark:text-brand-300"
            >
              Lihat perubahan
            </button>
          </div>
          <button
            onClick={() => setDitunda(true)}
            className="min-h-[44px] shrink-0 px-2 text-sm text-stone-500"
          >
            Nanti
          </button>
          <button
            onClick={() => {
              setMemuat(true);
              void pasangVersiBaru();
            }}
            disabled={memuat}
            className="min-h-[44px] shrink-0 rounded-md bg-brand-600 px-4 text-sm text-white disabled:opacity-70"
          >
            {memuat ? 'Memuat…' : 'Muat ulang'}
          </button>
        </div>
      )}
      {lihat && <ChangelogSheet onTutup={() => setLihat(false)} />}
    </>
  );
}
