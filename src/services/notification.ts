import { useSyncExternalStore } from 'react';
import { LocalNotifications } from '@capacitor/local-notifications';
import { getDb } from '@/db/idb';
import { bacaPelacak, hariLengkap } from '@/features/pelacak/pelacak';
import { diApk } from '@/native/platform';
import type { JadwalHari, WaktuSholat } from '@/types';
import { jenisHari, keHijriah, puasaTahunanBesok } from '@/utils/hijri';
import {
  AKHIR_WAKTU,
  keJam,
  keTanggal,
  kunciHari,
  menitSepertigaMalam,
  WAKTU_TAMPIL,
} from '@/utils/time';
import { addDays, addMinutes } from 'date-fns';
import { POLA_GETAR } from './getar';
import {
  MENIT_PENGINGAT_JUMAT,
  MENIT_PENGINGAT_MALAM,
  MENIT_PENGINGAT_PELACAK,
  MENIT_SETELAH_SHOLAT,
  type SunnahAktif,
} from './sunnah';

export interface ItemNotif {
  key: string;
  label: string;
  judul: string;
  at: number;
  body: string;
  tag: string;
  url?: string;
  /** Terisi pada notifikasi yang tiba tepat saat waktu sholat masuk */
  waktuAdzan?: WaktuSholat;
}

export interface HariJadwal {
  dasar: Date;
  jadwal: JadwalHari | undefined;
}

export const judulNotif = (label: string, menitSebelum: number) =>
  menitSebelum > 0 ? `${menitSebelum} menit lagi ${label}` : `Waktu ${label}`;

export const notifDidukung = () => diApk || 'Notification' in window;

// Di APK status izin hanya bisa ditanyakan secara asinkron, jadi disimpan di sini
let izinApk: NotificationPermission = 'default';
const pendengarIzin = new Set<() => void>();

function simpanIzinApk(status: string) {
  const baru = status === 'granted' || status === 'denied' ? status : 'default';
  if (baru === izinApk) return;
  izinApk = baru;
  pendengarIzin.forEach((fn) => fn());
}

export function izinNotif(): NotificationPermission {
  if (diApk) return izinApk;
  return notifDidukung() ? Notification.permission : 'denied';
}

export function useIzinNotif() {
  return useSyncExternalStore((cb) => {
    pendengarIzin.add(cb);
    return () => {
      pendengarIzin.delete(cb);
    };
  }, izinNotif);
}

export async function segarkanIzin() {
  if (diApk) simpanIzinApk((await LocalNotifications.checkPermissions()).display);
  return izinNotif();
}

export async function mintaIzin(): Promise<NotificationPermission> {
  if (diApk) {
    simpanIzinApk((await LocalNotifications.requestPermissions()).display);
    return izinApk;
  }
  if (!notifDidukung()) return 'denied';
  return Notification.requestPermission();
}

export function hitungItemNotif(
  hari: HariJadwal[],
  aktif: Record<WaktuSholat, boolean>,
  lokasi: string,
  sekarang: Date,
  menitSebelum = 0,
  iqamah?: Partial<Record<WaktuSholat, number>> | null,
  menitAkhir?: number | null,
): ItemNotif[] {
  const items: ItemNotif[] = [];

  for (const { jadwal, dasar } of hari) {
    if (!jadwal) continue;
    for (const w of WAKTU_TAMPIL) {
      if (!aktif[w.key]) continue;
      const waktuSholat = keTanggal(dasar, jadwal[w.key]);
      const menitIqamah = iqamah?.[w.key];
      const iqamahBerlaku =
        menitIqamah && w.key !== 'imsak' && !(dasar.getDay() === 5 && w.key === 'dzuhur');
      if (iqamahBerlaku) {
        const at = new Date(waktuSholat.getTime() + menitIqamah * 60_000);
        if (at.getTime() > sekarang.getTime()) {
          items.push({
            key: `iqamah-${w.key}`,
            label: w.label,
            judul: `Iqamah ${w.label}`,
            at: at.getTime(),
            body: 'Luruskan dan rapatkan shaf. Pastikan HP sudah disenyapkan.',
            tag: `iqamah-${w.key}-${waktuSholat.toDateString()}`,
            url: '/sholat',
          });
        }
      }
      const batas = AKHIR_WAKTU.find((a) => a.key === w.key);
      if (menitAkhir && batas) {
        const jamAkhir = jadwal[batas.akhir];
        const at = keTanggal(dasar, jamAkhir).getTime() - menitAkhir * 60_000;
        if (at > sekarang.getTime()) {
          items.push({
            key: `akhir-${w.key}`,
            label: w.label,
            judul: `Waktu ${w.label} hampir habis`,
            at,
            body: `${menitAkhir} menit lagi ${batas.penanda} (${jamAkhir}). Bila belum sholat, segera tunaikan.`,
            tag: `akhir-${w.key}-${waktuSholat.toDateString()}`,
            url: '/sholat',
          });
        }
      }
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
          url: sebelum === 0 && w.key !== 'imsak' ? `/sholat?adzan=${w.key}` : undefined,
          waktuAdzan: sebelum === 0 && w.key !== 'imsak' ? w.key : undefined,
        });
      }
    }
  }
  return items.sort((a, b) => a.at - b.at);
}

export function hitungItemSunnah(
  hari: HariJadwal[],
  aktif: SunnahAktif,
  sekarang: Date,
): ItemNotif[] {
  const items: ItemNotif[] = [];

  const tambah = (item: ItemNotif) => {
    if (item.at > sekarang.getTime()) items.push(item);
  };

  for (const { jadwal, dasar } of hari) {
    if (jadwal && aktif.dzikirPagi) {
      const at = addMinutes(keTanggal(dasar, jadwal.subuh), MENIT_SETELAH_SHOLAT).getTime();
      tambah({
        key: 'dzikirPagi',
        label: 'Dzikir pagi',
        judul: 'Dzikir pagi',
        at,
        body: "Waktunya membaca Al-Ma'tsurat pagi",
        tag: `dzikirPagi-${dasar.toDateString()}`,
        url: '/dzikir',
      });
    }
    if (jadwal && aktif.dzikirPetang) {
      const at = addMinutes(keTanggal(dasar, jadwal.ashar), MENIT_SETELAH_SHOLAT).getTime();
      tambah({
        key: 'dzikirPetang',
        label: 'Dzikir petang',
        judul: 'Dzikir petang',
        at,
        body: "Waktunya membaca Al-Ma'tsurat petang",
        tag: `dzikirPetang-${dasar.toDateString()}`,
        url: '/dzikir',
      });
    }

    if (jadwal && aktif.dhuha && jadwal.dhuha) {
      tambah({
        key: 'dhuha',
        label: 'Sholat Dhuha',
        judul: 'Waktu Dhuha',
        at: keTanggal(dasar, jadwal.dhuha).getTime(),
        body: 'Waktunya sholat Dhuha, dua rakaat atau lebih.',
        tag: `dhuha-${dasar.toDateString()}`,
        url: '/sholat',
      });
    }
    if (jadwal && aktif.tahajud) {
      const mulai = keJam(menitSepertigaMalam(jadwal.maghrib, jadwal.subuh));
      tambah({
        key: 'tahajud',
        label: 'Tahajud',
        judul: 'Sepertiga malam terakhir',
        at: keTanggal(dasar, mulai).getTime(),
        body: 'Waktu yang dianjurkan untuk tahajud, doa, dan istighfar.',
        tag: `tahajud-${dasar.toDateString()}`,
        url: '/sholat',
      });
    }

    if (aktif.isiPelacak && !hariLengkap(bacaPelacak(), kunciHari(dasar))) {
      const malam = new Date(dasar);
      malam.setHours(0, MENIT_PENGINGAT_PELACAK, 0, 0);
      tambah({
        key: 'isiPelacak',
        label: 'Pelacak sholat',
        judul: 'Catatan sholat hari ini',
        at: malam.getTime(),
        body: 'Tandai sholat hari ini di Pelacak.',
        tag: `pelacak-${dasar.toDateString()}`,
        url: '/pelacak',
      });
    }

    if (aktif.jumat && dasar.getDay() === 5) {
      const pagi = new Date(dasar);
      pagi.setHours(0, MENIT_PENGINGAT_JUMAT, 0, 0);
      tambah({
        key: 'jumat',
        label: 'Hari Jumat',
        judul: 'Hari Jumat',
        at: pagi.getTime(),
        body: 'Sunnah hari ini: baca Surah Al-Kahfi dan perbanyak sholawat.',
        tag: `jumat-${pagi.toDateString()}`,
        url: '/quran/18',
      });
    }

    if (aktif.senKam || aktif.bidh || aktif.puasaTahunan) {
      const malam = new Date(dasar);
      malam.setHours(0, MENIT_PENGINGAT_MALAM, 0, 0);
      const besokSiang = addDays(dasar, 1);
      besokSiang.setHours(12, 0, 0, 0);
      const j = jenisHari(besokSiang);
      const bagian = [
        aktif.senKam && j.senKam ? j.senKam : null,
        aktif.bidh && j.bidh ? 'Ayyamul Bidh' : null,
      ].filter(Boolean);
      if (bagian.length > 0) {
        tambah({
          key: 'puasa',
          label: 'Puasa sunnah',
          judul: `Besok puasa sunnah ${bagian.join(' dan ')}`,
          at: malam.getTime(),
          body: 'Niatkan puasa dan siapkan sahur.',
          tag: `puasa-${malam.toDateString()}`,
          url: '/kalender',
        });
      }
      const tahunan = aktif.puasaTahunan ? puasaTahunanBesok(keHijriah(besokSiang)) : null;
      if (tahunan) {
        tambah({
          key: 'puasaTahunan',
          label: 'Puasa sunnah',
          judul: tahunan.judul,
          at: malam.getTime(),
          body: tahunan.body,
          tag: `puasaTahunan-${malam.toDateString()}`,
          url: '/kalender',
        });
      }
    }
  }
  return items.sort((a, b) => a.at - b.at);
}

// Di aplikasi desktop service worker tidak tersedia dan permintaannya ditolak
const ambilRegistrasi = async () =>
  navigator.serviceWorker?.getRegistration().catch(() => undefined);

interface PeriodicSyncManager {
  register: (tag: string, opts: { minInterval: number }) => Promise<void>;
}

export async function simpanJadwal(items: ItemNotif[]) {
  await (await getDb()).put('setting', items, 'notifJadwal');

  const reg = await ambilRegistrasi();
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
  const reg = await ambilRegistrasi();
  reg?.active?.postMessage({ type: 'CEK_JADWAL' });
}

export async function tampilkanNotif(item: ItemNotif) {
  if (!notifDidukung() || Notification.permission !== 'granted') return;
  const opsi: NotificationOptions & { vibrate?: number[] } = {
    body: item.body,
    tag: item.tag,
    icon: '/icons/icon-192.png',
    badge: '/icons/badge-96.png',
    vibrate: POLA_GETAR,
    data: { url: item.url ?? '/sholat' },
  };
  const reg = await ambilRegistrasi();
  if (reg) await reg.showNotification(item.judul, opsi);
  else {
    const notif = new Notification(item.judul, opsi);
    notif.onclick = () => {
      window.desktop?.tampilkan();
      window.history.pushState(null, '', item.url ?? '/sholat');
      window.dispatchEvent(new PopStateEvent('popstate'));
    };
  }
}
