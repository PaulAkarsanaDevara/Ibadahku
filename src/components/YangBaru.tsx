import { useState } from 'react';
import { onboardingSelesai } from '@/features/onboarding/status';
import { DaftarRilis, useRilisBaru } from './ChangelogSheet';
import Sheet from './Sheet';

const KUNCI = 'versiDilihat';
const MAKS_RILIS = 5;

const simpan = () => localStorage.setItem(KUNCI, __APP_VERSION__);

// null berarti tidak ada yang perlu ditampilkan, teks kosong berarti versi lamanya tidak tercatat
function versiSebelumnya() {
  const dilihat = localStorage.getItem(KUNCI);
  if (dilihat === __APP_VERSION__) return null;
  if (dilihat) return dilihat;
  if (onboardingSelesai()) return '';
  // Pengguna baru tidak perlu diberi tahu perubahan
  simpan();
  return null;
}

function Jendela({ sejak, onTutup }: { sejak: string; onTutup: () => void }) {
  const rilis = useRilisBaru(sejak, __APP_VERSION__);
  if (rilis.length === 0) return null;

  return (
    <Sheet judul="Yang baru di Ibadahku" onTutup={onTutup}>
      <DaftarRilis rilis={rilis.slice(0, MAKS_RILIS)} />
      {rilis.length > MAKS_RILIS && (
        <p className="mt-4 text-sm text-stone-500">
          Perubahan lainnya ada di Setelan, bagian Riwayat perubahan.
        </p>
      )}
      <button
        onClick={onTutup}
        className="mt-5 min-h-[48px] w-full rounded-md bg-brand-600 text-sm font-medium text-white"
      >
        Mengerti
      </button>
    </Sheet>
  );
}

export default function YangBaru() {
  const [sejak, setSejak] = useState(versiSebelumnya);
  if (sejak === null) return null;

  return (
    <Jendela
      sejak={sejak}
      onTutup={() => {
        simpan();
        setSejak(null);
      }}
    />
  );
}
