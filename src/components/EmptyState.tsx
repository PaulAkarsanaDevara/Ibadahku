interface Props {
  title: string;
  description?: string;
  onRetry?: () => void;
}

export default function EmptyState({ title, description, onRetry }: Props) {
  return (
    <div className="flex flex-col items-center gap-2 p-8 text-center">
      <p className="font-medium">{title}</p>
      {description && <p className="text-sm text-stone-500">{description}</p>}
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-2 min-h-[44px] rounded-md bg-brand-600 px-5 text-sm text-white"
        >
          Coba lagi
        </button>
      )}
    </div>
  );
}
