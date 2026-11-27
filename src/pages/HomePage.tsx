import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, MapPin } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import AsmaHarian from '@/components/AsmaHarian';
import HariBesarCard from '@/components/HariBesarCard';
import InstallCard from '@/components/InstallCard';
import PelacakCard from '@/components/PelacakCard';
import Welcome from '@/features/onboarding/Welcome';
import { mainNav, pintasan } from '@/components/navItems';
import { getAllSurah, getLastRead, hadisPertamaSetelah, listKitabTersimpan } from '@/db/queries';
import { useJadwal } from '@/features/prayer/useJadwal';
import type { Hadis, KitabHadis, LastRead, Surah } from '@/types';
import { formatHijriah, infoHari, keHijriah } from '@/utils/hijri';
import { formatHitungMundur } from '@/utils/time';

const items = mainNav.slice(1);

function SholatBerikutnya() {
  const { now, lokasiLabel, berikutnya, error, isLoading } = useJadwal();

  return (
    <Link
      to="/sholat"
      className="block rounded-md bg-brand-700 px-5 py-5 text-white active:opacity-90 dark:bg-neutral-900"
    >
      {berikutnya ? (
        <>
          <p className="text-sm text-brand-100">
            Sholat berikutnya{berikutnya.besok && ' (besok)'}
          </p>
          <div className="mt-1 flex items-end justify-between gap-4">
            <p className="font-display text-3xl">
              {berikutnya.label}{' '}
              <span className="tabular-nums">{format(berikutnya.at, 'HH:mm')}</span>
            </p>
            <p className="font-display text-xl tabular-nums text-brand-100">
              {formatHitungMundur(berikutnya.at.getTime() - now.getTime())}
            </p>
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-brand-100">
            <MapPin size={13} strokeWidth={1.75} /> {lokasiLabel}
          </p>
        </>
      ) : (
        <p className="text-sm">
          {isLoading
            ? 'Memuat jadwal sholat…'
            : error
              ? 'Jadwal sholat belum tersedia. Ketuk untuk mencoba lagi.'
              : 'Lihat jadwal sholat'}
        </p>
      )}
    </Link>
  );
}

function LanjutBaca() {
  const [lastRead, setLastRead] = useState<LastRead | null>(null);
  const [surah, setSurah] = useState<Surah | null>(null);

  useEffect(() => {
    let batal = false;
    Promise.all([getLastRead(), getAllSurah()]).then(([l, s]) => {
      if (batal || !l) return;
      setLastRead(l);
      setSurah(s.find((x) => x.id === l.surahId) ?? null);
    });
    return () => {
      batal = true;
    };
  }, []);

  if (!lastRead || !surah) return null;

  return (
    <Link
      to={`/quran/${surah.id}?ayat=${lastRead.nomorAyat}`}
      className="mt-3 flex min-h-[64px] items-center justify-between rounded-md border border-stone-300 px-4 active:bg-stone-200/50 dark:border-neutral-700 dark:active:bg-stone-900"
    >
      <span>
        <span className="block text-xs text-stone-500">Lanjut membaca</span>
        <span className="block font-medium">
          {surah.namaLatin}, ayat {lastRead.nomorAyat}
        </span>
      </span>
      <span className="font-arab text-2xl text-brand-700 dark:text-brand-300" dir="rtl">
        {surah.nama}
      </span>
    </Link>
  );
}

function HadisHarian() {
  const [data, setData] = useState<{ kitab: KitabHadis; hadis: Hadis } | null>(null);

  useEffect(() => {
    let batal = false;
    (async () => {
      const daftar = await listKitabTersimpan();
      if (daftar.length === 0) return;
      const d = new Date();
      const hari = Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
      const kitab = daftar[hari % daftar.length];
      const target = ((hari * 7919) % kitab.jumlah) + 1;
      const hadis =
        (await hadisPertamaSetelah(kitab.id, target)) ?? (await hadisPertamaSetelah(kitab.id, 1));
      if (!batal && hadis) setData({ kitab, hadis });
    })();
    return () => {
      batal = true;
    };
  }, []);

  if (!data) return null;

  return (
    <Link
      to={`/hadis/${data.kitab.id}/${data.hadis.nomor}`}
      className="mt-3 block rounded-md border border-stone-300 px-4 py-3 active:bg-stone-200/50 dark:border-neutral-700 dark:active:bg-stone-900"
    >
      <span className="block text-xs text-stone-500">Hadis hari ini</span>
      <span className="mt-1 line-clamp-4 block text-[15px] leading-relaxed">{data.hadis.indo}</span>
      <span className="mt-2 block text-xs text-brand-700 dark:text-brand-300">
        {data.kitab.nama} No. {data.hadis.nomor}
      </span>
    </Link>
  );
}

function TanggalHariIni() {
  const sekarang = new Date();
  const hijriah = keHijriah(sekarang);
  const info = infoHari(sekarang, hijriah);
  return (
    <div>
      <p className="text-sm text-stone-500">
        {format(sekarang, 'EEEE, d MMMM yyyy', { locale: id })}
      </p>
      <p className="text-sm text-brand-700 dark:text-brand-300">{formatHijriah(hijriah)}</p>
      {info.length > 0 && <p className="mt-1 text-xs text-stone-500">{info.join(' · ')}</p>}
    </div>
  );
}

export default function HomePage() {
  return (
    <>
      <Welcome />
      <section>
        <TanggalHariIni />
        <h1 className="mt-1 font-display text-3xl">Ibadahku</h1>

        <div className="mt-6">
          <SholatBerikutnya />
          <PelacakCard />
          <LanjutBaca />
          <HadisHarian />
          <AsmaHarian />
          <HariBesarCard />
          <InstallCard />
        </div>

        <ul className="mt-8 divide-y divide-stone-300/70 border-y border-stone-300/70 dark:divide-neutral-800 dark:border-neutral-800">
          {items.map(({ to, label, desc, icon: Icon }) => (
            <li key={to}>
              <Link
                to={to}
                className="flex min-h-[64px] items-center gap-4 py-3 active:bg-stone-200/50 dark:active:bg-stone-900"
              >
                <Icon
                  size={22}
                  strokeWidth={1.5}
                  className="shrink-0 text-brand-600 dark:text-brand-300"
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-medium">{label}</span>
                  <span className="block truncate text-sm text-stone-500">{desc}</span>
                </span>
                <ChevronRight size={18} className="shrink-0 text-stone-400" />
              </Link>
            </li>
          ))}
        </ul>

        <h2 className="mb-2 mt-8 text-sm text-stone-500">Pintasan</h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {pintasan.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="flex min-h-[48px] items-center gap-2.5 rounded-md border border-stone-300 px-3 text-sm active:bg-stone-200/50 dark:border-neutral-700 dark:active:bg-stone-900"
            >
              <Icon
                size={18}
                strokeWidth={1.5}
                className="shrink-0 text-brand-600 dark:text-brand-300"
              />
              {label}
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
