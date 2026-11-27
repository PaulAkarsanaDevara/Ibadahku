/// <reference lib="webworker" />
import { clientsClaim } from 'workbox-core';
import {
  addPlugins,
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

const waktuAdzan = (url: string) => new URL(url, self.location.origin).searchParams.get('adzan');

// Notifikasi waktu sholat ditahan di layar dan diberi tombol, bila perangkat mendukung
const opsiAdzan = (url: string) =>
  (waktuAdzan(url)
    ? { requireInteraction: true, actions: [{ action: 'putar', title: 'Putar adzan' }] }
    : {}) as NotificationOptions;

clientsClaim();
cleanupOutdatedCaches();
// Halaman HTML yang menyamar sebagai berkas lain tidak boleh masuk cache
addPlugins([
  {
    cacheWillUpdate: async ({ request, response }) => {
      const html = response.headers.get('content-type')?.startsWith('text/html');
      const wajar = !html || new URL(request.url).pathname.endsWith('.html');
      return response.status < 400 && wajar ? response : null;
    },
  },
]);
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
          badge: '/icons/badge-96.png',
          ...GETAR,
          ...opsiAdzan(i.url ?? '/sholat'),
          data: { url: i.url ?? '/sholat' },
        }),
      ),
  );
}

// Tombol Muat ulang versi lama bisa mengaktifkan versi baru tanpa memuat ulang halaman,
// jadi halaman yang tidak memuat ulang sendiri dibantu dari sini
let bantuMuatUlang = false;

async function muatUlangHalaman() {
  await self.clients.claim();
  const daftar = await self.clients.matchAll({ type: 'window' });
  // Tidak ditunggu: permintaan halaman baru tertahan sampai aktivasi selesai
  daftar.forEach((c) => void c.navigate(c.url).catch(() => null));
}

self.addEventListener('activate', (event) => {
  if (bantuMuatUlang) event.waitUntil(muatUlangHalaman());
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    bantuMuatUlang = !event.data.muatSendiri;
    void self.skipWaiting();
  }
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
  const url = data.url ?? '/sholat';
  const waktu = waktuAdzan(url);
  event.waitUntil(
    Promise.all([
      self.registration.showNotification(data.title ?? 'Waktu sholat', {
        body: data.body,
        tag: data.tag,
        icon: '/icons/icon-192.png',
        badge: '/icons/badge-96.png',
        ...GETAR,
        ...opsiAdzan(url),
        data: { url },
      }),
      waktu
        ? jendelaTerbuka().then((daftar) =>
            daftar.forEach((c) => c.postMessage({ type: 'ADZAN', waktu })),
          )
        : undefined,
    ]),
  );
});

const jendelaTerbuka = () => self.clients.matchAll({ type: 'window', includeUncontrolled: true });

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = (event.notification.data as { url?: string } | undefined)?.url ?? '/';
  event.waitUntil(
    jendelaTerbuka().then(async (daftar) => {
      const ada = daftar[0];
      if (!ada) return self.clients.openWindow(url);
      await ada.focus();
      // Pindah halaman tanpa memuat ulang agar adzan dan mode siaga tidak terputus
      ada.postMessage({ type: 'BUKA', url });
    }),
  );
});
