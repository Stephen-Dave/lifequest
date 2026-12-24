import { ChevronLeft, ChevronRight } from 'lucide-react';

const arrow =
  'grid size-11 place-items-center rounded-control hover:bg-raised disabled:opacity-40 disabled:hover:bg-transparent';

/** Steps through weeks or months. `unit` names one of them. Without `onNext`, it is the last. */
export function PeriodNav({ title, unit, onPrevious, onNext }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-2">
      <button type="button" aria-label={`Previous ${unit}`} className={arrow} onClick={onPrevious}>
        <ChevronLeft aria-hidden className="size-5" />
      </button>
      <h2 aria-live="polite" className="text-center text-lg font-semibold">
        {title}
      </h2>
      <button
        type="button"
        aria-label={`Next ${unit}`}
        className={arrow}
        disabled={!onNext}
        onClick={onNext}
      >
        <ChevronRight aria-hidden className="size-5" />
      </button>
    </div>
  );
}
