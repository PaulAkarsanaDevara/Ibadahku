interface Props {
  bearing: number;
  heading: number | null;
  searah: boolean;
}

const ARAH = [
  { label: 'U', sudut: 0 },
  { label: 'T', sudut: 90 },
  { label: 'S', sudut: 180 },
  { label: 'B', sudut: 270 },
];

export default function CompassDial({ bearing, heading, searah }: Props) {
  const putar = heading === null ? 0 : -heading;

  return (
    <svg
      viewBox="0 0 200 200"
      role="img"
      aria-label={`Kompas kiblat, arah ${Math.round(bearing)} derajat dari utara`}
      className="mx-auto w-full max-w-[320px]"
    >
      <polygon
        points="100,2 94,14 106,14"
        className={searah ? 'fill-brand-600 dark:fill-brand-300' : 'fill-stone-500'}
      />
      <g
        style={{ transform: `rotate(${putar}deg)`, transformOrigin: '100px 100px' }}
        className="transition-transform duration-150 ease-out"
      >
        <circle
          cx="100"
          cy="100"
          r="82"
          fill="none"
          strokeWidth="1"
          className="stroke-stone-400 dark:stroke-neutral-600"
        />
        {Array.from({ length: 36 }, (_, i) => i * 10).map((s) => (
          <line
            key={s}
            x1="100"
            y1="18"
            x2="100"
            y2={s % 90 === 0 ? 28 : 23}
            strokeWidth="1"
            className="stroke-stone-400 dark:stroke-neutral-600"
            transform={`rotate(${s} 100 100)`}
          />
        ))}
        {ARAH.map((a) => (
          <text
            key={a.label}
            x="100"
            y="46"
            textAnchor="middle"
            fontSize="13"
            transform={`rotate(${a.sudut} 100 100)`}
            className={a.label === 'U' ? 'fill-red-700' : 'fill-stone-500'}
          >
            {a.label}
          </text>
        ))}

        <g transform={`rotate(${bearing} 100 100)`}>
          <line
            x1="100"
            y1="100"
            x2="100"
            y2="30"
            strokeWidth="2"
            className="stroke-brand-600 dark:stroke-brand-300"
          />
          <rect
            x="93"
            y="8"
            width="14"
            height="14"
            rx="1.5"
            className="fill-brand-700 dark:fill-brand-300"
          />
          <rect x="93" y="12" width="14" height="2.5" className="fill-paper dark:fill-night" />
        </g>
      </g>
      <circle cx="100" cy="100" r="3" className="fill-stone-500" />
    </svg>
  );
}
