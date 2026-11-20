import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import EmptyState from '@/components/EmptyState';
import { jalankanSeed } from '@/db/seed';

export default function OnboardingPage() {
  const navigate = useNavigate();
  const next = (useLocation().state as { next?: string } | null)?.next ?? '/quran';
  const [persen, setPersen] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [percobaan, setPercobaan] = useState(0);

  useEffect(() => {
    let batal = false;
    jalankanSeed((p) => !batal && setPersen(p))
      .then(() => !batal && navigate(next, { replace: true }))
      .catch((e) => !batal && setError(e instanceof Error ? e.message : 'Gagal menyiapkan data'));
    return () => {
      batal = true;
    };
  }, [navigate, next, percobaan]);

  const ulangi = () => {
    setError(null);
    setPersen(0);
    setPercobaan((n) => n + 1);
  };

  if (error) return <EmptyState title="Data gagal disiapkan" description={error} onRetry={ulangi} />;

  return (
    <section className="mx-auto max-w-sm pt-16 text-center">
      <h1 className="font-display text-2xl">Menyiapkan data</h1>
      <p className="mt-2 text-sm text-stone-500">
        Al-Qur&apos;an disimpan di perangkat agar bisa dibuka tanpa internet. Cukup sekali.
      </p>
      <div
        role="progressbar"
        aria-valuenow={persen}
        aria-valuemin={0}
        aria-valuemax={100}
        className="mt-8 h-1.5 overflow-hidden rounded-full bg-stone-300/70 dark:bg-neutral-900"
      >
        <div className="h-full bg-brand-600 transition-[width]" style={{ width: `${persen}%` }} />
      </div>
      <p className="mt-2 text-sm tabular-nums text-stone-500">{persen}%</p>
    </section>
  );
}
