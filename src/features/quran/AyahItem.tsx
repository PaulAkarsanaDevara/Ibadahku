import { memo } from 'react';
import type { Ayat } from '@/types';

interface Props {
  ayat: Ayat;
  fontSize: number;
  showLatin: boolean;
  showTerjemah: boolean;
}

function AyahItem({ ayat, fontSize, showLatin, showTerjemah }: Props) {
  return (
    <article className="border-b border-stone-300/70 py-5 dark:border-stone-800">
      <div className="mb-3 flex h-7 w-7 items-center justify-center rounded-full border border-stone-300 text-xs tabular-nums text-stone-500 dark:border-stone-700">
        {ayat.nomorAyat}
      </div>
      <p
        dir="rtl"
        lang="ar"
        className="font-arab"
        style={{ fontSize, lineHeight: 2 }}
      >
        {ayat.teksArab}
      </p>
      {showLatin && (
        <p className="mt-3 text-sm italic text-brand-700 dark:text-brand-300">{ayat.teksLatin}</p>
      )}
      {showTerjemah && <p className="mt-2 text-[15px] leading-relaxed">{ayat.terjemahan}</p>}
    </article>
  );
}

export default memo(AyahItem);
