const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export default function Sorot({ teks, kata }: { teks: string; kata: string }) {
  const q = kata.trim();
  if (!q) return <>{teks}</>;
  const bagian = teks.split(new RegExp(`(${escape(q)})`, 'i'));
  return (
    <>
      {bagian.map((b, i) =>
        i % 2 === 1 ? (
          <mark key={i} className="rounded-sm bg-brand-200 text-inherit dark:bg-neutral-900">
            {b}
          </mark>
        ) : (
          b
        ),
      )}
    </>
  );
}
