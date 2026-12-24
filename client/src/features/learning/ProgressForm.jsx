import { useState } from 'react';
import { Button } from '../../components/Button.jsx';
import { DurationField } from '../../components/DurationField.jsx';
import { measureOf, measures } from './kinds.js';

/** Updates how far an item has got, in the way its kind is measured. */
export function ProgressForm({ item, save }) {
  const isTime = measureOf(item) === 'time';
  const field = item.total ? 'completed' : 'progress';
  const [value, setValue] = useState(item[field]);
  const label = measures[item.total ? measureOf(item) : 'percent'].completedLabel;

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate({ [field]: value ?? (field === 'completed' ? 0 : null) });
      }}
      className="mt-4 flex flex-wrap items-end gap-3"
    >
      {isTime ? (
        <DurationField label="Reached so far" value={value} onChange={setValue} />
      ) : (
        <input
          type="number"
          inputMode="numeric"
          min={0}
          max={item.total ?? 100}
          aria-label={label}
          value={value ?? ''}
          onChange={(event) =>
            setValue(event.target.value === '' ? null : Number(event.target.value))
          }
          className="min-h-11 w-24 rounded-control border border-control-line bg-surface px-3"
        />
      )}
      <Button type="submit" variant="quiet" disabled={save.isPending}>
        Update
      </Button>
    </form>
  );
}
