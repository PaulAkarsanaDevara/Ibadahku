import { Link } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import type { Tema } from '@/types';
import ChangelogSetting from './ChangelogSetting';
import LokasiSetting from './LokasiSetting';
import NotifSettings from './NotifSettings';
import PenyimpananSetting from './PenyimpananSetting';
import QariSetting from './QariSetting';
import { OPSI_SKALA_TEKS, setSkalaTeks, setTema } from './settingSlice';

const opsi: { value: Tema; label: string }[] = [
  { value: 'light', label: 'Terang' },
  { value: 'sepia', label: 'Sepia' },
  { value: 'dark', label: 'Gelap' },
  { value: 'oled', label: 'Hitam' },
  { value: 'system', label: 'Sistem' },
];

export default function SettingPage() {
  const dispatch = useAppDispatch();
  const tema = useAppSelector((s) => s.setting.tema);
  const skala = useAppSelector((s) => s.setting.skalaTeks);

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

      <h2 className="mb-2 mt-6 text-sm text-stone-500">Ukuran teks</h2>
      <div className="inline-flex w-full overflow-hidden rounded-md border border-stone-300 sm:w-auto dark:border-neutral-700">
        {OPSI_SKALA_TEKS.map((n, i) => (
          <button
            key={n}
            onClick={() => dispatch(setSkalaTeks(n))}
            aria-pressed={skala === n}
            aria-label={`Ukuran teks ${n} persen`}
            className={`min-h-[44px] flex-1 px-5 sm:flex-none ${
              skala === n ? 'bg-brand-600 text-white' : 'text-stone-600 dark:text-neutral-300'
            }`}
            style={{ fontSize: `${12 + i * 2}px` }}
          >
            A
          </button>
        ))}
      </div>
      <p className="mt-1 text-xs text-stone-500">
        Berlaku untuk seluruh aplikasi. Ukuran huruf Arab diatur terpisah di halaman Qur&apos;an.
      </p>

      <LokasiSetting />
      <QariSetting />
      <NotifSettings />
      <PenyimpananSetting />
      <ChangelogSetting />

      <h2 className="mb-2 mt-6 text-sm text-stone-500">Aplikasi</h2>
      <Link
        to="/unduh"
        className="flex min-h-[44px] items-center text-sm text-brand-700 dark:text-brand-300"
      >
        Unduh aplikasi Android dan Windows
      </Link>
    </section>
  );
}
