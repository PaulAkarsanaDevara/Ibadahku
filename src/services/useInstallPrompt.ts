import { useSyncExternalStore } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface Status {
  event: BeforeInstallPromptEvent | null;
  terpasang: boolean;
}

const sudahTerpasang = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

const iOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);

let status: Status = { event: null, terpasang: sudahTerpasang() };
const pendengar = new Set<() => void>();

function ubah(sebagian: Partial<Status>) {
  status = { ...status, ...sebagian };
  pendengar.forEach((fn) => fn());
}

// Browser hanya mengirimnya sekali, jadi ditangkap sejak awal untuk semua halaman
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  ubah({ event: e as BeforeInstallPromptEvent });
});
window.addEventListener('appinstalled', () => ubah({ terpasang: true, event: null }));

async function pasang() {
  const { event } = status;
  if (!event) return;
  await event.prompt();
  const { outcome } = await event.userChoice;
  ubah(outcome === 'accepted' ? { terpasang: true, event: null } : { event: null });
}

export function useInstallPrompt() {
  const { event, terpasang } = useSyncExternalStore(
    (cb) => {
      pendengar.add(cb);
      return () => {
        pendengar.delete(cb);
      };
    },
    () => status,
  );

  return {
    terpasang,
    bisaPasang: event !== null,
    petunjukIOS: iOS() && !terpasang,
    pasang,
  };
}
