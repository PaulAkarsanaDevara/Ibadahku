import { useAppDispatch, useAppSelector } from '@/app/hooks';
import Switch from '@/components/Switch';
import { mulaiSiaga, useAdzan } from '@/services/adzan';
import { setSiagaAktif, setSiagaLayar } from './settingSlice';

const LANGKAH = [
  'Unduh berkas adzan lewat tombol di bawah.',
  'Dengan pengelola berkas, pindahkan adzan.mp3 dari folder Download ke folder Notifications.',
  'Saat notifikasi Ibadahku muncul, tekan lama lalu buka pengaturannya dan pilih kategori notifikasinya.',
  'Buka Suara, lalu pilih adzan.',
];

export default function AdzanLatarSettings() {
  const dispatch = useAppDispatch();
  const adzanAktif = useAppSelector((s) => s.setting.adzanAktif);
  const siagaAktif = useAppSelector((s) => s.setting.siagaAktif);
  const siagaLayar = useAppSelector((s) => s.setting.siagaLayar);
  const { siaga } = useAdzan();

  function ubahSiaga(aktif: boolean) {
    // Dipanggil langsung dari ketukan agar browser mengizinkan audio
    if (aktif) mulaiSiaga();
    dispatch(setSiagaAktif(aktif));
  }

  return (
    <>
      {adzanAktif && (
        <>
          <h3 className="mb-1 mt-6 text-sm text-stone-500">Adzan di latar belakang</h3>
          <div className="flex min-h-[56px] items-center justify-between gap-3 border-y border-stone-300/70 py-1 dark:border-neutral-800">
            <span className="min-w-0">
              <span className="block text-[15px]">Mode siaga adzan</span>
              <span className="block text-xs text-stone-500">
                Adzan tetap berbunyi saat Anda membuka aplikasi lain atau layar terkunci
              </span>
            </span>
            <Switch aktif={siagaAktif} label="Mode siaga adzan" onChange={ubahSiaga} />
          </div>
          {siagaAktif && (
            <>
              <div className="flex min-h-[56px] items-center justify-between gap-3 border-b border-stone-300/70 py-1 pl-4 dark:border-neutral-800">
                <span className="min-w-0">
                  <span className="block text-[15px]">Layar tetap menyala</span>
                  <span className="block text-xs text-stone-500">
                    Paling andal, cocok bila HP sedang diisi daya
                  </span>
                </span>
                <Switch
                  aktif={siagaLayar}
                  label="Layar tetap menyala"
                  onChange={(v) => dispatch(setSiagaLayar(v))}
                />
              </div>
              <p role="status" className="mt-2 text-sm">
                {siaga === 'aktif' ? (
                  <span className="text-brand-700 dark:text-brand-300">Siaga aktif.</span>
                ) : (
                  <span className="text-red-700 dark:text-red-400">
                    Siaga belum berjalan. Ketuk di mana saja untuk menyambungkan.
                  </span>
                )}
              </p>
            </>
          )}
          <p className="mt-1 text-xs leading-relaxed text-stone-500">
            Jangan tutup aplikasi dari daftar aplikasi terbaru. Mode ini memakai baterai lebih
            banyak, dapat menghentikan musik dari aplikasi lain, dan terputus bila aplikasi lain
            memutar suara atau penghemat baterai mematikannya. Di iPhone hasilnya tidak dapat
            diandalkan.
          </p>
        </>
      )}

      <details className="mt-4 border-y border-stone-300/70 dark:border-neutral-800">
        <summary className="flex min-h-[52px] cursor-pointer items-center text-[15px]">
          Nada notifikasi adzan (Android)
        </summary>
        <div className="pb-3 text-sm leading-relaxed text-stone-600 dark:text-neutral-400">
          <p>
            Agar notifikasi berbunyi adzan meski aplikasi ditutup, ganti nada notifikasinya di
            pengaturan HP. Tidak semua HP menyediakan pilihan ini.
          </p>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            {LANGKAH.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ol>
          <p className="mt-2">
            Semua notifikasi dalam kategori tersebut akan memakai nada yang sama, termasuk pengingat
            lain. Panjang adzan yang terdengar bergantung pada HP.
          </p>
          <a
            href="/audio/adzan.mp3"
            download="adzan.mp3"
            className="mt-1 flex min-h-[44px] items-center text-brand-700 dark:text-brand-300"
          >
            Unduh adzan.mp3
          </a>
          <p className="text-xs text-stone-500">
            Suara oleh Aaqib Azeez, Wikimedia Commons, lisensi CC BY-SA 4.0.
          </p>
        </div>
      </details>
    </>
  );
}
