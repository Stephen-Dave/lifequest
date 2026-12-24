import { useState } from 'react';
import { MoodFace } from './MoodFace.jsx';
import { scales } from './scales.js';

/** Five choices from low to high. Choosing the same one again clears it. */
export function ScalePicker({ scale, value, onChange, disabled }) {
  const { label, names } = scales[scale];
  // Faces only move when tapped, not when a saved day opens.
  const [tapped, setTapped] = useState(null);

  return (
    <fieldset disabled={disabled}>
      <legend className="mb-1.5 text-sm font-semibold">{label}</legend>
      <div className="grid grid-cols-5 gap-1.5">
        {names.map((name, index) => {
          const rating = index + 1;
          const isChosen = value === rating;
          return (
            <button
              key={name}
              type="button"
              aria-pressed={isChosen}
              onClick={() => {
                setTapped(isChosen ? null : rating);
                onChange(isChosen ? null : rating);
              }}
              className="group flex min-h-11 flex-col items-center justify-center gap-1.5 rounded-control border border-control-line px-0.5 py-2 text-xs transition-colors hover:bg-raised aria-pressed:border-area-lifestyle aria-pressed:bg-area-lifestyle/15 aria-pressed:font-semibold aria-pressed:inset-ring aria-pressed:inset-ring-area-lifestyle"
            >
              {scale === 'mood' && (
                <MoodFace mood={rating} isLively={isChosen && tapped === rating} />
              )}
              {name}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
