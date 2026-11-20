import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronLeft, Search } from 'lucide-react';
import EmptyState from '@/components/EmptyState';
import Loader from '@/components/Loader';
import Sorot from '@/components/Sorot';
import { ambilHadis, listKitabTersimpan } from '@/db/queries';
import { unduhKitab, type FaseUnduh } from '@/db/seedHadis';
import type { Hadis, KitabHadis } from '@/types';
import { useSeo } from '@/lib/seo';
import { cariKitab, type InfoKitab } from './kitab';

export default function HadithListPage() {
  const kitab = cariKitab(useParams().kitabId);
  if (!kitab) return <EmptyState title="Kitab tidak ditemukan" />;
  return <Halaman key={kitab.id} kitab={kitab} />;
}

function Halaman({ kitab }: { kitab: InfoKitab }) {
  useSeo({
    title: kitab.nama,
    description: `Baca hadis ${kitab.nama} dengan teks Arab dan terjemah Indonesia, bisa dicari dan dibaca tanpa internet.`,
  });
  const [info, setInfo] = useState<KitabHadis | null | undefined>(undefined);

  useEffect(() => {
    let batal = false;
    listKitabTersimpan().then((l) => !batal && setInfo(l.find((k) => k.id === kitab.id) ?? null));
    return () => {
      batal = true;
    };
  }, [kitab.id]);

  return (
    <section>
      <Link
        to="/hadis"
        className="-ml-2 inline-flex min-h-[44px] items-center gap-1 px-2 text-sm text-stone-500"
      >
        <ChevronLeft size={16} /> Daftar kitab
      </Link>
      <h1 className="font-display text-2xl sm:text-3xl">{kitab.nama}</h1>

      {info === undefined && <Loader />}
      {info === null && <Unduh kitab={kitab} onSelesai={setInfo} />}
      {info && <Daftar kitab={kitab} jumlah={info.jumlah} />}
    </section>
  );
}

function Unduh({ kitab, onSelesai }: { kitab: InfoKitab; onSelesai: (k: KitabHadis) => void }) {
  const [progress, setProgress] = useState<{ fase: FaseUnduh; persen: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function mulai() {
    setError(null);
    try {
      await unduhKitab(kitab, (fase, persen) => setProgress({ fase, persen }));
      const l = await listKitabTersimpan();
      const ditemukan = l.find((k) => k.id === kitab.id);
      if (ditemukan) onSelesai(ditemukan);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal mengunduh kitab');
      setProgress(null);
    }
  }

  const sibuk = progress !== null;

  return (
    <div className="mt-8 max-w-sm">
      <p className="text-sm text-stone-500">
        Kitab ini belum ada di perangkat. Unduh sekali ({kitab.ukuran}), setelah itu bisa dibaca
        tanpa internet.
      </p>

      {sibuk && (
        <div className="mt-5">
          <div
            role="progressbar"
            aria-valuenow={progress.fase === 'simpan' ? progress.persen : undefined}
            className="h-1.5 overflow-hidden rounded-full bg-stone-300/70 dark:bg-neutral-900"
          >
            <div
              className={`h-full bg-brand-600 transition-[width] ${
                progress.fase === 'unduh' ? 'w-1/3 animate-pulse' : ''
              }`}
              style={progress.fase === 'simpan' ? { width: `${progress.persen}%` } : undefined}
            />
          </div>
          <p className="mt-2 text-sm text-stone-500">
            {progress.fase === 'unduh' ? 'Mengunduh…' : `Menyimpan ${progress.persen}%`}
          </p>
        </div>
      )}

      {error && <p className="mt-4 text-sm text-red-700 dark:text-red-400">{error}</p>}

      {!sibuk && (
        <button
          onClick={mulai}
          className="mt-5 min-h-[44px] rounded-md bg-brand-600 px-5 text-sm text-white"
        >
          {error ? 'Coba lagi' : 'Unduh kitab'}
        </button>
      )}
    </div>
  );
}

function Daftar({ kitab, jumlah }: { kitab: InfoKitab; jumlah: number }) {
  const [kata, setKata] = useState('');
  const [debounced, setDebounced] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setDebounced(kata.trim()), 300);
    return () => clearTimeout(t);
  }, [kata]);

  const nomor = /^\d+$/.test(debounced) ? Number(debounced) : null;

  return (
    <>
      <p className="mt-1 text-sm text-stone-500">{jumlah.toLocaleString('id-ID')} hadis</p>

      <label className="mt-5 flex min-h-[44px] items-center gap-2 rounded-md border border-stone-300 px-3 dark:border-neutral-700">
        <Search size={18} className="text-stone-400" />
        <input
          type="search"
          value={kata}
          onChange={(e) => setKata(e.target.value)}
          placeholder="Cari kata dalam terjemahan, atau ketik nomor"
          className="min-w-0 flex-1 bg-transparent text-base outline-none"
        />
      </label>

      {nomor !== null && (
        <Link
          to={`/hadis/${kitab.id}/${nomor}`}
          className="mt-3 flex min-h-[48px] items-center rounded-md bg-brand-700 px-4 text-sm text-white dark:bg-neutral-900"
        >
          Buka hadis nomor {nomor}
        </Link>
      )}

      <Hasil key={debounced} kitab={kitab} kata={nomor === null ? debounced : ''} />
    </>
  );
}

function Hasil({ kitab, kata }: { kitab: InfoKitab; kata: string }) {
  const [items, setItems] = useState<Hadis[]>([]);
  const [selesai, setSelesai] = useState(false);
  const [memuat, setMemuat] = useState(true);
  const sentinel = useRef<HTMLDivElement>(null);
  const sibuk = useRef(false);

  useEffect(() => {
    let batal = false;
    ambilHadis(kitab.id, { kata }).then((r) => {
      if (batal) return;
      setItems(r.items);
      setSelesai(r.selesai);
      setMemuat(false);
    });
    return () => {
      batal = true;
    };
  }, [kitab.id, kata]);

  const muatLagi = useCallback(async () => {
    const terakhir = items.at(-1);
    if (sibuk.current || !terakhir) return;
    sibuk.current = true;
    setMemuat(true);
    const r = await ambilHadis(kitab.id, { kata, setelah: terakhir.nomor });
    setItems((prev) => [...prev, ...r.items]);
    setSelesai(r.selesai);
    setMemuat(false);
    sibuk.current = false;
  }, [items, kitab.id, kata]);

  useEffect(() => {
    const el = sentinel.current;
    if (!el || selesai || memuat) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && muatLagi(), {
      rootMargin: '600px',
    });
    io.observe(el);
    return () => io.disconnect();
  }, [selesai, memuat, muatLagi]);

  return (
    <>
      {!memuat && items.length === 0 && (
        <p className="mt-6 text-sm text-stone-500">Tidak ada hadis yang cocok.</p>
      )}

      <ul className="mt-4 divide-y divide-stone-300/70 border-y border-stone-300/70 empty:hidden dark:divide-neutral-800 dark:border-neutral-800">
        {items.map((h) => (
          <li key={h.id}>
            <Link
              to={`/hadis/${kitab.id}/${h.nomor}`}
              className="block py-3 active:bg-stone-200/50 dark:active:bg-stone-900"
            >
              <span className="block text-sm font-medium text-brand-700 dark:text-brand-300">
                No. {h.nomor}
              </span>
              <span className="mt-0.5 line-clamp-3 text-[15px] leading-relaxed">
                <Sorot teks={h.indo} kata={kata} />
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {memuat && <Loader />}
      {!selesai && <div ref={sentinel} className="h-px" />}
    </>
  );
}
