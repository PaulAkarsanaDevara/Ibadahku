import { useEffect, useState } from 'react';
import { Share } from '@capacitor/share';
import { Check, Share2 } from 'lucide-react';
import { diApk } from '@/native/platform';

interface Props {
  judul: string;
  getTeks: () => string;
  className?: string;
  size?: number;
}

export default function ShareButton({ judul, getTeks, className = '', size = 18 }: Props) {
  const [tersalin, setTersalin] = useState(false);

  useEffect(() => {
    if (!tersalin) return;
    const t = setTimeout(() => setTersalin(false), 1800);
    return () => clearTimeout(t);
  }, [tersalin]);

  async function bagikan() {
    const teks = getTeks();
    if (diApk) {
      // Menutup lembar bagikan juga dilaporkan sebagai galat
      await Share.share({ title: judul, text: teks }).catch(() => undefined);
      return;
    }
    if (navigator.share) {
      try {
        await navigator.share({ title: judul, text: teks });
        return;
      } catch (e) {
        if (e instanceof DOMException && e.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(teks);
      setTersalin(true);
    } catch {
      /* clipboard tidak tersedia */
    }
  }

  return (
    <button
      onClick={bagikan}
      aria-label={tersalin ? 'Teks tersalin' : `Bagikan ${judul}`}
      title={tersalin ? 'Tersalin' : 'Bagikan'}
      className={className}
    >
      {tersalin ? <Check size={size} strokeWidth={2} /> : <Share2 size={size} strokeWidth={1.75} />}
    </button>
  );
}
