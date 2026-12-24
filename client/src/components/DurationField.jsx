import { useId } from 'react';

const box = 'min-h-11 w-16 rounded-control border border-control-line bg-surface px-3';

/**
 * Hours and minutes, held by the parent as a number of minutes, or null when both are empty.
 */
export function DurationField({ label, value, onChange, hint, error }) {
  const id = useId();
  const note = error ?? hint;
  const hours = value === null ? '' : Math.floor(value / 60);
  const minutes = value === null ? '' : value % 60;

  function change(part, text) {
    const next = { hours, minutes, [part]: text };
    onChange(
      next.hours === '' && next.minutes === ''
        ? null
        : Math.max(0, Math.trunc(next.hours) * 60 + Math.trunc(next.minutes)),
    );
  }

  const input = (part, shown, unit) => (
    <label className="flex items-center gap-2">
      <input
        type="number"
        inputMode="numeric"
        min={0}
        aria-label={`${label}, ${part}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? id : undefined}
        value={shown}
        onChange={(event) => change(part, event.target.value)}
        className={`${box} aria-invalid:border-danger`}
      />
      <span aria-hidden className="text-muted">
        {unit}
      </span>
    </label>
  );

  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold">{label}</legend>
      <div className="flex gap-4">
        {input('hours', hours, 'h')}
        {input('minutes', minutes, 'min')}
      </div>
      {note && (
        <p id={id} className={`mt-1.5 text-sm ${error ? 'text-danger' : 'text-muted'}`}>
          {note}
        </p>
      )}
    </fieldset>
  );
}
