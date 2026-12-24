import { Star } from 'lucide-react';

const values = [1, 2, 3, 4, 5];
const starClass = (isFilled) =>
  isFilled ? 'fill-area-lifestyle text-area-lifestyle' : 'text-control-line';

/** Shows a rating from 1 to 5. */
export function Stars({ rating }) {
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} className="inline-flex gap-0.5">
      {values.map((value) => (
        <Star key={value} aria-hidden className={`size-4 ${starClass(value <= rating)}`} />
      ))}
    </span>
  );
}

/** Chooses a rating. Choosing the same one again clears it. */
export function StarRating({ rating, onChange, disabled }) {
  return (
    <fieldset disabled={disabled}>
      <legend className="text-sm font-semibold">Your rating</legend>
      <div className="-ml-2.5 flex">
        {values.map((value) => (
          <button
            key={value}
            type="button"
            aria-label={value === 1 ? '1 star' : `${value} stars`}
            aria-pressed={rating === value}
            onClick={() => onChange(rating === value ? null : value)}
            className="grid size-11 place-items-center rounded-control hover:bg-raised"
          >
            <Star aria-hidden className={`size-6 ${starClass(value <= (rating ?? 0))}`} />
          </button>
        ))}
      </div>
    </fieldset>
  );
}
