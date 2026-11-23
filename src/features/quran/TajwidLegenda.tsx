import Sheet from '@/components/Sheet';
import { ATURAN_TAJWID } from './tajwid';

export default function TajwidLegenda({ onTutup }: { onTutup: () => void }) {
  return (
    <Sheet judul="Keterangan warna tajwid" onTutup={onTutup}>
      <ul className="space-y-3">
        {ATURAN_TAJWID.map((r, i) => (
          <li key={r.id} className="flex items-start gap-3">
            <span
              dir="rtl"
              lang="ar"
              className={`tj-${i} w-8 shrink-0 text-center font-arab text-2xl leading-none`}
              aria-hidden
            >
              ●
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-medium">{r.nama}</span>
              <span className="block text-sm text-stone-500">{r.keterangan}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs leading-relaxed text-stone-500">
        Mode tajwid memakai teks mushaf Utsmani (Tanzil) dengan penandaan dari proyek quran-tajweed,
        sehingga penulisannya sedikit berbeda dari teks Arab biasa di aplikasi. Penandaan dibuat
        dengan perangkat lunak, jadi belum menggantikan bimbingan guru tajwid.
      </p>
    </Sheet>
  );
}
