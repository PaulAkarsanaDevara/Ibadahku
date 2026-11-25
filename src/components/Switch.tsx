export default function Switch({
  aktif,
  label,
  onChange,
}: {
  aktif: boolean;
  label: string;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      role="switch"
      aria-checked={aktif}
      aria-label={label}
      onClick={() => onChange(!aktif)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
        aktif ? 'bg-brand-600' : 'bg-stone-300 dark:bg-neutral-700'
      }`}
    >
      <span
        className={`absolute left-0.5 top-0.5 h-6 w-6 rounded-full bg-white transition-transform ${
          aktif ? 'translate-x-5' : ''
        }`}
      />
    </button>
  );
}
