export default function PagePlaceholder({ title }: { title: string }) {
  return (
    <section>
      <h1 className="font-display text-2xl sm:text-3xl">{title}</h1>
      <p className="mt-2 text-sm text-stone-500">Belum diimplementasi.</p>
    </section>
  );
}
