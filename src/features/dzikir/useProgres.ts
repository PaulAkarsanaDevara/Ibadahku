import { useCallback, useState } from 'react';
import { format } from 'date-fns';

interface Data {
  tanggal: string;
  selesai: Record<string, number[]>;
}

const KUNCI = 'dzikirProgres';
const hariIni = () => format(new Date(), 'yyyy-MM-dd');

function muat(): Data {
  try {
    const d = JSON.parse(localStorage.getItem(KUNCI) ?? 'null') as Data | null;
    if (d && d.tanggal === hariIni()) return d;
  } catch {
    /* data rusak, mulai baru */
  }
  return { tanggal: hariIni(), selesai: {} };
}

export function useProgres(paketId: string) {
  const [data, setData] = useState<Data>(muat);

  const terbaru = useCallback(
    (prev: Data): Data => (prev.tanggal === hariIni() ? prev : { tanggal: hariIni(), selesai: {} }),
    [],
  );

  const simpan = (next: Data) => {
    localStorage.setItem(KUNCI, JSON.stringify(next));
    return next;
  };

  const toggle = useCallback(
    (indeks: number) =>
      setData((prev) => {
        const dasar = terbaru(prev);
        const set = new Set(dasar.selesai[paketId] ?? []);
        if (set.has(indeks)) set.delete(indeks);
        else set.add(indeks);
        return simpan({ ...dasar, selesai: { ...dasar.selesai, [paketId]: [...set] } });
      }),
    [paketId, terbaru],
  );

  const reset = useCallback(
    () =>
      setData((prev) => {
        const dasar = terbaru(prev);
        return simpan({ ...dasar, selesai: { ...dasar.selesai, [paketId]: [] } });
      }),
    [paketId, terbaru],
  );

  const selesai = new Set(data.tanggal === hariIni() ? (data.selesai[paketId] ?? []) : []);
  return { selesai, toggle, reset };
}
