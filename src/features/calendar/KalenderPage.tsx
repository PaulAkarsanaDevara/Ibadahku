import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { addMonths, format, getDaysInMonth, isSameDay, startOfMonth } from 'date-fns';
import { id } from 'date-fns/locale';
import SubNav from '@/components/SubNav';
import { tabSholat } from '@/components/navItems';
import {
  formatHijriah,
  jenisHari,
  keHijriah,
  namaBulanHijriah,
  type JenisHari,
  type TanggalHijriah,
} from '@/utils/hijri';

const NAMA_HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

interface Hari {
  tanggal: Date;
  hijriah: TanggalHijriah;
  jenis: JenisHari;
}

function hariDalamBulan(bulan: Date): Hari[] {
  return Array.from({ length: getDaysInMonth(bulan) }, (_, i) => {
    const tanggal = new Date(bulan.getFullYear(), bulan.getMonth(), i + 1, 12);
    const hijriah = keHijriah(tanggal);
    return { tanggal, hijriah, jenis: jenisHari(tanggal, hijriah) };
  });
}

function rentangHijriah(hari: Hari[]) {
  const awal = hari[0].hijriah;
  const akhir = hari[hari.length - 1].hijriah;
  if (awal.bulan === akhir.bulan) return `${namaBulanHijriah(awal.bulan)} ${awal.tahun} H`;
  const tahun = awal.tahun === akhir.tahun ? `${akhir.tahun} H` : `${awal.tahun}/${akhir.tahun} H`;
  return `${namaBulanHijriah(awal.bulan)} - ${namaBulanHijriah(akhir.bulan)} ${tahun}`;
}

function agendaBulan(hari: Hari[]) {
  const agenda: { kunci: string; tanggal: string; teks: string }[] = [];
  const tgl = (h: Hari) => format(h.tanggal, 'd MMM', { locale: id });
  let i = 0;
  while (i < hari.length) {
    const h = hari[i];
    if (h.jenis.besar) {
      agenda.push({ kunci: `b${i}`, tanggal: tgl(h), teks: h.jenis.besar });
    }
    if (h.jenis.bidh) {
      let j = i;
      while (j + 1 < hari.length && hari[j + 1].jenis.bidh) j++;
      agenda.push({
        kunci: `p${i}`,
        tanggal: i === j ? tgl(h) : `${tgl(h)} - ${tgl(hari[j])}`,
        teks: 'Puasa Ayyamul Bidh',
      });
      i = j;
    }
    i++;
  }
  return agenda;
}

export default function KalenderPage() {
  const now = new Date();
  const [geser, setGeser] = useState(0);
  const [dipilih, setDipilih] = useState<Date>(now);

  const bulan = useMemo(() => addMonths(startOfMonth(new Date()), geser), [geser]);
  const hari = useMemo(() => hariDalamBulan(bulan), [bulan]);
  const agenda = useMemo(() => agendaBulan(hari), [hari]);
  const kosong = bulan.getDay();

  const pilih = hari.find((h) => isSameDay(h.tanggal, dipilih)) ?? null;
  const infoPilih = pilih
    ? [
        pilih.jenis.besar,
        pilih.jenis.ramadhan && pilih.hijriah.hari > 1 ? 'Bulan Ramadhan' : null,
        pilih.jenis.bidh ? 'Puasa Ayyamul Bidh' : null,
        pilih.jenis.senKam ? `Sunnah puasa ${pilih.jenis.senKam}` : null,
      ].filter(Boolean)
    : [];

  const geserBulan = (n: number) => {
    setGeser((g) => g + n);
    setDipilih(addMonths(startOfMonth(now), geser + n));
  };

  return (
    <section>
      <SubNav tabs={tabSholat} />
      <h1 className="font-display text-2xl sm:text-3xl">Kalender Hijriah</h1>

      <div className="mt-4 flex items-center justify-between">
        <button
          onClick={() => geserBulan(-1)}
          aria-label="Bulan sebelumnya"
          className="-ml-2 flex h-11 w-11 items-center justify-center text-stone-500"
        >
          <ChevronLeft size={20} />
        </button>
        <div className="text-center">
          <h2 className="font-display text-lg">{format(bulan, 'MMMM yyyy', { locale: id })}</h2>
          <p className="text-sm text-brand-700 dark:text-brand-300">{rentangHijriah(hari)}</p>
          {geser !== 0 && (
            <button
              onClick={() => {
                setGeser(0);
                setDipilih(now);
              }}
              className="text-xs text-brand-700 dark:text-brand-300"
            >
              Kembali ke bulan ini
            </button>
          )}
        </div>
        <button
          onClick={() => geserBulan(1)}
          aria-label="Bulan berikutnya"
          className="-mr-2 flex h-11 w-11 items-center justify-center text-stone-500"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      <div className="mt-3 grid grid-cols-7 text-center text-xs text-stone-500">
        {NAMA_HARI.map((n, i) => (
          <span key={n} className={`py-2 ${i === 5 ? 'text-brand-700 dark:text-brand-300' : ''}`}>
            {n}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-px overflow-hidden rounded-md border border-stone-300/70 bg-stone-300/70 dark:border-neutral-800 dark:bg-neutral-800">
        {Array.from({ length: kosong }, (_, i) => (
          <span key={`k${i}`} className="bg-paper dark:bg-night" />
        ))}
        {hari.map((h) => {
          const hariIni = isSameDay(h.tanggal, now);
          const terpilih = isSameDay(h.tanggal, dipilih);
          return (
            <button
              key={h.tanggal.getDate()}
              onClick={() => setDipilih(h.tanggal)}
              aria-label={format(h.tanggal, 'EEEE, d MMMM yyyy', { locale: id })}
              aria-current={hariIni ? 'date' : undefined}
              aria-pressed={terpilih}
              className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 py-1 ${
                terpilih
                  ? 'bg-brand-600 text-white'
                  : hariIni
                    ? 'bg-brand-100 font-semibold dark:bg-neutral-900'
                    : 'bg-paper dark:bg-night'
              }`}
            >
              <span className="text-[15px] tabular-nums leading-none">{h.tanggal.getDate()}</span>
              <span
                className={`text-[10px] tabular-nums leading-none ${
                  terpilih ? 'text-white/80' : 'text-stone-500'
                }`}
              >
                {h.hijriah.hari}
              </span>
              <span className="flex h-1.5 items-center gap-0.5">
                {h.jenis.besar && (
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      terpilih ? 'bg-white' : 'bg-brand-600 dark:bg-brand-300'
                    }`}
                  />
                )}
                {(h.jenis.bidh || h.jenis.senKam) && (
                  <span
                    className={`h-1.5 w-1.5 rounded-full border ${
                      terpilih ? 'border-white' : 'border-brand-600 dark:border-brand-300'
                    }`}
                  />
                )}
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-500">
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-600 dark:bg-brand-300" /> Hari besar
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full border border-brand-600 dark:border-brand-300" />{' '}
          Puasa sunnah
        </span>
        <span>Angka kecil: tanggal Hijriah</span>
      </p>

      {pilih && (
        <div className="mt-5 rounded-md border border-stone-300 px-4 py-3 dark:border-neutral-700">
          <p className="text-sm text-stone-500">
            {format(pilih.tanggal, 'EEEE, d MMMM yyyy', { locale: id })}
          </p>
          <p className="font-display text-lg text-brand-700 dark:text-brand-300">
            {formatHijriah(pilih.hijriah)}
          </p>
          <p className="mt-1 text-sm">
            {infoPilih.length > 0 ? infoPilih.join(' · ') : 'Tidak ada hari khusus.'}
          </p>
        </div>
      )}

      <h2 className="mb-2 mt-6 text-sm text-stone-500">Agenda bulan ini</h2>
      {agenda.length > 0 ? (
        <ul className="divide-y divide-stone-300/70 border-y border-stone-300/70 dark:divide-neutral-800 dark:border-neutral-800">
          {agenda.map((a) => (
            <li key={a.kunci} className="flex min-h-[48px] items-center justify-between gap-3">
              <span>{a.teks}</span>
              <span className="shrink-0 text-sm tabular-nums text-stone-500">{a.tanggal}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-stone-500">Tidak ada hari besar atau puasa Ayyamul Bidh.</p>
      )}

      <p className="mt-4 text-xs leading-relaxed text-stone-500">
        Tanggal Hijriah memakai kalender Umm al-Qura. Penetapan resmi pemerintah bisa berbeda satu
        hari.
      </p>
    </section>
  );
}
