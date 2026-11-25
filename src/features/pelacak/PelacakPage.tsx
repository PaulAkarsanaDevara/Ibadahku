import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { addDays, format, parseISO, subDays } from 'date-fns';
import { id as bahasaId } from 'date-fns/locale';
import { useAppSelector } from '@/app/hooks';
import SubNav from '@/components/SubNav';
import { tabSholat } from '@/components/navItems';
import { useGetJadwalBulanQuery } from '@/features/prayer/prayerApi';
import { useNow } from '@/features/prayer/useNow';
import { ambilHari, keTanggal, kunciBulan, kunciHari } from '@/utils/time';
import {
  bacaPelacak,
  FARDHU,
  QADHA_MAKS,
  rekapBulan,
  simpanPelacak,
  STATUS,
  totalQadha,
  ubahQadha,
  ubahStatus,
  type Pelacak,
  type Status,
} from './pelacak';
import PengingatPelacak from './PengingatPelacak';

const WARNA: Record<Status, string> = {
  jamaah: 'border-brand-700 bg-brand-700 text-white dark:border-brand-600 dark:bg-brand-600',
  sendiri:
    'border-brand-600 bg-brand-100 text-brand-700 dark:border-brand-300 dark:bg-neutral-800 dark:text-brand-300',
  terlewat: 'border-red-700 bg-red-700 text-white',
};

const GARIS = 'border-stone-300 dark:border-neutral-700';

const tombolTanggal = 'flex h-11 w-11 shrink-0 items-center justify-center disabled:opacity-30';

export default function PelacakPage() {
  const now = useNow(60_000);
  const lokasiId = useAppSelector((s) => s.setting.lokasiId);
  const [data, setData] = useState(bacaPelacak);
  // Kosong berarti hari ini, supaya ikut berganti lewat tengah malam
  const [dipilih, setDipilih] = useState<string | null>(null);
  const { data: bulanJadwal } = useGetJadwalBulanQuery({ lokasiId, bulan: kunciBulan(now) });

  const kunciIni = kunciHari(now);
  const tanggal = dipilih ?? kunciIni;
  const hariIni = tanggal === kunciIni;
  const objTanggal = parseISO(tanggal);
  const jadwal = hariIni ? ambilHari(bulanJadwal, now) : undefined;
  const catatan = data.harian[tanggal] ?? {};
  const seminggu = Array.from({ length: 7 }, (_, i) => subDays(now, 6 - i));
  const rekap = rekapBulan(data, tanggal.slice(0, 7));
  const hutang = totalQadha(data);

  const ubah = (baru: Pelacak) => {
    setData(baru);
    simpanPelacak(baru);
  };
  const pilih = (d: Date) => {
    const kunci = kunciHari(d);
    setDipilih(kunci === kunciIni ? null : kunci);
  };

  return (
    <section>
      <SubNav tabs={tabSholat} />
      <h1 className="font-display text-2xl sm:text-3xl">Pelacak Sholat</h1>
      <p className="mt-1 text-sm text-stone-500">Catatan tersimpan di perangkat ini saja.</p>

      <div className="mt-4 flex items-center justify-between gap-2">
        <button
          aria-label="Hari sebelumnya"
          onClick={() => pilih(subDays(objTanggal, 1))}
          className={`-ml-3 ${tombolTanggal}`}
        >
          <ChevronLeft size={20} />
        </button>
        <p aria-live="polite" className="text-center">
          <span className="block font-display text-lg">
            {hariIni ? 'Hari ini' : format(objTanggal, 'EEEE', { locale: bahasaId })}
          </span>
          <span className="block text-xs text-stone-500">
            {format(objTanggal, 'd MMMM yyyy', { locale: bahasaId })}
          </span>
        </p>
        <button
          aria-label="Hari berikutnya"
          disabled={hariIni}
          onClick={() => pilih(addDays(objTanggal, 1))}
          className={`-mr-3 ${tombolTanggal}`}
        >
          <ChevronRight size={20} />
        </button>
      </div>

      <ul className="mt-2 divide-y divide-stone-300/70 border-y border-stone-300/70 dark:divide-neutral-800 dark:border-neutral-800">
        {FARDHU.map((w) => {
          const jam = jadwal?.[w.key];
          const belumMasuk = jam ? keTanggal(now, jam) > now : false;
          return (
            <li key={w.key} className="py-3 sm:flex sm:items-center sm:justify-between sm:gap-4">
              <p className="flex items-baseline gap-2">
                <span className="text-[15px] font-medium">{w.label}</span>
                {jam && (
                  <span className="text-xs tabular-nums text-stone-500">
                    {jam}
                    {belumMasuk && ' · belum masuk waktu'}
                  </span>
                )}
              </p>
              <div className="mt-2 grid grid-cols-3 gap-2 sm:mt-0 sm:w-80">
                {STATUS.map((s) => {
                  const aktif = catatan[w.key] === s.key;
                  return (
                    <button
                      key={s.key}
                      aria-pressed={aktif}
                      aria-label={`${w.label}: ${s.label}`}
                      disabled={belumMasuk}
                      onClick={() =>
                        ubah(ubahStatus(data, tanggal, w.key, aktif ? undefined : s.key))
                      }
                      className={`min-h-[44px] rounded-md border text-sm disabled:opacity-30 ${
                        aktif ? WARNA[s.key] : GARIS
                      }`}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </li>
          );
        })}
      </ul>

      <h2 className="mb-2 mt-8 font-display text-lg">Tujuh hari terakhir</h2>
      <table className="w-full table-fixed text-center text-xs">
        <thead>
          <tr className="text-stone-500">
            <th className="w-[4.5rem] text-left font-medium">
              <span className="sr-only">Waktu</span>
            </th>
            {seminggu.map((d) => (
              <th key={kunciHari(d)} className="font-medium">
                <button
                  onClick={() => pilih(d)}
                  aria-label={`Buka ${format(d, 'EEEE d MMMM', { locale: bahasaId })}`}
                  aria-current={kunciHari(d) === tanggal ? 'date' : undefined}
                  className={`min-h-[44px] w-full rounded-md leading-tight ${
                    kunciHari(d) === tanggal
                      ? 'bg-brand-100 text-brand-700 dark:bg-neutral-800 dark:text-brand-300'
                      : ''
                  }`}
                >
                  <span className="block">{format(d, 'EEEEEE', { locale: bahasaId })}</span>
                  <span className="block tabular-nums">{format(d, 'd')}</span>
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {FARDHU.map((w) => (
            <tr key={w.key}>
              <th scope="row" className="text-left font-normal">
                {w.label}
              </th>
              {seminggu.map((d) => {
                const status = data.harian[kunciHari(d)]?.[w.key];
                const info = STATUS.find((s) => s.key === status);
                return (
                  <td key={kunciHari(d)} className="py-1">
                    <span
                      className={`mx-auto flex h-6 w-6 items-center justify-center rounded border font-medium ${
                        status ? WARNA[status] : GARIS
                      }`}
                    >
                      <span aria-hidden>{info?.singkat}</span>
                      <span className="sr-only">{info?.label ?? 'Belum dicatat'}</span>
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs text-stone-500">J: jamaah · S: sendiri · T: terlewat</p>

      <h2 className="mb-2 mt-8 font-display text-lg">
        Rekap {format(objTanggal, 'MMMM yyyy', { locale: bahasaId })}
      </h2>
      <dl className="grid grid-cols-3 divide-x divide-stone-300/70 border-y border-stone-300/70 py-3 text-center dark:divide-neutral-800 dark:border-neutral-800">
        {STATUS.map((s) => (
          <div key={s.key} className="flex flex-col-reverse">
            <dt className="text-xs text-stone-500">{s.label}</dt>
            <dd className="font-display text-2xl tabular-nums">{rekap[s.key]}</dd>
          </div>
        ))}
      </dl>

      <h2 className="mb-1 mt-8 font-display text-lg">Qadha</h2>
      <p className="mb-2 text-sm text-stone-500">
        {hutang > 0 ? `${hutang} sholat belum diganti.` : 'Tidak ada sholat yang perlu diganti.'}
      </p>
      <ul className="divide-y divide-stone-300/70 border-y border-stone-300/70 dark:divide-neutral-800 dark:border-neutral-800">
        {FARDHU.map((w) => (
          <li key={w.key} className="flex min-h-[56px] items-center gap-3 py-1">
            <label htmlFor={`qadha-${w.key}`} className="min-w-0 flex-1 text-[15px]">
              {w.label}
            </label>
            <input
              id={`qadha-${w.key}`}
              inputMode="numeric"
              maxLength={String(QADHA_MAKS).length}
              value={data.qadha[w.key]}
              onFocus={(e) => e.target.select()}
              onChange={(e) =>
                ubah(ubahQadha(data, w.key, Number(e.target.value.replace(/\D/g, ''))))
              }
              className={`h-11 w-20 rounded-md border bg-transparent text-center text-base tabular-nums ${GARIS}`}
            />
            <button
              aria-label={`Satu qadha ${w.label} sudah diganti`}
              disabled={data.qadha[w.key] === 0}
              onClick={() => ubah(ubahQadha(data, w.key, data.qadha[w.key] - 1))}
              className={`min-h-[44px] shrink-0 rounded-md border px-3 text-sm disabled:opacity-30 ${GARIS}`}
            >
              Sudah diganti
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs leading-relaxed text-stone-500">
        Menandai Terlewat otomatis menambah hitungan qadha. Setelah menggantinya, ketuk Sudah
        diganti dan biarkan catatan harinya. Untuk hutang lama, ketik jumlahnya langsung di kotak
        angka.
      </p>

      <div className="mt-8">
        <PengingatPelacak />
      </div>
    </section>
  );
}
