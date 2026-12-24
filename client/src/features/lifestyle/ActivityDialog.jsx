import { DateField } from '../../components/DateField.jsx';
import { Field } from '../../components/Field.jsx';
import { FormDialog } from '../../components/FormDialog.jsx';
import { useDeleteActivity, useSaveActivity } from './queries.js';

const readForm = (data) => ({
  name: data.get('name'),
  kind: data.get('kind'),
  date: data.get('date'),
  minutes: Number(data.get('minutes')),
});

/** Records an activity, or edits the one given. */
export function ActivityDialog({ activity, today, onClose, onSaved }) {
  const remove = useDeleteActivity(activity);
  return (
    <FormDialog
      title={activity ? 'Edit activity' : 'New activity'}
      mutation={useSaveActivity(activity)}
      readForm={readForm}
      onClose={onClose}
      onSaved={onSaved}
      removal={activity && { mutation: remove }}
    >
      {(errors) => (
        <>
          <Field
            label="What did you do?"
            name="name"
            placeholder="A walk, a swim, a board game"
            defaultValue={activity?.name}
            autoFocus={!activity}
            error={errors.name}
          />
          <Field
            as="select"
            label="Type"
            name="kind"
            defaultValue={activity?.kind ?? 'exercise'}
            error={errors.kind}
          >
            <option value="exercise">Exercise</option>
            <option value="recreation">Recreation</option>
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field
              label="Minutes"
              name="minutes"
              type="number"
              inputMode="numeric"
              min={1}
              max={1440}
              defaultValue={activity?.minutes}
              error={errors.minutes}
            />
            <DateField
              label="Date"
              name="date"

              defaultValue={activity?.date ?? today}
              error={errors.date}
            />
          </div>
        </>
      )}
    </FormDialog>
  );
}
