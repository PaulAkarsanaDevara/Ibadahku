import { useSyncExternalStore } from 'react';
import { diApk } from '@/native/platform';
import type { Lokasi, WaktuSholat } from '@/types';
import { DESKTOP } from './desktop';
import { notifDidukung } from './notification';
import { adaSunnahAktif, type SunnahAktif } from './sunnah';

const KUNCI_PUBLIK = import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined;
const KUNCI_STATUS = 'pushAktif';
const PERISTIWA = 'push-status';

export const pushDidukung = () =>
  !diApk &&
  !DESKTOP &&
  Boolean(KUNCI_PUBLIK) &&
  notifDidukung() &&
  'serviceWorker' in navigator &&
  'PushManager' in window;

const bacaStatus = () => localStorage.getItem(KUNCI_STATUS) === '1';

function setStatus(aktif: boolean) {
  if (bacaStatus() === aktif) return;
  localStorage.setItem(KUNCI_STATUS, aktif ? '1' : '0');
  window.dispatchEvent(new Event(PERISTIWA));
}

export function usePushAktif() {
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener(PERISTIWA, cb);
      return () => window.removeEventListener(PERISTIWA, cb);
    },
    bacaStatus,
    () => false,
  );
}

function kunciKeBytes(base64: string) {
  const isi = base64
    .replace(/-/g, '+')
    .replace(/_/g, '/')
    .padEnd(Math.ceil(base64.length / 4) * 4, '=');
  return Uint8Array.from(atob(isi), (c) => c.charCodeAt(0));
}

const kirim = (path: string, body: unknown) =>
  fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

export async function sinkronPush(
  lokasi: Lokasi,
  aktif: Record<WaktuSholat, boolean>,
  menitSebelum = 0,
  sunnah?: SunnahAktif,
  iqamah?: Partial<Record<WaktuSholat, number>> | null,
  menitAkhir?: number | null,
) {
  if (!pushDidukung()) return setStatus(false);

  const reg = await navigator.serviceWorker.getRegistration();
  if (!reg) return setStatus(false);

  const waktu = (Object.keys(aktif) as WaktuSholat[]).filter((k) => aktif[k]);
  const sub = await reg.pushManager.getSubscription();

  const adaSunnah = sunnah ? adaSunnahAktif(sunnah) : false;
  if ((waktu.length === 0 && !adaSunnah) || Notification.permission !== 'granted') {
    if (sub) {
      await kirim('/api/push/unsubscribe', { endpoint: sub.endpoint }).catch(() => undefined);
      await sub.unsubscribe().catch(() => undefined);
    }
    return setStatus(false);
  }

  try {
    const langganan =
      sub ??
      (await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: kunciKeBytes(KUNCI_PUBLIK!),
      }));
    const res = await kirim('/api/push/subscribe', {
      subscription: langganan.toJSON(),
      lokasiId: lokasi.id,
      lokasiNama: lokasi.lokasi,
      tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
      waktu,
      menitSebelum,
      iqamah: iqamah ?? {},
      menitAkhir: menitAkhir ?? 0,
      versiApp: __APP_VERSION__,
      sunnah: sunnah ? (Object.keys(sunnah) as (keyof SunnahAktif)[]).filter((k) => sunnah[k]) : [],
    });
    setStatus(res.ok);
  } catch {
    setStatus(false);
  }
}
