/// <reference lib="webworker" />
import { clientsClaim } from 'workbox-core';
import {
  cleanupOutdatedCaches,
  createHandlerBoundToURL,
  precacheAndRoute,
} from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';
import { getDb } from './db/idb';
import { POLA_GETAR } from './services/getar';

declare const self: ServiceWorkerGlobalScope & {
  __WB_MANIFEST: Array<string | { url: string; revision: string | null }>;
};

interface ItemNotif {
  key: string;
  label: string;
  judul?: string;
  at: number;
  body: string;
  tag: string;
  url?: string;
}

// `vibrate` belum ada di tipe NotificationOptions bawaan TypeScript.
const GETAR = { vibrate: POLA_GETAR } as NotificationOptions;

const JENDELA_TERLAMBAT_MS = 10 * 60 * 1000;

clientsClaim();
cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST);
registerRoute(new NavigationRoute(createHandlerBoundToURL('/index.html')));

async function cekJadwal() {
  const db = await getDb();
  const items = ((await db.get('setting', 'notifJadwal')) ?? []) as ItemNotif[];
  const sekarang = Date.now();

  await Promise.all(
    items
      .filter((i) => i.at <= sekarang && sekarang - i.at < JENDELA_TERLAMBAT_MS)
      .map((i) =>
        self.registration.showNotification(i.judul ?? `Waktu ${i.label}`, {
          body: i.body,
          tag: i.tag,
          icon: '/icons/icon-192.png',
          badge: '/icons/icon-192.png',
          ...GETAR,
          data: { url: i.url ?? '/sholat' },
        }),
      ),
  );
}

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') void self.skipWaiting();
  if (event.data?.type === 'CEK_JADWAL') event.waitUntil(cekJadwal());
});

(self as unknown as EventTarget).addEventListener('periodicsync', (event) => {
  const e = event as ExtendableEvent & { tag: string };
  if (e.tag === 'cek-sholat') e.waitUntil(cekJadwal());
});

interface MuatanPush {
  title?: string;
  body?: string;
  tag?: string;
  url?: string;
}

self.addEventListener('push', (event) => {
  let data: MuatanPush;
  try {
    data = (event.data?.json() ?? {}) as MuatanPush;
  } catch {
    data = { body: event.data?.text() };
  }
  event.waitUntil(
    self.registration.showNotification(data.title ?? 'Waktu sholat', {
      body: data.body,
      tag: data.tag,
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      ...GETAR,
      data: { url: data.url ?? '/sholat' },
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = (event.notification.data as { url?: string } | undefined)?.url ?? '/';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((daftar) => {
      const ada = daftar[0];
      if (ada) return ada.focus().then(() => ada.navigate(url));
      return self.clients.openWindow(url);
    }),
  );
});
