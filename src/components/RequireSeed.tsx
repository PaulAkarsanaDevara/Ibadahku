import { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { perluSeed } from '@/db/seed';
import Loader from './Loader';

export default function RequireSeed() {
  const [status, setStatus] = useState<'cek' | 'perlu' | 'siap'>('cek');
  const location = useLocation();

  useEffect(() => {
    perluSeed().then((p) => setStatus(p ? 'perlu' : 'siap'));
  }, []);

  if (status === 'cek') return <Loader />;
  if (status === 'perlu') {
    return <Navigate to="/onboarding" state={{ next: location.pathname + location.search }} replace />;
  }
  return <Outlet />;
}
