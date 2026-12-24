import { useState } from 'react';
import { DurationField } from '../../components/DurationField.jsx';
import { DateField } from '../../components/DateField.jsx';
import { Field } from '../../components/Field.jsx';
import { FormDialog } from '../../components/FormDialog.jsx';
import { describeProgress, measureOf, measures, statuses } from './kinds.js';
import { useDeleteSession, useItems, useSaveSession } from './queries.js';

/** Records time, or edits the session given. `itemId` is chosen to begin with. */
export function SessionDialog({ session, itemId: firstItemId, today, onClose }) {
  const { data: items = [] } = useItems();
  const remove = useDeleteSession(session);
  const [chosenId, setChosenId] = useState(session?.itemId ?? firstItemId);
  const [minutes, setMinutes] = useState(session?.minutes ?? '');
  // How far the item has got, once typed. Until then it is worked out below.
  const [reached, setReached] = useState(undefined);

  const itemId = chosenId ?? items[0]?.id ?? '';
  const item = items.find(({ id }) => id === itemId);
  const tracksPosition = !session && Boolean(item?.total) && item.status !== 'done';
  const isTime = tracksPosition && measureOf(item) === 'time';
  // Half an hour of a podcast moves it on by half an hour, unless told otherwise.
  const completed =
    reached !== undefined || !isTime
      ? (reached ?? null)
      : Math.min(item.total, item.completed + (Math.trunc(minutes) || 0));

  function readForm(data) {
    const values = {
      itemId,
      date: data.get('date'),
      minutes: Number(minutes),
      note: data.get('note'),
    };
    return tracksPosition && completed !== null ? { ...values, completed } : values;
  }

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
            as="select"
            label="What did you work on?"
            value={itemId}
            onChange={(event) => {
              setChosenId(event.target.value);
              setReached(undefined);
            }}
            error={errors.itemId}
          >
            {Object.entries(statuses).map(([status, label]) => {
              const choices = items.filter((choice) => choice.status === status);
              return (
                choices.length > 0 && (
                  <optgroup key={status} label={label}>
                    {choices.map(({ id, title }) => (
                      <option key={id} value={id}>
                        {title}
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
              value={minutes}
              onChange={(event) => setMinutes(event.target.value)}
              autoFocus={!session}
              error={errors.minutes}
            />
            <DateField
              label="Date"
              name="date"

              max={today}
              defaultValue={session?.date ?? today}
              error={errors.date}
            />
          </div>
          {isTime && (
            <DurationField
              label="Reached so far"
              value={completed}
              onChange={setReached}
              hint="Moves on with the minutes you log. Change it if you skipped or replayed some."
              error={errors.completed}
            />
          )}
          {tracksPosition && !isTime && (
            <Field
              label={`${measures[measureOf(item)].completedLabel} (optional)`}
              name="completed"
              type="number"
              inputMode="numeric"
              min={0}
              max={item.total}
              value={reached ?? ''}
              onChange={(event) =>
                setReached(event.target.value === '' ? null : Number(event.target.value))
              }
              hint={`So far: ${describeProgress(item)}.`}
              error={errors.completed}
            />
          )}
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
