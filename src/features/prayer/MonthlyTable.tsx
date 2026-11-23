import type { JadwalBulan } from '@/types';
import { KOLOM_JADWAL } from '@/utils/time';

interface Props {
  data: JadwalBulan;
  hariIni: string;
}

export default function MonthlyTable({ data, hariIni }: Props) {
  const baris = Object.entries(data).sort(([a], [b]) => a.localeCompare(b));

  return (
    <div className="overflow-x-auto rounded-md border border-stone-300/70 dark:border-neutral-800">
      <table className="w-full min-w-[480px] text-center text-sm tabular-nums">
        <thead className="bg-stone-200/50 text-xs text-stone-500 dark:bg-neutral-900">
          <tr>
            <th className="px-3 py-2 text-left font-medium">Tgl</th>
            {KOLOM_JADWAL.map((w) => (
              <th key={w.key} className="px-2 py-2 font-medium">
                {w.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-300/60 dark:divide-neutral-800">
          {baris.map(([tgl, j]) => {
            const aktif = tgl === hariIni;
            return (
              <tr
                key={tgl}
                aria-current={aktif ? 'date' : undefined}
                className={aktif ? 'bg-brand-100 font-semibold dark:bg-neutral-900' : undefined}
              >
                <td className="px-3 py-2 text-left">{Number(tgl.slice(8))}</td>
                {KOLOM_JADWAL.map((w) => (
                  <td key={w.key} className="px-2 py-2">
                    {j[w.key]}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
