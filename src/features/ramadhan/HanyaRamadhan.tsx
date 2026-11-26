import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { musimRamadhan } from '@/utils/hijri';

export default function HanyaRamadhan({ children }: { children: ReactNode }) {
  return musimRamadhan() ? children : <Navigate to="/sholat" replace />;
}
