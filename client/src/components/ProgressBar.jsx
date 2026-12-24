/** A labelled percentage bar. `text` is shown beside the figure; `barClass` is its colour. */
export function ProgressBar({ label, text, value, barClass }) {
  return (
    <>
      <div className="mb-1.5 flex justify-between gap-3 text-sm">
        <span className="min-w-0 text-muted wrap-anywhere">{text}</span>
        <span className="font-semibold">{value}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={Math.min(100, value)}
        aria-valuetext={`${value}%`}
        className="h-2 overflow-hidden rounded-full bg-raised"
      >
        <div
          className={`h-full rounded-full transition-[width] duration-200 ${barClass}`}
          style={{ width: `${Math.min(100, value)}%` }}
        />
      </div>
    </>
  );
}
