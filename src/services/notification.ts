import { getDb } from '@/db/idb';
import type { JadwalHari, WaktuSholat } from '@/types';
import { keTanggal, WAKTU_TAMPIL } from '@/utils/time';
import { addDays } from 'date-fns';

export interface ItemNotif {
  key: WaktuSholat;
  label: string;
  judul: string;
  at: number;
  body: string;
  tag: string;
}

export const judulNotif = (label: string, menitSebelum: number) =>
  menitSebelum > 0 ? `${menitSebelum} menit lagi ${label}` : `Waktu ${label}`;

export const notifDidukung = () => 'Notification' in window;

export async function mintaIzin(): Promise<NotificationPermission> {
  if (!notifDidukung()) return 'denied';
  return Notification.requestPermission();
}

export function hitungItemNotif(
  hariIni: JadwalHari | undefined,
  besok: JadwalHari | undefined,
  aktif: Record<WaktuSholat, boolean>,
  lokasi: string,
  sekarang: Date,
  menitSebelum = 0,
): ItemNotif[] {
  const hari = [
    { jadwal: hariIni, dasar: sekarang },
    { jadwal: besok, dasar: addDays(sekarang, 1) },
  ];
  const items: ItemNotif[] = [];

  for (const { jadwal, dasar } of hari) {
    if (!jadwal) continue;
    for (const w of WAKTU_TAMPIL) {
      if (!aktif[w.key]) continue;
      const waktuSholat = keTanggal(dasar, jadwal[w.key]);
      for (const sebelum of menitSebelum > 0 ? [menitSebelum, 0] : [0]) {
        const at = new Date(waktuSholat.getTime() - sebelum * 60_000);
        if (at.getTime() <= sekarang.getTime()) continue;
        items.push({
          key: w.key,
          label: w.label,
          judul: judulNotif(w.label, sebelum),
          at: at.getTime(),
          body: `Pukul ${jadwal[w.key]} · ${lokasi}`,
          tag: `${w.key}-${waktuSholat.toDateString()}-${sebelum}`,
        });
      }
    }
  }
  return items.sort((a, b) => a.at - b.at);
}

interface PeriodicSyncManager {
  register: (tag: string, opts: { minInterval: number }) => Promise<void>;
}

export async function simpanJadwal(items: ItemNotif[]) {
  await (await getDb()).put('setting', items, 'notifJadwal');

  const reg = await navigator.serviceWorker?.getRegistration();
  if (!reg) return;
  const ps = (reg as ServiceWorkerRegistration & { periodicSync?: PeriodicSyncManager })
    .periodicSync;
  if (items.length > 0 && ps) {
    try {
      await ps.register('cek-sholat', { minInterval: 15 * 60 * 1000 });
    } catch {
      /* izin periodic sync tidak diberikan */
    }
  }
}

export async function mintaServiceWorkerCek() {
  const reg = await navigator.serviceWorker?.getRegistration();
  reg?.active?.postMessage({ type: 'CEK_JADWAL' });
}

export async function tampilkanNotif(item: ItemNotif) {
  if (!notifDidukung() || Notification.permission !== 'granted') return;
  const opsi: NotificationOptions = {
    body: item.body,
    tag: item.tag,
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    data: { url: '/sholat' },
  };
  const reg = await navigator.serviceWorker?.getRegistration();
  if (reg) await reg.showNotification(item.judul, opsi);
  else new Notification(item.judul, opsi);
}
