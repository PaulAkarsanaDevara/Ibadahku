import { useEffect } from 'react';

export function useLayarMenyala(aktif = true) {
  useEffect(() => {
    if (!aktif) return;
    let kunci: WakeLockSentinel | null = null;
    let batal = false;

    const minta = async () => {
      try {
        const k = await navigator.wakeLock?.request('screen');
        if (batal) await k?.release();
        else kunci = k ?? null;
      } catch {
        /* wake lock tidak tersedia */
      }
    };
    const onVisible = () => document.visibilityState === 'visible' && minta();

    minta();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      batal = true;
      document.removeEventListener('visibilitychange', onVisible);
      kunci?.release();
    };
  }, [aktif]);
}
