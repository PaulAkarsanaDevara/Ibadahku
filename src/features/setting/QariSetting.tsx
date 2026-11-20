import { Check } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { QARI } from '@/features/quran/qari';
import { setQari } from './settingSlice';

export default function QariSetting() {
  const dispatch = useAppDispatch();
  const qariId = useAppSelector((s) => s.setting.qariId);

  return (
    <div>
      <h2 className="mb-2 mt-8 text-sm text-stone-500">Qari murottal</h2>
      <ul
        role="radiogroup"
        aria-label="Qari murottal"
        className="divide-y divide-stone-300/70 border-y border-stone-300/70 dark:divide-neutral-800 dark:border-neutral-800"
      >
        {QARI.map((q) => {
          const aktif = q.id === qariId;
          return (
            <li key={q.id}>
              <button
                role="radio"
                aria-checked={aktif}
                onClick={() => dispatch(setQari(q.id))}
                className={`flex min-h-[52px] w-full items-center justify-between text-left active:bg-stone-200/50 dark:active:bg-stone-900 ${
                  aktif ? 'font-medium text-brand-700 dark:text-brand-300' : ''
                }`}
              >
                {q.nama}
                {aktif && <Check size={18} strokeWidth={2} />}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
