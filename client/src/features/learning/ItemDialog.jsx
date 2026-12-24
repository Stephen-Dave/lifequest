import { useState } from 'react';
import { DurationField } from '../../components/DurationField.jsx';
import { Field } from '../../components/Field.jsx';
import { FormDialog } from '../../components/FormDialog.jsx';
import { kinds, statuses } from './kinds.js';
import { useDeleteItem, useSaveItem } from './queries.js';

const readNumber = ({ target }) => (target.value === '' ? null : Number(target.value));

/** Adds something to learn, or edits the item given. */
export function ItemDialog({ item, type: firstType = 'book', onClose, onDeleted }) {
  const [type, setType] = useState(item?.type ?? firstType);
  const [total, setTotal] = useState(item?.total ?? null);
  const [completed, setCompleted] = useState(item?.completed ?? 0);
  const remove = useDeleteItem(item);
  const kind = kinds[type];
  const hasHistory = item && item.sessionCount + item.noteCount > 0;

  function readForm(data) {
    const { title, creator = '', status, progress = '' } = Object.fromEntries(data);
    const values = { type, title, creator, status };
    if (kind.measure === 'pages' || kind.measure === 'time') {
      return { ...values, total, completed: total === null ? 0 : (completed ?? 0) };
    }
    return {
      ...values,
      progress: progress === '' ? null : Number(progress),
      total: null,
      completed: 0,
    };
  }

  return (
    <FormDialog
      title={item ? `Edit ${kinds[item.type].label.toLowerCase()}` : 'Add to your library'}
      mutation={useSaveItem(item)}
      readForm={readForm}
      onClose={onClose}
      removal={
        item && {
          mutation: remove,
          onDeleted,
          warning: hasHistory && 'This also deletes its notes and recorded time.',
        }
      }
    >
      {(errors) => (
        <>
          <Field
            label="Title"
            name="title"
            defaultValue={item?.title}
            autoFocus={!item}
            error={errors.title}
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              as="select"
              label="Type"
              value={type}
              onChange={(event) => setType(event.target.value)}
              error={errors.type}
            >
              {Object.entries(kinds).map(([value, { label }]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Field>
            <Field
              as="select"
              label="Status"
              name="status"
              defaultValue={item?.status ?? 'planned'}
              error={errors.status}
            >
              {Object.entries(statuses).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Field>
          </div>
          {kind.creator && (
            <Field
              label={`${kind.creator} (optional)`}
              name="creator"
              defaultValue={item?.creator}
              error={errors.creator}
            />
          )}
          {kind.measure === 'pages' && (
            <div className="grid grid-cols-2 gap-4">
              <Field
                label="Page reached"
                type="number"
                inputMode="numeric"
                min={0}
                value={completed ?? ''}
                onChange={(event) => setCompleted(readNumber(event))}
                error={errors.completed}
              />
              <Field
                label="Total pages (optional)"
                type="number"
                inputMode="numeric"
                min={1}
                value={total ?? ''}
                onChange={(event) => setTotal(readNumber(event))}
                error={errors.total}
              />
            </div>
          )}
          {kind.measure === 'time' && (
            <div className="grid gap-5 sm:grid-cols-2">
              <DurationField
                label="Run time (optional)"
                value={total}
                onChange={setTotal}
                error={errors.total}
              />
              <DurationField
                label="Reached so far"
                value={completed}
                onChange={setCompleted}
                error={errors.completed}
              />
            </div>
          )}
          {kind.measure === 'percent' && (
            <Field
              label="Progress, in percent (optional)"
              name="progress"
              type="number"
              inputMode="numeric"
              min={0}
              max={100}
              defaultValue={item?.progress ?? ''}
              hint="Shown while it is in progress."
              error={errors.progress}
            />
          )}
        </>
      )}
    </FormDialog>
  );
}
