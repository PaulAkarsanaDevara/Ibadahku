import { Volume2, VolumeX } from 'lucide-react';
import { useAppSelector } from '@/app/hooks';
import { mulaiSiaga, useAdzan } from '@/services/adzan';
import { useInstallPrompt } from '@/services/useInstallPrompt';

export default function AdzanStatusCard() {
  const adzanAktif = useAppSelector((s) => s.setting.adzanAktif);
  const siagaAktif = useAppSelector((s) => s.setting.siagaAktif);
  const { siaga } = useAdzan();
  const { terpasang, bisaPasang, petunjukIOS, pasang } = useInstallPrompt();

  const adaStatus = siagaAktif && siaga !== 'mati';
  const adaAjakan = !terpasang && (bisaPasang || petunjukIOS);
  if (!adzanAktif || (!adaStatus && !adaAjakan)) return null;

  const siap = siaga === 'aktif';
  const Ikon = siap ? Volume2 : VolumeX;

  return (
    <div className="mt-3 divide-y divide-stone-300/70 rounded-md border border-stone-300 px-4 dark:divide-neutral-800 dark:border-neutral-700">
      {adaStatus && (
        <button
          onClick={mulaiSiaga}
          disabled={siap}
          className="flex min-h-[64px] w-full items-center gap-3 py-2 text-left"
        >
          <Ikon
            size={22}
            strokeWidth={1.5}
            className={`shrink-0 ${
              siap ? 'text-brand-600 dark:text-brand-300' : 'text-red-700 dark:text-red-400'
            }`}
          />
          <span role="status" className="min-w-0 flex-1">
            <span className="block text-[15px] font-medium">
              {siap ? 'Adzan otomatis siap' : 'Adzan otomatis belum siap'}
            </span>
            <span className="block text-sm text-stone-500">
              {siap ? 'Jangan tutup Ibadahku.' : 'Ketuk di sini untuk mengaktifkan.'}
            </span>
          </span>
        </button>
      )}
      {adaAjakan && (
        <div className="flex items-center gap-3 py-2">
          <p className="min-w-0 flex-1 text-sm">
            {bisaPasang
              ? 'Pasang aplikasi agar adzan otomatis lebih jarang diblokir.'
              : 'Di iPhone, ketuk Bagikan lalu Tambah ke Layar Utama. Adzan otomatis tetap belum tentu berbunyi.'}
          </p>
          {bisaPasang && (
            <button
              onClick={pasang}
              className="min-h-[44px] shrink-0 rounded-md bg-brand-600 px-4 text-sm text-white"
            >
              Pasang
            </button>
          )}
        </div>
      )}
    </div>
  );
}
