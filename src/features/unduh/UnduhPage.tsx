import { Download, Monitor, Smartphone, type LucideIcon } from 'lucide-react';
import { diApk } from '@/native/platform';
import { lebihBaru, URL_RILIS, useRilisUnduhan, type BerkasUnduh } from './useRilisUnduhan';

const ukuranMb = (b: number) => `${(b / 1024 / 1024).toFixed(1).replace('.', ',')} MB`;
const tanggalId = (iso: string) =>
  new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

interface KartuProps {
  ikon: LucideIcon;
  judul: string;
  berkas: BerkasUnduh | null;
  memuat: boolean;
  tombol: string;
  catatan: string[];
  info?: string;
}

function Kartu({ ikon: Ikon, judul, berkas, memuat, tombol, catatan, info }: KartuProps) {
  return (
    <div className="flex flex-col rounded-md border border-stone-300 p-4 dark:border-neutral-700">
      <div className="flex items-center gap-3">
        <Ikon size={24} strokeWidth={1.5} className="text-brand-600 dark:text-brand-300" />
        <h2 className="font-display text-xl">{judul}</h2>
      </div>

      <p className="mt-2 text-sm text-stone-500">
        {memuat && 'Memeriksa versi terbaru…'}
        {!memuat && berkas && (
          <>
            Versi {berkas.versi} · {ukuranMb(berkas.ukuran)}
            {berkas.tanggal && ` · ${tanggalId(berkas.tanggal)}`}
          </>
        )}
        {!memuat && !berkas && 'Belum ada berkas yang diterbitkan.'}
      </p>
      {info && (
        <p className="mt-1 text-sm font-medium text-brand-700 dark:text-brand-300">{info}</p>
      )}

      {berkas ? (
        <a
          href={berkas.url}
          download
          className="mt-4 flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-brand-600 px-5 text-sm text-white active:opacity-90"
        >
          <Download size={18} strokeWidth={1.75} />
          {tombol}
        </a>
      ) : (
        <a
          href={URL_RILIS}
          className="mt-4 flex min-h-[44px] items-center justify-center rounded-md border border-brand-600 px-5 text-sm text-brand-700 dark:border-brand-300 dark:text-brand-300"
        >
          Lihat halaman rilis
        </a>
      )}

      <ul className="mt-4 list-disc space-y-1 pl-5 text-xs leading-relaxed text-stone-500">
        {catatan.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
    </div>
  );
}

export default function UnduhPage() {
  const { data, gagal, memuat } = useRilisUnduhan();

  const infoAndroid =
    diApk && data?.android
      ? lebihBaru(data.android.versi, __APP_VERSION__)
        ? `Versi baru tersedia. Terpasang: ${__APP_VERSION__}`
        : `Versi terpasang ${__APP_VERSION__} sudah yang terbaru`
      : undefined;

  return (
    <section>
      <h1 className="font-display text-2xl sm:text-3xl">Unduh Ibadahku</h1>
      <p className="mt-2 text-sm text-stone-500">
        Pasang versi aplikasi untuk Android atau Windows. Versi web ini tetap bisa dipakai kapan
        saja dari browser.
      </p>

      {gagal && (
        <p className="mt-4 text-sm text-red-700 dark:text-red-400">
          Daftar rilis tidak bisa dimuat. Periksa koneksi, atau buka{' '}
          <a href={URL_RILIS} className="underline">
            halaman rilis
          </a>{' '}
          langsung.
        </p>
      )}

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Kartu
          ikon={Smartphone}
          judul="Android"
          berkas={data?.android ?? null}
          memuat={memuat}
          tombol="Unduh APK"
          info={infoAndroid}
          catatan={[
            'Notifikasi adzan tetap berbunyi saat aplikasi ditutup, dan ada widget jadwal di layar utama.',
            'Buka berkas yang diunduh, lalu izinkan pemasangan dari sumber ini bila HP menanyakannya.',
            'Pembaruan: unduh versi terbaru dan pasang di atas yang lama. Data Anda tetap aman.',
          ]}
        />
        <Kartu
          ikon={Monitor}
          judul="Windows"
          berkas={data?.windows ?? null}
          memuat={memuat}
          tombol="Unduh installer"
          catatan={[
            'Jalankan installer dan ikuti langkahnya. Aplikasi tersedia di menu Start.',
            'Windows mungkin menampilkan peringatan karena installer belum bertanda tangan digital. Pilih Info lebih lanjut, lalu Tetap jalankan.',
          ]}
        />
      </div>

      <p className="mt-6 text-xs text-stone-500">
        Semua berkas diterbitkan di{' '}
        <a href={URL_RILIS} className="underline">
          halaman rilis resmi
        </a>
        . Unduh hanya dari sana.
      </p>
    </section>
  );
}
