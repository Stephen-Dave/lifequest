import { Check } from 'lucide-react';

/** A round tick box with a full-size touch area. `label` is read out by screen readers. */
export function CheckCircle({ label, checked, onChange, disabled, muted }) {
  return (
    <label
      title={label}
      className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full has-focus-visible:outline-2 has-focus-visible:outline-primary"
    >
      <input
        type="checkbox"
        aria-label={label}
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        className="peer sr-only"
      />
      <span
        className={`grid size-7 place-items-center rounded-full border-2 text-transparent transition-colors peer-checked:border-area-tasks peer-checked:bg-area-tasks peer-checked:text-surface ${
          muted ? 'border-dashed border-line' : 'border-control-line'
        }`}
      >
        <Check aria-hidden className="size-4" strokeWidth={3} />
      </span>
    </label>
  );
}
