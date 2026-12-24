const RADIUS = 20;
const LENGTH = 2 * Math.PI * RADIUS;

/** How much of today is done, as a ring with the figures beside it. */
export function ProgressRing({ done, total }) {
  return (
    <div className="flex items-center gap-3">
      <svg aria-hidden viewBox="0 0 48 48" className="size-14 -rotate-90">
        <circle cx="24" cy="24" r={RADIUS} fill="none" strokeWidth="6" className="stroke-raised" />
        {done > 0 && (
          <circle
            cx="24"
            cy="24"
            r={RADIUS}
            fill="none"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={LENGTH}
            strokeDashoffset={LENGTH * (1 - done / total)}
            className="stroke-area-core transition-[stroke-dashoffset] duration-200"
          />
        )}
      </svg>
      <p>
        <span className="block font-display text-xl leading-tight font-semibold">
          {done} of {total}
        </span>
        <span className="text-sm text-muted">
          {done === total ? 'All done today' : 'done today'}
        </span>
      </p>
    </div>
  );
}
