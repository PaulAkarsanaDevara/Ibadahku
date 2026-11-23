import { useMemo } from 'react';
import { hitungMundurHariBesar, type HitungMundurHariBesar } from '@/utils/hijri';

function nilai(h: HitungMundurHariBesar) {
  if (h.berlangsung) return { angka: String(h.berlangsung), satuan: 'hari ke-' };
  if (h.sisaHari === 0) return { angka: 'Hari ini', satuan: '' };
  return { angka: String(h.sisaHari), satuan: 'hari lagi' };
}

export default function HariBesarCard() {
  const daftar = useMemo(() => hitungMundurHariBesar(new Date()), []);

  return (
    <div className="mt-3 rounded-md border border-stone-300 px-4 py-3 dark:border-neutral-700">
      <div className="grid grid-cols-3 gap-2 text-center">
        {daftar.map((h) => {
          const { angka, satuan } = nilai(h);
          return (
            <div key={h.nama}>
              <p className="text-xs text-stone-500">
                {h.nama} {h.tahun} H
              </p>
              <p className="mt-1 font-display text-2xl tabular-nums text-brand-700 dark:text-brand-300">
                {angka}
              </p>
              <p className="text-xs text-stone-500">{satuan || ' '}</p>
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-center text-[11px] text-stone-400">
        Perkiraan kalender Umm al-Qura. Penetapan resmi bisa berbeda satu hari.
      </p>
    </div>
  );
}
