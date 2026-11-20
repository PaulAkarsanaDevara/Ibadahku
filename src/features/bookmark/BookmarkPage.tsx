import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Trash2 } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import EmptyState from '@/components/EmptyState';
import Sheet from '@/components/Sheet';
import type { Bookmark } from '@/types';
import { hapusBookmark, simpanCatatan } from './bookmarkSlice';

const BATAS_CATATAN = 500;

function tautan(b: Bookmark) {
  if (b.tipe === 'doa') return `/doa/${b.refId}`;
  const [a, n] = b.refId.split(':');
  return b.tipe === 'ayat' ? `/quran/${a}?ayat=${n}` : `/hadis/${a}/${n}`;
}

const NAMA_TIPE: Record<Bookmark['tipe'], string> = {
  ayat: "Al-Qur'an",
  hadis: 'Hadis',
  doa: 'Doa',
};

function CatatanSheet({ bookmark, onTutup }: { bookmark: Bookmark; onTutup: () => void }) {
  const dispatch = useAppDispatch();
  const [teks, setTeks] = useState(bookmark.catatan ?? '');

  async function simpan() {
    if (bookmark.id === undefined) return;
    await dispatch(simpanCatatan({ id: bookmark.id, catatan: teks }));
    onTutup();
  }

  return (
    <Sheet judul={`Catatan: ${bookmark.label}`} onTutup={onTutup}>
      <textarea
        autoFocus
        value={teks}
        onChange={(e) => setTeks(e.target.value)}
        maxLength={BATAS_CATATAN}
        rows={6}
        placeholder="Tulis catatan pribadi, misalnya alasan menandai atau pelajaran yang diambil"
        className="w-full resize-none rounded-md border border-stone-300 bg-transparent p-3 text-base leading-relaxed outline-none focus:border-brand-600 dark:border-neutral-700"
      />
      <div className="mt-1 text-right text-xs tabular-nums text-stone-500">
        {teks.length}/{BATAS_CATATAN}
      </div>
      <div className="mt-3 flex justify-end gap-2">
        <button
          onClick={onTutup}
          className="min-h-[44px] rounded-md border border-stone-300 px-5 text-sm dark:border-neutral-700"
        >
          Batal
        </button>
        <button
          onClick={simpan}
          className="min-h-[44px] rounded-md bg-brand-600 px-5 text-sm text-white"
        >
          Simpan
        </button>
      </div>
    </Sheet>
  );
}

export default function BookmarkPage() {
  const dispatch = useAppDispatch();
  const { items, dimuat } = useAppSelector((s) => s.bookmark);
  const [editId, setEditId] = useState<number | null>(null);
  const sedangDiedit = items.find((b) => b.id === editId);

  return (
    <section>
      <h1 className="font-display text-2xl sm:text-3xl">Bookmark</h1>

      {dimuat && items.length === 0 && (
        <EmptyState
          title="Belum ada bookmark"
          description="Tandai ayat, hadis, atau doa saat membaca, lalu muncul di sini."
        />
      )}

      <ul className="mt-6 divide-y divide-stone-300/70 border-y border-stone-300/70 empty:hidden dark:divide-neutral-800 dark:border-neutral-800">
        {items.map((b) => (
          <li key={b.id} className="flex items-start">
            <Link to={tautan(b)} className="min-h-[64px] min-w-0 flex-1 py-3 active:opacity-60">
              <span className="block text-[15px] font-medium">{b.label}</span>
              <span className="block text-sm text-stone-500">
                {NAMA_TIPE[b.tipe]} ·{' '}
                {new Date(b.createdAt).toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </span>
              {b.catatan && (
                <span className="mt-1.5 line-clamp-3 block whitespace-pre-line border-l-2 border-brand-300 pl-3 text-sm italic text-stone-600 dark:border-brand-700 dark:text-neutral-400">
                  {b.catatan}
                </span>
              )}
            </Link>
            <button
              aria-label={b.catatan ? `Ubah catatan ${b.label}` : `Tambah catatan ${b.label}`}
              onClick={() => setEditId(b.id ?? null)}
              className={`flex h-12 w-11 shrink-0 items-center justify-center ${
                b.catatan ? 'text-brand-700 dark:text-brand-300' : 'text-stone-400'
              }`}
            >
              <Pencil size={18} strokeWidth={1.75} />
            </button>
            <button
              aria-label={`Hapus bookmark ${b.label}`}
              onClick={() => b.id !== undefined && dispatch(hapusBookmark(b.id))}
              className="-mr-2 flex h-12 w-12 shrink-0 items-center justify-center text-stone-400 active:text-red-600"
            >
              <Trash2 size={18} strokeWidth={1.75} />
            </button>
          </li>
        ))}
      </ul>

      {sedangDiedit && <CatatanSheet bookmark={sedangDiedit} onTutup={() => setEditId(null)} />}
    </section>
  );
}
