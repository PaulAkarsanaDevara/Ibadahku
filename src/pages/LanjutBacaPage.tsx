import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import Loader from '@/components/Loader';
import { getLastRead } from '@/db/queries';

export default function LanjutBacaPage() {
  const [tujuan, setTujuan] = useState<string | null>(null);

  useEffect(() => {
    getLastRead().then((l) => setTujuan(l ? `/quran/${l.surahId}?ayat=${l.nomorAyat}` : '/quran'));
  }, []);

  if (!tujuan) return <Loader />;
  return <Navigate to={tujuan} replace />;
}
