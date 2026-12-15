import { useEffect, useState } from 'react';
import { Crosshair, Search, X } from 'lucide-react';
import { cariLokasiDariKoordinat, getPosisi } from '@/services/geo';
import { cariKota } from '@/services/lokasi';
import type { Lokasi } from '@/types';

interface Props {
  onPilih: (lokasi: Lokasi) => void;
  onTutup: () => void;
}

export default function LocationPicker({ onPilih, onTutup }: Props) {
  const [kata, setKata] = useState('');
  const [hasil, setHasil] = useState<Lokasi[]>([]);
  const [memuat, setMemuat] = useState(false);
  const [pesan, setPesan] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onTutup();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onTutup]);

  useEffect(() => {
    if (kata.trim().length < 3) return;
    let batal = false;
    const t = setTimeout(async () => {
      setMemuat(true);
      setPesan(null);
      try {
        const data = await cariKota(kata);
        if (!batal) {
          setHasil(data);
          if (data.length === 0) setPesan('Kota tidak ditemukan');
        }
      } catch (e) {
        if (!batal) setPesan(e instanceof Error ? e.message : 'Gagal mencari kota');
      } finally {
        if (!batal) setMemuat(false);
      }
    }, 400);
    return () => {
      batal = true;
      clearTimeout(t);
    };
  }, [kata]);

  async function pakaiGps() {
    setMemuat(true);
    setPesan(null);
    try {
      const lokasi = await cariLokasiDariKoordinat(await getPosisi());
      if (lokasi) onPilih(lokasi);
      else setPesan('Kota Anda tidak ditemukan, cari secara manual');
    } catch (e) {
      setPesan(e instanceof Error ? e.message : 'Gagal mendeteksi lokasi');
    } finally {
      setMemuat(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-end bg-black/40 sm:items-center sm:justify-center"
      onClick={onTutup}
    >
      <div
        role="dialog"
        data-bisa-ditutup
        aria-label="Pilih lokasi"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[85dvh] w-full flex-col rounded-t-xl bg-paper pb-[env(safe-area-inset-bottom)] sm:max-w-md sm:rounded-xl dark:bg-night"
      >
        <div className="flex items-center justify-between px-4 pt-4">
          <h2 className="font-display text-lg">Pilih lokasi</h2>
          <button
            onClick={onTutup}
            aria-label="Tutup"
            className="-mr-2 flex h-11 w-11 items-center justify-center text-stone-500"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-3 px-4 pb-3">
          <button
            onClick={pakaiGps}
            disabled={memuat}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-brand-600 text-sm font-medium text-brand-700 disabled:opacity-50 dark:border-brand-300 dark:text-brand-300"
          >
            <Crosshair size={18} strokeWidth={1.75} />
            Gunakan lokasi saya
          </button>
          <label className="flex min-h-[44px] items-center gap-2 rounded-md border border-stone-300 px-3 dark:border-neutral-700">
            <Search size={18} className="text-stone-400" />
            <input
              autoFocus
              value={kata}
              onChange={(e) => setKata(e.target.value)}
              placeholder="Cari kab/kota, min. 3 huruf"
              className="min-w-0 flex-1 bg-transparent text-base outline-none"
            />
          </label>
        </div>

        <ul className="min-h-[120px] flex-1 overflow-y-auto border-t border-stone-300/70 dark:border-neutral-800">
          {memuat && <li className="p-4 text-sm text-stone-500">Memuat…</li>}
          {!memuat && pesan && <li className="p-4 text-sm text-stone-500">{pesan}</li>}
          {(kata.trim().length >= 3 ? hasil : []).map((l) => (
            <li key={l.id}>
              <button
                onClick={() => onPilih(l)}
                className="min-h-[48px] w-full px-4 text-left text-sm active:bg-stone-200/50 dark:active:bg-stone-900"
              >
                {l.lokasi}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
