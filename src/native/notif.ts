import { LocalNotifications, type LocalNotificationSchema } from '@capacitor/local-notifications';
import { AdzanNative, type ItemAdzanNative } from './adzan';
import type { ItemNotif } from '@/services/notification';
import type { WaktuSholat } from '@/types';

// Android membatasi 500 alarm per aplikasi
const BATAS_JADWAL = 450;
// Prioritas kanal Android tidak bisa diubah setelah dibuat; ganti id bila perlu diubah
const KANAL_PENGINGAT = 'pengingat';

let kanalSiap: Promise<unknown> | null = null;

function siapkanKanal() {
  kanalSiap ??= LocalNotifications.createChannel({
    id: KANAL_PENGINGAT,
    name: 'Pengingat',
    description: 'Pengingat sholat, iqamah, dzikir, dan puasa sunnah',
    importance: 4,
    visibility: 1,
    vibration: true,
  }).catch((e: unknown) => {
    kanalSiap = null;
    throw e;
  });
  return kanalSiap;
}

/** Id notifikasi Android harus bilangan bulat 32 bit */
function idDari(teks: string) {
  let h = 0;
  for (let i = 0; i < teks.length; i++) h = (Math.imul(h, 31) + teks.charCodeAt(i)) | 0;
  return h & 0x7fffffff || 1;
}

async function pasang(items: ItemNotif[], pakaiAdzan: (waktu: WaktuSholat) => boolean) {
  // Adzan diputar pemutar native lewat alarm sendiri; sisanya lewat notifikasi terjadwal
  const adzan: ItemAdzanNative[] = [];
  const biasa: ItemNotif[] = [];
  for (const i of items) {
    if (i.at <= Date.now()) continue;
    if (i.waktuAdzan !== undefined && pakaiAdzan(i.waktuAdzan)) {
      adzan.push({
        id: idDari(i.tag),
        at: i.at,
        subuh: i.waktuAdzan === 'subuh',
        judul: i.judul,
        body: i.body,
      });
    } else biasa.push(i);
  }
  await AdzanNative.jadwalkan({ items: adzan });

  await LocalNotifications.cancelAll();
  if (biasa.length === 0) return;
  await siapkanKanal();

  const notifications = biasa.slice(0, BATAS_JADWAL).map((i): LocalNotificationSchema => ({
    id: idDari(i.tag),
    title: i.judul,
    body: i.body,
    channelId: KANAL_PENGINGAT,
    schedule: { at: new Date(i.at), allowWhileIdle: true },
    extra: { url: i.url ?? '/sholat' },
  }));
  await LocalNotifications.schedule({ notifications });
}

let antrean: Promise<void> = Promise.resolve();

/** Ganti seluruh jadwal notifikasi di perangkat; dijalankan berurutan agar tidak saling menimpa */
export function jadwalkanNotifApk(
  items: ItemNotif[],
  pakaiAdzan: (waktu: WaktuSholat) => boolean = () => false,
) {
  antrean = antrean
    .then(() => pasang(items, pakaiAdzan))
    .catch((e: unknown) => console.warn('Gagal menjadwalkan notifikasi', e));
  return antrean;
}
