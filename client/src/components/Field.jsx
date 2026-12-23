import { useId } from 'react';

/** A labelled input with an optional hint and error. `as` can be 'select' or 'textarea'. */
export function Field({ as: Input = 'input', label, hint, error, className = '', ...props }) {
  const id = useId();
  const note = error ?? hint;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      <Input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? `${id}-note` : undefined}
        className={`min-h-11 w-full rounded-control border border-control-line bg-surface px-3 aria-invalid:border-danger ${Input === 'textarea' ? 'py-2' : ''}`}
        {...props}
      />
      {note && (
        <p id={`${id}-note`} className={`mt-1.5 text-sm ${error ? 'text-danger' : 'text-muted'}`}>
          {note}
        </p>
      )}
    </div>
  );
}
