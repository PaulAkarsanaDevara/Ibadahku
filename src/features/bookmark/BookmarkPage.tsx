import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import EmptyState from '@/components/EmptyState';
import type { Bookmark } from '@/types';
import { hapusBookmark } from './bookmarkSlice';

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

export default function BookmarkPage() {
  const dispatch = useAppDispatch();
  const { items, dimuat } = useAppSelector((s) => s.bookmark);

  return (
    <section>
      <h1 className="font-display text-2xl sm:text-3xl">Bookmark</h1>

      {dimuat && items.length === 0 && (
        <EmptyState
          title="Belum ada bookmark"
          description="Tandai ayat atau hadis saat membaca, lalu muncul di sini."
        />
      )}

      <ul className="mt-6 divide-y divide-stone-300/70 border-y border-stone-300/70 empty:hidden dark:divide-stone-800 dark:border-stone-800">
        {items.map((b) => (
          <li key={b.id} className="flex items-center">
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
            </Link>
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
    </section>
  );
}
