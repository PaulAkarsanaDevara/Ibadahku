import { useCallback, useEffect, useState } from 'react';
import { selisihSudut } from '@/utils/bearing';

export type StatusKompas = 'idle' | 'aktif' | 'ditolak' | 'tidak-didukung';

type OrientationEvent = DeviceOrientationEvent & { webkitCompassHeading?: number };

interface DeviceOrientationCtor {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

export function useCompass() {
  const [heading, setHeading] = useState<number | null>(null);
  const [status, setStatus] = useState<StatusKompas>('idle');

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
    if (status !== 'aktif') return;

    const onOrientation = (e: Event) => {
      const ev = e as OrientationEvent;
      let h: number | null = null;
      if (typeof ev.webkitCompassHeading === 'number') h = ev.webkitCompassHeading;
      else if (ev.alpha !== null) h = (360 - ev.alpha) % 360;
      if (h === null) return;

      setHeading((prev) => {
        if (prev === null) return h;
        return (prev + selisihSudut(h, prev) * 0.25 + 360) % 360;
      });
    };

    window.addEventListener('deviceorientationabsolute', onOrientation);
    window.addEventListener('deviceorientation', onOrientation);
    return () => {
      window.removeEventListener('deviceorientationabsolute', onOrientation);
      window.removeEventListener('deviceorientation', onOrientation);
    };
  }, [status]);

  return { heading, status, aktifkan };
}
