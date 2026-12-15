import { useCallback, useEffect, useState } from 'react';
import { Kompas } from '@/native/kompas';
import { diApk } from '@/native/platform';
import { selisihSudut } from '@/utils/bearing';

export type StatusKompas = 'idle' | 'aktif' | 'ditolak' | 'tidak-didukung';

type OrientationEvent = DeviceOrientationEvent & { webkitCompassHeading?: number };

interface DeviceOrientationCtor {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

const HALUS = 0.25;

export function useCompass(lokasi?: { lat: number; lng: number } | null) {
  const [heading, setHeading] = useState<number | null>(null);
  // Di APK sensor langsung dipakai tanpa menunggu tombol
  const [status, setStatus] = useState<StatusKompas>(diApk ? 'aktif' : 'idle');
  const [akurasi, setAkurasi] = useState<number | null>(null);
  const lat = lokasi?.lat;
  const lng = lokasi?.lng;

  const aktifkan = useCallback(async () => {
    if (!('DeviceOrientationEvent' in window)) {
      setStatus('tidak-didukung');
      return;
    }
    const ctor = window.DeviceOrientationEvent as unknown as DeviceOrientationCtor;
    if (typeof ctor.requestPermission === 'function') {
      try {
        if ((await ctor.requestPermission()) !== 'granted') {
          setStatus('ditolak');
          return;
        }
      } catch {
        setStatus('ditolak');
        return;
      }
    }
    setStatus('aktif');
  }, []);

  useEffect(() => {
    if (status !== 'aktif' || diApk) return;

    const onOrientation = (e: Event) => {
      const ev = e as OrientationEvent;
      let h: number | null = null;
      if (typeof ev.webkitCompassHeading === 'number') h = ev.webkitCompassHeading;
      else if (ev.alpha !== null) h = (360 - ev.alpha) % 360;
      if (h === null) return;

      setHeading((prev) => {
        if (prev === null) return h;
        return (prev + selisihSudut(h, prev) * HALUS + 360) % 360;
      });
    };

    window.addEventListener('deviceorientationabsolute', onOrientation);
    window.addEventListener('deviceorientation', onOrientation);
    return () => {
      window.removeEventListener('deviceorientationabsolute', onOrientation);
      window.removeEventListener('deviceorientation', onOrientation);
    };
  }, [status]);

  useEffect(() => {
    if (!diApk || status !== 'aktif') return;
    let batal = false;
    let langganan: { remove: () => Promise<void> } | undefined;

    (async () => {
      const sub = await Kompas.addListener('heading', (d) => {
        if (batal) return;
        setAkurasi(d.akurasi);
        setHeading((prev) =>
          prev === null ? d.heading : (prev + selisihSudut(d.heading, prev) * HALUS + 360) % 360,
        );
      });
      if (batal) {
        void sub.remove();
        return;
      }
      langganan = sub;
      const { tersedia } = await Kompas.mulai({ lat, lng });
      if (!tersedia && !batal) setStatus('tidak-didukung');
    })().catch(() => {
      if (!batal) setStatus('tidak-didukung');
    });

    return () => {
      batal = true;
      void langganan?.remove();
      void Kompas.henti().catch(() => undefined);
    };
  }, [status, lat, lng]);

  return { heading, status, akurasi, aktifkan };
}
