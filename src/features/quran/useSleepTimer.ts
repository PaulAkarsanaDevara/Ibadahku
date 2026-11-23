import { useCallback, useEffect, useRef, useState } from 'react';

export interface SleepTimer {
  aktif: boolean;
  sisaDetik: number;
  atur: (menit: number) => void;
  batal: () => void;
}

export const OPSI_TIMER_MENIT = [15, 30, 45, 60];

export function useSleepTimer(onHabis: () => void): SleepTimer {
  const [akhir, setAkhir] = useState<number | null>(null);
  const [sisaDetik, setSisaDetik] = useState(0);
  const habis = useRef(onHabis);

  useEffect(() => {
    habis.current = onHabis;
  });

  useEffect(() => {
    if (akhir === null) return;
    const id = setInterval(() => {
      const sisa = Math.max(0, Math.ceil((akhir - Date.now()) / 1000));
      setSisaDetik(sisa);
      if (sisa <= 0) {
        setAkhir(null);
        habis.current();
      }
    }, 1000);
    return () => clearInterval(id);
  }, [akhir]);

  const atur = useCallback((menit: number) => {
    setSisaDetik(menit * 60);
    setAkhir(Date.now() + menit * 60_000);
  }, []);

  const batal = useCallback(() => setAkhir(null), []);

  return { aktif: akhir !== null, sisaDetik, atur, batal };
}

export const formatSisa = (detik: number) => {
  const m = Math.floor(detik / 60);
  const s = detik % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
};
