import { Field } from '../../components/Field.jsx';
import { FormDialog } from '../../components/FormDialog.jsx';
import { statuses } from './kinds.js';
import { useDeleteSession, useItems, useSaveSession } from './queries.js';

function readForm(data) {
  const { itemId, date, minutes, note } = Object.fromEntries(data);
  return { itemId, date, minutes: Number(minutes), note };
}

/** Records time, or edits the session given. `itemId` is chosen to begin with. */
export function SessionDialog({ session, itemId, today, onClose }) {
  const { data: items = [] } = useItems();
  const remove = useDeleteSession(session);

  return (
    <FormDialog
      title={session ? 'Edit session' : 'Log time'}
      mutation={useSaveSession(session)}
      readForm={readForm}
      onClose={onClose}
      removal={session && { mutation: remove }}
    >
      {(errors) => (
        <>
          <Field
            // The items can arrive after the dialog opens, so the choice is applied again then.
            key={items.length}
            as="select"
            label="What did you work on?"
            name="itemId"
            defaultValue={session?.itemId ?? itemId ?? items[0]?.id}
            error={errors.itemId}
          >
            {Object.entries(statuses).map(([status, label]) => {
              const choices = items.filter((item) => item.status === status);
              return (
                choices.length > 0 && (
                  <optgroup key={status} label={label}>
                    {choices.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.title}
                      </option>
                    ))}
                  </optgroup>
                )
              );
            })}
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field
              label="Minutes"
              name="minutes"
              type="number"
              inputMode="numeric"
              min={1}
              max={1440}
              defaultValue={session?.minutes}
              autoFocus={!session}
              error={errors.minutes}
            />
            <Field
              label="Date"
              name="date"
              type="date"
              max={today}
              defaultValue={session?.date ?? today}
              error={errors.date}
            />
          </div>
          <Field
            as="textarea"
            label="What did you do? (optional)"
            name="note"
            rows={2}
            defaultValue={session?.note}
            error={errors.note}
          />
        </>
      )}
    </FormDialog>
  );
}
