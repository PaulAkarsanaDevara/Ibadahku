import { useAppDispatch, useAppSelector } from '@/app/hooks';
import type { Tema } from '@/types';
import ChangelogSetting from './ChangelogSetting';
import LokasiSetting from './LokasiSetting';
import NotifSettings from './NotifSettings';
import PenyimpananSetting from './PenyimpananSetting';
import QariSetting from './QariSetting';
import { setTema } from './settingSlice';

const opsi: { value: Tema; label: string }[] = [
  { value: 'light', label: 'Terang' },
  { value: 'dark', label: 'Gelap' },
  { value: 'system', label: 'Sistem' },
];

export default function SettingPage() {
  const dispatch = useAppDispatch();
  const tema = useAppSelector((s) => s.setting.tema);

  return (
    <section>
      <h1 className="font-display text-2xl sm:text-3xl">Setelan</h1>

      <h2 className="mb-2 mt-6 text-sm text-stone-500">Tema</h2>
      <div className="inline-flex w-full overflow-hidden rounded-md border border-stone-300 sm:w-auto dark:border-neutral-700">
        {opsi.map((o) => (
          <button
            key={o.value}
            onClick={() => dispatch(setTema(o.value))}
            aria-pressed={tema === o.value}
            className={`min-h-[44px] flex-1 px-5 text-sm sm:flex-none ${
              tema === o.value ? 'bg-brand-600 text-white' : 'text-stone-600 dark:text-neutral-300'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>

      <LokasiSetting />
      <QariSetting />
      <NotifSettings />
      <PenyimpananSetting />
      <ChangelogSetting />
    </section>
  );
}
