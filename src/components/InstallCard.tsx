import { useState } from 'react';
import { Download, X } from 'lucide-react';
import { useInstallPrompt } from '@/services/useInstallPrompt';

const KUNCI = 'installDitutup';

export default function InstallCard() {
  const { terpasang, bisaPasang, petunjukIOS, pasang } = useInstallPrompt();
  const [ditutup, setDitutup] = useState(() => localStorage.getItem(KUNCI) === '1');

  if (terpasang || ditutup || (!bisaPasang && !petunjukIOS)) return null;

  const tutup = () => {
    localStorage.setItem(KUNCI, '1');
    setDitutup(true);
  };

  return (
    <div className="mt-3 flex items-center gap-3 rounded-md border border-stone-300 py-2 pl-4 pr-1 dark:border-neutral-700">
      <Download size={20} strokeWidth={1.5} className="shrink-0 text-brand-600 dark:text-brand-300" />
      <p className="min-w-0 flex-1 text-sm">
        {bisaPasang ? (
          'Pasang aplikasi agar bisa dibuka dari layar utama, juga saat offline.'
        ) : (
          <>Di iPhone: ketuk tombol Bagikan, lalu pilih &ldquo;Tambah ke Layar Utama&rdquo;.</>
        )}
      </p>
      {bisaPasang && (
        <button
          onClick={pasang}
          className="min-h-[44px] shrink-0 rounded-md bg-brand-600 px-4 text-sm text-white"
        >
          Pasang
        </button>
      )}
      <button
        onClick={tutup}
        aria-label="Sembunyikan"
        className="flex h-11 w-11 shrink-0 items-center justify-center text-stone-400"
      >
        <X size={18} />
      </button>
    </div>
  );
}
