import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Minus, Plus } from 'lucide-react';
import { differenceInCalendarDays, format, isSameDay } from 'date-fns';
import { id as bahasaId } from 'date-fns/locale';
import { useAppSelector } from '@/app/hooks';
import { getLastRead } from '@/db/queries';
import { juzDari } from '@/features/quran/mushaf';
import EmptyState from '@/components/EmptyState';
import Loader from '@/components/Loader';
import SubNav from '@/components/SubNav';
import { tabSholat } from '@/components/navItems';
import { useGetJadwalBulanQuery } from '@/features/prayer/prayerApi';
import { useNow } from '@/features/prayer/useNow';
import type { LastRead } from '@/types';
import { kunciBulan, kunciHari } from '@/utils/time';
import { bacaCatatan, cariRamadhan, JUZ_TOTAL, simpanCatatan, type Catatan } from './ramadhan';

function Centang({
  aktif,
  disabled,
  label,
  onClick,
}: {
  aktif: boolean;
  disabled: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      aria-label={label}
      aria-pressed={aktif}
      disabled={disabled}
      onClick={onClick}
      className="mx-auto flex h-11 w-11 items-center justify-center disabled:opacity-30"
    >
      <span
        className={`flex h-6 w-6 items-center justify-center rounded border ${
          aktif
            ? 'border-brand-600 bg-brand-600 text-white'
            : 'border-stone-400 dark:border-neutral-600'
        }`}
      >
        {aktif && <Check size={16} strokeWidth={3} />}
      </span>
    </button>
  );
}

export default function RamadhanPage() {
  const now = useNow(60_000);
  const { lokasiId, lokasiNama } = useAppSelector((s) => s.setting);
  const info = useMemo(() => cariRamadhan(now), [now]);

  const awal = info?.hari[0].tanggal;
  const akhir = info?.hari[info.hari.length - 1].tanggal;
  const bulanAwal = awal ? kunciBulan(awal) : '';
  const bulanAkhir = akhir ? kunciBulan(akhir) : '';
  const a = useGetJadwalBulanQuery({ lokasiId, bulan: bulanAwal }, { skip: !info });
  const b = useGetJadwalBulanQuery(
    { lokasiId, bulan: bulanAkhir },
    { skip: !info || bulanAkhir === bulanAwal },
  );

  const tahun = info?.tahun;
  const [lastRead, setLastRead] = useState<LastRead | null>(null);
  useEffect(() => {
    getLastRead().then((l) => setLastRead(l ?? null));
  }, []);
  const [disimpan, setDisimpan] = useState<{ tahun: number; c: Catatan } | null>(null);
  const catatan = disimpan && disimpan.tahun === tahun ? disimpan.c : bacaCatatan(tahun ?? 0);

  if (!info || !awal || !akhir) {
    return (
      <section>
        <SubNav tabs={tabSholat} />
        <EmptyState title="Tanggal Ramadhan belum bisa dihitung" />
      </section>
    );
  }

  const ubah = (c: Catatan) => {
    setDisimpan({ tahun: info.tahun, c });
    simpanCatatan(info.tahun, c);
  };
  const toggle = (jenis: 'puasa' | 'tarawih', ke: number) => {
    const daftar = catatan[jenis];
    ubah({
      ...catatan,
      [jenis]: daftar.includes(ke) ? daftar.filter((x) => x !== ke) : [...daftar, ke],
    });
  };

  const sisa = differenceInCalendarDays(awal, now);
  const sedang = sisa <= 0 && differenceInCalendarDays(now, akhir) <= 0;
  const keHariIni = sedang ? Math.min(info.hari.length, 1 - sisa) : 0;
  const status = sedang
    ? `Hari ke-${keHariIni} dari ${info.hari.length}`
    : sisa > 0
      ? `${sisa} hari lagi, perkiraan mulai ${format(awal, 'd MMMM yyyy', { locale: bahasaId })}`
      : 'Perkiraan Ramadhan sudah selesai';

  const jadwal = { ...(a.data ?? {}), ...(b.data ?? {}) };
  const memuat = a.isLoading || b.isLoading;
  const gagal = !memuat && Object.keys(jadwal).length === 0;

  const totalJuz = catatan.targetKhatam * JUZ_TOTAL;
  const juzPerHari = totalJuz / info.hari.length;
  const targetJuz = Math.min(totalJuz, Math.ceil(juzPerHari * keHariIni));
  const selisih = catatan.juz - targetJuz;

  return (
    <section>
      <SubNav tabs={tabSholat} />
      <h1 className="font-display text-2xl sm:text-3xl">Ramadhan {info.tahun} H</h1>
      <p className="mt-1 text-sm text-stone-500">{status}</p>
      <p className="mt-1 text-xs text-stone-500">
        Perkiraan kalender Umm al-Qura. Penetapan resmi pemerintah bisa berbeda satu hari.
      </p>

      <h2 className="mb-1 mt-8 font-display text-lg">Jadwal imsakiyah dan catatan</h2>
      <p className="mb-2 text-sm text-stone-500">{lokasiNama}</p>
      {memuat ? (
        <Loader />
      ) : gagal ? (
        <EmptyState
          title="Jadwal belum bisa dimuat"
          description="Jadwal bulan Ramadhan perlu internet untuk pertama kali."
          onRetry={() => {
            void a.refetch();
            void b.refetch();
          }}
        />
      ) : (
        <div className="overflow-x-auto rounded-md border border-stone-300/70 dark:border-neutral-800">
          <table className="w-full min-w-[520px] text-center text-sm tabular-nums">
            <thead className="bg-stone-200/50 text-xs text-stone-500 dark:bg-neutral-900">
              <tr>
                <th className="px-3 py-2 text-left font-medium">Hari</th>
                <th className="px-2 py-2 font-medium">Imsak</th>
                <th className="px-2 py-2 font-medium">Subuh</th>
                <th className="px-2 py-2 font-medium">Maghrib</th>
                <th className="px-2 py-2 font-medium">Puasa</th>
                <th className="px-2 py-2 font-medium">Tarawih</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-300/60 dark:divide-neutral-800">
              {info.hari.map(({ ke, tanggal }) => {
                const j = jadwal[kunciHari(tanggal)];
                const hariIni = isSameDay(tanggal, now);
                const mendatang = differenceInCalendarDays(tanggal, now) > 0;
                return (
                  <tr
                    key={ke}
                    aria-current={hariIni ? 'date' : undefined}
                    className={
                      hariIni ? 'bg-brand-100 font-semibold dark:bg-neutral-900' : undefined
                    }
                  >
                    <td className="px-3 py-1 text-left">
                      <span className="block">{ke}</span>
                      <span className="block text-xs font-normal text-stone-500">
                        {format(tanggal, 'EEE d MMM', { locale: bahasaId })}
                      </span>
                    </td>
                    <td className="px-2">{j?.imsak ?? '-'}</td>
                    <td className="px-2">{j?.subuh ?? '-'}</td>
                    <td className="px-2">{j?.maghrib ?? '-'}</td>
                    <td>
                      <Centang
                        aktif={catatan.puasa.includes(ke)}
                        disabled={mendatang}
                        label={`Puasa hari ke-${ke}`}
                        onClick={() => toggle('puasa', ke)}
                      />
                    </td>
                    <td>
                      <Centang
                        aktif={catatan.tarawih.includes(ke)}
                        disabled={mendatang}
                        label={`Tarawih malam ke-${ke}`}
                        onClick={() => toggle('tarawih', ke)}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-2 text-sm text-stone-500">
        Puasa {catatan.puasa.length} hari · Tarawih {catatan.tarawih.length} malam. Catatan
        tersimpan di perangkat ini.
      </p>

      <h2 className="mb-2 mt-8 font-display text-lg">Perencana khatam</h2>
      <div className="flex items-center justify-between gap-3">
        <span className="text-[15px]">Target khatam</span>
        <span className="flex items-center gap-1">
          <button
            aria-label="Kurangi target khatam"
            disabled={catatan.targetKhatam <= 1}
            onClick={() => ubah({ ...catatan, targetKhatam: catatan.targetKhatam - 1 })}
            className="flex h-11 w-11 items-center justify-center disabled:opacity-30"
          >
            <Minus size={18} />
          </button>
          <span className="w-16 text-center tabular-nums">{catatan.targetKhatam} kali</span>
          <button
            aria-label="Tambah target khatam"
            disabled={catatan.targetKhatam >= 5}
            onClick={() => ubah({ ...catatan, targetKhatam: catatan.targetKhatam + 1 })}
            className="flex h-11 w-11 items-center justify-center disabled:opacity-30"
          >
            <Plus size={18} />
          </button>
        </span>
      </div>
      <p className="text-sm text-stone-500">
        {juzPerHari % 1 === 0 ? juzPerHari : juzPerHari.toFixed(1)} juz per hari selama{' '}
        {info.hari.length} hari.
      </p>

      <div className="mt-4 flex items-center justify-between gap-3">
        <span className="text-[15px]">
          Sudah dibaca <span className="tabular-nums">{catatan.juz}</span> dari {totalJuz} juz
        </span>
        <span className="flex items-center gap-1">
          <button
            aria-label="Kurangi juz dibaca"
            disabled={catatan.juz <= 0}
            onClick={() => ubah({ ...catatan, juz: catatan.juz - 1 })}
            className="flex h-11 w-11 items-center justify-center rounded-md border border-stone-300 disabled:opacity-30 dark:border-neutral-700"
          >
            <Minus size={18} />
          </button>
          <button
            aria-label="Tambah juz dibaca"
            disabled={catatan.juz >= totalJuz}
            onClick={() => ubah({ ...catatan, juz: catatan.juz + 1 })}
            className="flex h-11 w-11 items-center justify-center rounded-md bg-brand-600 text-white disabled:opacity-30"
          >
            <Plus size={18} />
          </button>
        </span>
      </div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={totalJuz}
        aria-valuenow={catatan.juz}
        className="mt-3 h-2 overflow-hidden rounded-full bg-stone-200 dark:bg-neutral-800"
      >
        <div
          className="h-full bg-brand-600"
          style={{ width: `${Math.min(100, (catatan.juz / totalJuz) * 100)}%` }}
        />
      </div>
      {sedang && (
        <p className="mt-2 text-sm text-stone-500">
          {catatan.juz >= totalJuz
            ? 'Target khatam tercapai. Alhamdulillah.'
            : selisih >= 0
              ? `Sesuai target. Hari ini seharusnya sudah ${targetJuz} juz.`
              : `Tertinggal ${-selisih} juz dari target hari ini (${targetJuz} juz).`}
        </p>
      )}
      {lastRead && catatan.juz < totalJuz && (
        <button
          onClick={() => {
            const selesai = juzDari(lastRead.surahId, lastRead.nomorAyat) - 1;
            const ronde = Math.min(Math.floor(catatan.juz / JUZ_TOTAL), catatan.targetKhatam - 1);
            ubah({ ...catatan, juz: ronde * JUZ_TOTAL + selesai });
          }}
          className="mt-3 min-h-[44px] rounded-md border border-stone-300 px-4 text-sm dark:border-neutral-700"
        >
          Samakan dengan bacaan terakhir (Juz {juzDari(lastRead.surahId, lastRead.nomorAyat)})
        </button>
      )}
      <Link
        to="/quran"
        className="mt-3 inline-flex min-h-[44px] items-center text-sm text-brand-700 dark:text-brand-300"
      >
        Buka Al-Qur&apos;an
      </Link>
    </section>
  );
}
