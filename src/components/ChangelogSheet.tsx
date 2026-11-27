import { useMemo } from 'react';
import Sheet from '@/components/Sheet';
import changelogMd from '../../CHANGELOG.md?raw';

interface Bagian {
  judul: string;
  butir: string[];
}
interface Rilis {
  versi: string;
  tanggal: string | null;
  catatan: string | null;
  bagian: Bagian[];
}

function parse(md: string): Rilis[] {
  const hasil: Rilis[] = [];
  let rilis: Rilis | null = null;
  let bagian: Bagian | null = null;

  for (const baris of md.split(/\r?\n/)) {
    const h2 = baris.match(/^## \[(.+?)\](?:\s*-\s*(.+))?$/);
    if (h2) {
      rilis = { versi: h2[1], tanggal: h2[2] ?? null, catatan: null, bagian: [] };
      hasil.push(rilis);
      bagian = null;
      continue;
    }
    if (!rilis) continue;
    const h3 = baris.match(/^### (.+)$/);
    if (h3) {
      bagian = { judul: h3[1], butir: [] };
      rilis.bagian.push(bagian);
    } else if (baris.startsWith('- ') && bagian) {
      bagian.butir.push(baris.slice(2));
    } else if (baris.trim() && !bagian) {
      rilis.catatan = baris.trim();
    }
  }
  return hasil;
}

const bersihkan = (s: string) => s.replace(/`/g, '');
const adalahVersi = (v: string) => /^\d/.test(v);

export function useVersiTerbaru() {
  return useMemo(() => parse(changelogMd).find((r) => adalahVersi(r.versi))?.versi ?? null, []);
}

const bandingkan = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true });

// Tanpa versi awal, hanya rilis yang sedang dipakai yang diambil
export function useRilisBaru(sejak: string, sampai: string) {
  return useMemo(
    () =>
      parse(changelogMd).filter(
        (r) =>
          adalahVersi(r.versi) &&
          bandingkan(r.versi, sampai) <= 0 &&
          (sejak ? bandingkan(r.versi, sejak) > 0 : r.versi === sampai),
      ),
    [sejak, sampai],
  );
}

export function DaftarRilis({ rilis }: { rilis: Rilis[] }) {
  return (
    <div className="space-y-6">
      {rilis.map((r) => (
        <article key={r.versi}>
          <h3 className="font-display text-base">
            {adalahVersi(r.versi) ? `Versi ${r.versi}` : r.versi}
            {r.tanggal && <span className="ml-2 text-sm text-stone-500">{r.tanggal}</span>}
          </h3>
          {r.catatan && <p className="mt-1 text-sm text-stone-500">{r.catatan}</p>}
          {r.bagian.map((b) => (
            <div key={b.judul} className="mt-3">
              <h4 className="text-sm font-medium text-brand-700 dark:text-brand-300">{b.judul}</h4>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
                {b.butir.map((t) => (
                  <li key={t}>{bersihkan(t)}</li>
                ))}
              </ul>
            </div>
          ))}
        </article>
      ))}
    </div>
  );
}

export default function ChangelogSheet({ onTutup }: { onTutup: () => void }) {
  const rilis = useMemo(() => parse(changelogMd), []);

  return (
    <Sheet judul="Riwayat perubahan" onTutup={onTutup}>
      <DaftarRilis rilis={rilis} />
    </Sheet>
  );
}
