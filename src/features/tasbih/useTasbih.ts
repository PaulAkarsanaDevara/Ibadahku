import { useCallback, useState } from 'react';
import { cariPreset } from './presets';

interface State {
  presetId: string;
  target: number;
  hitung: Record<string, number>;
  getar: boolean;
}

const KUNCI = 'tasbih';

function muat(): State {
  const awal: State = { presetId: 'subhanallah', target: 33, hitung: {}, getar: true };
  try {
    const tersimpan = JSON.parse(localStorage.getItem(KUNCI) ?? 'null') as Partial<State> | null;
    if (!tersimpan) return awal;
    const preset = cariPreset(tersimpan.presetId ?? awal.presetId);
    return {
      presetId: preset.id,
      target: typeof tersimpan.target === 'number' ? tersimpan.target : preset.target,
      hitung: tersimpan.hitung ?? {},
      getar: tersimpan.getar ?? true,
    };
  } catch {
    return awal;
  }
}

function getar(pola: number | number[]) {
  if ('vibrate' in navigator) navigator.vibrate(pola);
}

export function useTasbih() {
  const [state, setState] = useState<State>(muat);

  const ubah = useCallback((fn: (s: State) => State) => {
    setState((s) => {
      const berikut = fn(s);
      localStorage.setItem(KUNCI, JSON.stringify(berikut));
      return berikut;
    });
  }, []);

  const hitung = state.hitung[state.presetId] ?? 0;

  const tambah = useCallback(() => {
    ubah((s) => {
      const baru = (s.hitung[s.presetId] ?? 0) + 1;
      if (s.getar) getar(s.target > 0 && baru % s.target === 0 ? [80, 60, 80] : 12);
      return { ...s, hitung: { ...s.hitung, [s.presetId]: baru } };
    });
  }, [ubah]);

  const kurang = useCallback(() => {
    ubah((s) => ({
      ...s,
      hitung: { ...s.hitung, [s.presetId]: Math.max(0, (s.hitung[s.presetId] ?? 0) - 1) },
    }));
  }, [ubah]);

  const reset = useCallback(() => {
    ubah((s) => ({ ...s, hitung: { ...s.hitung, [s.presetId]: 0 } }));
  }, [ubah]);

  const pilihPreset = useCallback(
    (id: string) => ubah((s) => ({ ...s, presetId: id, target: cariPreset(id).target })),
    [ubah],
  );

  const setTarget = useCallback((target: number) => ubah((s) => ({ ...s, target })), [ubah]);

  const toggleGetar = useCallback(() => ubah((s) => ({ ...s, getar: !s.getar })), [ubah]);

  return {
    preset: cariPreset(state.presetId),
    target: state.target,
    hitung,
    getar: state.getar,
    tambah,
    kurang,
    reset,
    pilihPreset,
    setTarget,
    toggleGetar,
  };
}
