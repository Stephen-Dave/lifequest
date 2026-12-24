import { useState } from 'react';
import { Field } from '../../components/Field.jsx';
import { FormDialog } from '../../components/FormDialog.jsx';
import { kinds, statuses } from './kinds.js';
import { useDeleteItem, useSaveItem } from './queries.js';

/** Adds something to learn, or edits the item given. */
export function ItemDialog({ item, type: firstType = 'book', onClose, onDeleted }) {
  const [type, setType] = useState(item?.type ?? firstType);
  const remove = useDeleteItem(item);
  const kind = kinds[type];
  const hasHistory = item && item.sessionCount + item.noteCount > 0;

  function readForm(data) {
    const { title, creator = '', status, progress = '' } = Object.fromEntries(data);
    return {
      type,
      title,
      creator,
      status,
      progress: progress === '' ? null : Number(progress),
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
          {kind.finite && (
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
