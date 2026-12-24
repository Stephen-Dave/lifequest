import { DurationField } from '../../components/DurationField.jsx';
import { Field } from '../../components/Field.jsx';
import { measures } from './kinds.js';

const readNumber = ({ target }) => (target.value === '' ? null : Number(target.value));

/** How far an item has got, out of a total, in the way it is measured. */
export function ProgressFields({ measure, total, completed, onTotal, onCompleted, errors }) {
  const { totalLabel, completedLabel } = measures[measure];
  if (measure === 'time') {
    return (
      <div className="grid gap-5 sm:grid-cols-2">
        <DurationField
          label={`${totalLabel} (optional)`}
          value={total}
          onChange={onTotal}
          error={errors.total}
        />
        <DurationField
          label={completedLabel}
          value={completed}
          onChange={onCompleted}
          error={errors.completed}
        />
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 items-end gap-4">
      <Field
        label={completedLabel}
        type="number"
        inputMode="numeric"
        min={0}
        value={completed ?? ''}
        onChange={(event) => onCompleted(readNumber(event))}
        error={errors.completed}
      />
      <Field
        label={`${totalLabel} (optional)`}
        type="number"
        inputMode="numeric"
        min={1}
        value={total ?? ''}
        onChange={(event) => onTotal(readNumber(event))}
        error={errors.total}
      />
    </div>
  );
}
