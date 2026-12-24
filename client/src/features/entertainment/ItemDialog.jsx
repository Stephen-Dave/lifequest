import { useState } from 'react';
import { DateField } from '../../components/DateField.jsx';
import { Field } from '../../components/Field.jsx';
import { FormDialog } from '../../components/FormDialog.jsx';
import { statuses, useKinds } from './kinds.js';
import { useDeleteItem, useSaveItem } from './queries.js';

const readNumber = (text, empty) => (text ? Number(text) : empty);

/** Adds something to enjoy, or edits the item given. */
export function ItemDialog({
  item,
  type: firstType = 'movie',
  today,
  onClose,
  onSaved,
  onDeleted,
}) {
  const { kindOf, kindChoices } = useKinds();
  const [type, setType] = useState(item?.type ?? firstType);
  const [status, setStatus] = useState(item?.status ?? 'planned');
  const remove = useDeleteItem(item);
  const kind = kindOf(type);

  function readForm(data) {
    const { title, creator, total, completed, finishedOn } = Object.fromEntries(data);
    return {
      type,
      title,
      creator,
      status,
      total: kind.parts ? readNumber(total, null) : null,
      completed: kind.parts ? readNumber(completed, 0) : 0,
      finishedOn: finishedOn || null,
    };
  }

  return (
    <FormDialog
      title={item ? `Edit ${item.title}` : 'Add something to enjoy'}
      mutation={useSaveItem(item)}
      readForm={readForm}
      onClose={onClose}
      onSaved={onSaved}
      removal={
        item && {
          mutation: remove,
          onDeleted,
          warning: item.noteCount > 0 && 'This also deletes its notes.',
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
              hint="Add your own in Settings."
              error={errors.type}
            >
              {kindChoices(item?.type).map(([value, { label }]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Field>
            <Field
              as="select"
              label="Status"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              error={errors.status}
            >
              {Object.entries(statuses).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Field>
          </div>
          <Field
            label={`${kind.creator} (optional)`}
            name="creator"
            defaultValue={item?.creator}
            error={errors.creator}
          />
          {kind.parts && (
            <div className="grid grid-cols-2 items-end gap-4">
              <Field
                label={`Finished ${kind.parts.many}`}
                name="completed"
                type="number"
                inputMode="numeric"
                min={0}
                defaultValue={item?.completed ?? 0}
                error={errors.completed}
              />
              <Field
                label={`Total ${kind.parts.many} (optional)`}
                name="total"
                type="number"
                inputMode="numeric"
                min={1}
                defaultValue={item?.total ?? ''}
                error={errors.total}
              />
            </div>
          )}
          {status === 'done' && (
            <DateField
              label="Finished on (optional)"
              name="finishedOn"
              isOptional
              max={today}
              defaultValue={item?.status === 'done' ? (item.finishedOn ?? '') : today}
              error={errors.finishedOn}
            />
          )}
        </>
      )}
    </FormDialog>
  );
}
