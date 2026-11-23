import { useState } from 'react';
import { Play } from 'lucide-react';
import { useAppSelector } from '@/app/hooks';
import Sheet from '@/components/Sheet';
import type { Surah } from '@/types';
import { mulaiPlaylist, type UlangPlaylist } from './audioStore';

interface Props {
  surah: Surah[];
  onTutup: () => void;
}

const PRESET: { label: string; ids: (s: Surah[]) => number[] }[] = [
  { label: 'Juz 30 (An-Naba’ sampai An-Nas)', ids: (s) => rentang(s, 78, 114) },
  { label: 'Pilihan: Yasin, Ar-Rahman, Al-Waqi’ah, Al-Mulk', ids: () => [36, 55, 56, 67] },
  { label: 'Al-Baqarah sampai An-Nisa’', ids: (s) => rentang(s, 2, 4) },
  { label: 'Seluruh Al-Qur’an (114 surah)', ids: (s) => rentang(s, 1, 114) },
];

const OPSI_ULANG: { id: UlangPlaylist; label: string }[] = [
  { id: 'tidak', label: 'Tidak ulang' },
  { id: 'surah', label: 'Ulang surah' },
  { id: 'semua', label: 'Ulang playlist' },
];

function rentang(s: Surah[], dari: number, sampai: number) {
  return s.filter((x) => x.id >= dari && x.id <= sampai).map((x) => x.id);
}

const selectClass =
  'min-h-[44px] w-full rounded-md border border-stone-300 bg-transparent px-3 text-sm dark:border-neutral-700 dark:bg-night';

export default function PlaylistSheet({ surah, onTutup }: Props) {
  const qariId = useAppSelector((s) => s.setting.qariId);
  const [dari, setDari] = useState(78);
  const [sampai, setSampai] = useState(114);
  const [ulang, setUlang] = useState<UlangPlaylist>('tidak');
  const [acak, setAcak] = useState(false);

  function putar(ids: number[]) {
    const pilih = ids
      .map((id) => surah.find((s) => s.id === id))
      .filter((s): s is Surah => Boolean(s))
      .map((s) => ({ surahId: s.id, namaSurah: s.namaLatin, jumlahAyat: s.jumlahAyat }));
    mulaiPlaylist(pilih, qariId, { ulang, acak });
    onTutup();
  }

  const salah = dari > sampai;

  return (
    <Sheet judul="Playlist murottal" onTutup={onTutup}>
      <p className="text-sm text-stone-500">
        Putar beberapa surah berurutan, ayat demi ayat, dengan qari pilihan Anda di Setelan.
      </p>

      <h3 className="mb-2 mt-5 text-sm font-medium">Pilihan cepat</h3>
      <ul className="divide-y divide-stone-300/70 border-y border-stone-300/70 dark:divide-neutral-800 dark:border-neutral-800">
        {PRESET.map((p) => (
          <li key={p.label}>
            <button
              onClick={() => putar(p.ids(surah))}
              className="flex min-h-[52px] w-full items-center justify-between gap-3 text-left text-[15px] active:bg-stone-200/50 dark:active:bg-stone-900"
            >
              {p.label}
              <Play size={16} strokeWidth={1.75} className="shrink-0 text-brand-700" />
            </button>
          </li>
        ))}
      </ul>

      <h3 className="mb-2 mt-5 text-sm font-medium">Atur sendiri</h3>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-xs text-stone-500">
          Dari surah
          <select
            className={`${selectClass} mt-1`}
            value={dari}
            onChange={(e) => setDari(Number(e.target.value))}
          >
            {surah.map((s) => (
              <option key={s.id} value={s.id}>
                {s.id}. {s.namaLatin}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-xs text-stone-500">
          Sampai surah
          <select
            className={`${selectClass} mt-1`}
            value={sampai}
            onChange={(e) => setSampai(Number(e.target.value))}
          >
            {surah.map((s) => (
              <option key={s.id} value={s.id}>
                {s.id}. {s.namaLatin}
              </option>
            ))}
          </select>
        </label>
      </div>
      {salah && (
        <p className="mt-2 text-sm text-red-700 dark:text-red-400">
          Surah awal harus lebih kecil dari surah akhir.
        </p>
      )}

      <div
        role="group"
        aria-label="Pengulangan"
        className="mt-4 inline-flex w-full overflow-hidden rounded-md border border-stone-300 dark:border-neutral-700"
      >
        {OPSI_ULANG.map((o) => (
          <button
            key={o.id}
            onClick={() => setUlang(o.id)}
            aria-pressed={ulang === o.id}
            className={`min-h-[44px] flex-1 px-2 text-sm ${
              ulang === o.id ? 'bg-brand-600 text-white' : 'text-stone-600 dark:text-neutral-300'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
      <label className="mt-3 flex min-h-[44px] items-center gap-3 text-[15px]">
        <input
          type="checkbox"
          checked={acak}
          onChange={(e) => setAcak(e.target.checked)}
          className="h-5 w-5 accent-brand-600"
        />
        Acak urutan surah
      </label>

      <button
        onClick={() => putar(rentang(surah, dari, sampai))}
        disabled={salah}
        className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md bg-brand-600 text-sm text-white disabled:opacity-40"
      >
        <Play size={16} strokeWidth={2} /> Putar
      </button>
      <p className="mt-3 text-xs leading-relaxed text-stone-500">
        Audio diputar per ayat dan butuh internet. Untuk berhenti otomatis, pakai timer tidur di
        pemutar.
      </p>
    </Sheet>
  );
}
