import { ChevronDown } from 'lucide-react';
import { useId } from 'react';

const extraStyles = {
  // The browser's own arrow ignores padding, so it is hidden and drawn below instead.
  select: 'select truncate pr-10',
  // Removes the gap browsers leave under a textarea.
  textarea: 'block py-2',
};

/**
 * A labelled input with an optional hint and error. `as` can be 'select' or 'textarea'.
 * `action` is a button shown inside the box, at its end.
 */
export function Field({
  as: Input = 'input',
  label,
  hint,
  error,
  action,
  className = '',
  ...props
}) {
  const id = useId();
  const note = error ?? hint;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      <div className="relative">
        <Input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? `${id}-note` : undefined}
          className={`min-h-11 w-full rounded-control border border-control-line bg-surface px-3 aria-invalid:border-danger ${extraStyles[Input] ?? ''} ${action ? 'has-action pr-11' : ''}`}
          {...props}
        />
        {action}
        {Input === 'select' && (
          <ChevronDown
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-3 my-auto size-4"
          />
        )}
      </div>
      {note && (
        <p id={`${id}-note`} className={`mt-1.5 text-sm ${error ? 'text-danger' : 'text-muted'}`}>
          {note}
        </p>
      )}
    </div>
  );
}
