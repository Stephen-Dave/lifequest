/** A row of filters where one is chosen. `choices` are [value, label], and '' means all. */
export function FilterChips({ choices, value, onChange, activeClass }) {
  return (
    <div role="group" aria-label="Show" className="mb-6 flex flex-wrap gap-2">
      {[['', 'All'], ...choices].map(([choice, label]) => (
        <button
          key={choice}
          type="button"
          aria-pressed={value === choice}
          onClick={() => onChange(choice)}
          className={`min-h-11 rounded-full border border-control-line px-4 text-sm font-semibold transition-colors hover:bg-raised aria-pressed:text-surface ${activeClass}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
