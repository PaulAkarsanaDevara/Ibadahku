import { useCallback, useEffect, useState } from 'react';
import { hapusSemuaHadis, listKitabTersimpan } from '@/db/queries';
import { diApk } from '@/native/platform';

interface Info {
  pakai: number;
  kuota: number;
  persisten: boolean | null;
  kitab: number;
}

const ukuran = (b: number) =>
  b >= 1024 * 1024
    ? `${(b / 1024 / 1024).toFixed(1)} MB`
    : `${Math.max(1, Math.round(b / 1024))} KB`;

async function ambilInfo(): Promise<Info | null> {
  if (!navigator.storage?.estimate) return null;
  const [est, persisten, kitab] = await Promise.all([
    navigator.storage.estimate(),
    navigator.storage.persisted?.() ?? Promise.resolve(null),
    listKitabTersimpan().catch(() => []),
  ]);
  return { pakai: est.usage ?? 0, kuota: est.quota ?? 0, persisten, kitab: kitab.length };
}

export default function PenyimpananSetting() {
  const [info, setInfo] = useState<Info | null>(null);
  const [konfirmasi, setKonfirmasi] = useState(false);
  const [pesan, setPesan] = useState<string | null>(null);

  const muat = useCallback(() => {
    ambilInfo()
      .then(setInfo)
      .catch(() => setInfo(null));
  }, []);

  useEffect(() => {
    muat();
  }, [muat]);

  if (!info) return null;

  async function mintaPersisten() {
    const ok = (await navigator.storage.persist?.()) ?? false;
    setPesan(
      ok
        ? 'Penyimpanan dilindungi. Data tidak dihapus otomatis saat ruang HP menipis.'
        : 'Browser belum memberi perlindungan. Biasanya diberikan setelah aplikasi dipasang dan sering dipakai.',
    );
    muat();
  }

  async function hapusHadis() {
    await hapusSemuaHadis();
    setKonfirmasi(false);
    setPesan('Hadis unduhan dihapus. Kitab bisa diunduh lagi dari halaman Hadis.');
    muat();
  }

  return (
    <div>
      <h2 className="mb-2 mt-8 text-sm text-stone-500">Penyimpanan</h2>
      <div className="border-y border-stone-300/70 py-3 dark:border-neutral-800">
        <p className="text-[15px]">
          Dipakai {ukuran(info.pakai)}
          {info.kuota > 0 && <span className="text-stone-500"> dari ± {ukuran(info.kuota)}</span>}
        </p>
        <p className="mt-1 text-sm text-stone-500">
          {diApk
            ? 'Mencakup Al-Qur’an, hadis yang dibuka, dan jadwal.'
            : 'Mencakup Al-Qur’an, hadis unduhan, jadwal, dan file offline. Ukuran ini tidak muncul di info aplikasi Android; lihat di Chrome > Setelan situs.'}
        </p>
      </div>

      {!diApk && info.persisten === false && (
        <button
          onClick={mintaPersisten}
          className="flex min-h-[52px] w-full items-center justify-between border-b border-stone-300/70 text-left active:bg-stone-200/50 dark:border-neutral-800 dark:active:bg-stone-900"
        >
          <span>
            <span className="block">Lindungi data dari penghapusan otomatis</span>
            <span className="block text-sm text-stone-500">
              Cegah browser menghapus data bila ruang menipis
            </span>
          </span>
        </button>
      )}
      {info.persisten === true && (
        <p className="border-b border-stone-300/70 py-3 text-sm text-stone-500 dark:border-neutral-800">
          Data dilindungi dari penghapusan otomatis.
        </p>
      )}

      {info.kitab > 0 &&
        (konfirmasi ? (
          <div className="flex min-h-[52px] items-center justify-between gap-3 border-b border-stone-300/70 py-2 dark:border-neutral-800">
            <span className="text-sm">Hapus {info.kitab} kitab hadis unduhan?</span>
            <span className="flex gap-2">
              <button
                onClick={() => setKonfirmasi(false)}
                className="min-h-[44px] rounded-md border border-stone-300 px-4 text-sm dark:border-neutral-700"
              >
                Batal
              </button>
              <button
                onClick={hapusHadis}
                className="min-h-[44px] rounded-md bg-red-700 px-4 text-sm text-white"
              >
                Hapus
              </button>
            </span>
          </div>
        ) : (
          <button
            onClick={() => setKonfirmasi(true)}
            className="flex min-h-[52px] w-full items-center justify-between border-b border-stone-300/70 text-left text-red-700 active:bg-stone-200/50 dark:border-neutral-800 dark:text-red-400 dark:active:bg-stone-900"
          >
            <span>Hapus hadis unduhan ({info.kitab} kitab)</span>
          </button>
        ))}

      {pesan && (
        <p role="status" className="mt-2 text-sm text-stone-500">
          {pesan}
        </p>
      )}
    </div>
  );
}
