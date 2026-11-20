import Pilihan from '@/components/Pilihan';
import { Minus, Plus } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import {
  setFontSizeArab,
  setQari,
  setShowLatin,
  setShowTerjemah,
} from '@/features/setting/settingSlice';
import { QARI } from './qari';

function Toggle({
  label,
  aktif,
  onChange,
}: {
  label: string;
  aktif: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      onClick={() => onChange(!aktif)}
      aria-pressed={aktif}
      className={`min-h-[40px] rounded-md border px-3 text-sm ${
        aktif
          ? 'border-brand-600 bg-brand-600 text-white'
          : 'border-stone-300 text-stone-600 dark:border-neutral-700 dark:text-neutral-300'
      }`}
    >
      {label}
    </button>
  );
}

export default function ReaderSettings({ tanpaQari = false }: { tanpaQari?: boolean }) {
  const dispatch = useAppDispatch();
  const { fontSizeArab, showLatin, showTerjemah, qariId } = useAppSelector((s) => s.setting);

  return (
    <div className="flex flex-wrap items-center gap-2 py-3">
      <div className="flex items-center rounded-md border border-stone-300 dark:border-neutral-700">
        <button
          aria-label="Perkecil huruf Arab"
          onClick={() => dispatch(setFontSizeArab(fontSizeArab - 2))}
          className="flex h-10 w-10 items-center justify-center"
        >
          <Minus size={16} />
        </button>
        <span className="w-8 text-center text-sm tabular-nums">{fontSizeArab}</span>
        <button
          aria-label="Perbesar huruf Arab"
          onClick={() => dispatch(setFontSizeArab(fontSizeArab + 2))}
          className="flex h-10 w-10 items-center justify-center"
        >
          <Plus size={16} />
        </button>
      </div>
      <Toggle label="Latin" aktif={showLatin} onChange={(v) => dispatch(setShowLatin(v))} />
      <Toggle
        label="Terjemah"
        aktif={showTerjemah}
        onChange={(v) => dispatch(setShowTerjemah(v))}
      />
      {!tanpaQari && (
        <Pilihan
          className="min-w-[200px]"
          label="Qari murottal"
          value={qariId}
          onChange={(v) => dispatch(setQari(v))}
          opsi={QARI.map((q) => ({ value: q.id, label: q.nama }))}
        />
      )}
    </div>
  );
}
