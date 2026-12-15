import { LocalNotifications, type LocalNotificationSchema } from '@capacitor/local-notifications';
import type { ItemNotif } from '@/services/notification';
import type { WaktuSholat } from '@/types';

// Suara dan prioritas kanal Android tidak bisa diubah setelah dibuat; ganti id bila perlu diubah
const KANAL_ADZAN = 'adzan';
const KANAL_SUBUH = 'adzan-subuh';
// Android membatasi 500 alarm per aplikasi
const BATAS_JADWAL = 450;
const KANAL_PENGINGAT = 'pengingat';

let kanalSiap: Promise<unknown> | null = null;

function siapkanKanal() {
  kanalSiap ??= Promise.all([
    LocalNotifications.createChannel({
      id: KANAL_ADZAN,
      name: 'Adzan',
      description: 'Waktu sholat dengan suara adzan',
      sound: 'adzan.mp3',
      importance: 5,
      visibility: 1,
      vibration: true,
    }),
    LocalNotifications.createChannel({
      id: KANAL_SUBUH,
      name: 'Adzan Subuh',
      description: 'Waktu Subuh dengan suara adzan Subuh',
      sound: 'adzan_subuh.mp3',
      importance: 5,
      visibility: 1,
      vibration: true,
    }),
    LocalNotifications.createChannel({
      id: KANAL_PENGINGAT,
      name: 'Pengingat',
      description: 'Pengingat sholat, iqamah, dzikir, dan puasa sunnah',
      importance: 4,
      visibility: 1,
      vibration: true,
    }),
  ]).catch((e: unknown) => {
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
  await LocalNotifications.cancelAll();
  if (items.length === 0) return;
  await siapkanKanal();

  const notifications = items
    .filter((i) => i.at > Date.now())
    .slice(0, BATAS_JADWAL)
    .map((i): LocalNotificationSchema => {
      const adzan = i.waktuAdzan !== undefined && pakaiAdzan(i.waktuAdzan);
      return {
        id: idDari(i.tag),
        title: i.judul,
        body: i.body,
        channelId: !adzan ? KANAL_PENGINGAT : i.waktuAdzan === 'subuh' ? KANAL_SUBUH : KANAL_ADZAN,
        schedule: { at: new Date(i.at), allowWhileIdle: true },
        // Bila adzan sudah berbunyi dari notifikasi, ketukan tidak memutarnya lagi
        extra: { url: adzan ? '/sholat' : (i.url ?? '/sholat') },
      };
    });
  if (notifications.length > 0) await LocalNotifications.schedule({ notifications });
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
