import { useEffect, useState } from 'react';
import Sheet from '@/components/Sheet';
import Loader from '@/components/Loader';
import { getTafsir } from '@/db/queries';

interface Props {
  surahId: number;
  nomorAyat: number;
  namaSurah: string;
  onTutup: () => void;
}

export default function TafsirSheet({ surahId, nomorAyat, namaSurah, onTutup }: Props) {
  const [teks, setTeks] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    let batal = false;
    getTafsir(surahId, nomorAyat).then((t) => !batal && setTeks(t?.teks ?? null));
    return () => {
      batal = true;
    };
  }, [surahId, nomorAyat]);

  return (
    <Sheet judul={`Tafsir ${namaSurah}: ${nomorAyat}`} onTutup={onTutup}>
      {teks === undefined && <Loader />}
      {teks === null && <p className="text-sm text-stone-500">Tafsir untuk ayat ini tidak tersedia.</p>}
      {teks && <p className="whitespace-pre-line text-[15px] leading-relaxed">{teks}</p>}
    </Sheet>
  );
}
