import { useState } from 'react';
import { Field } from '../../components/Field.jsx';
import { FormDialog } from '../../components/FormDialog.jsx';
import { measureOf, measures, statuses, useKinds } from './kinds.js';
import { ProgressFields } from './ProgressFields.jsx';
import { useDeleteItem, useSaveItem } from './queries.js';

/** Adds something to learn, or edits the item given. */
export function ItemDialog({ item, type: firstType = 'book', onClose, onDeleted }) {
  const { kindOf, kindChoices } = useKinds();
  const [type, setType] = useState(item?.type ?? firstType);
  const [chosenMeasure, setChosenMeasure] = useState(item?.measure);
  const [total, setTotal] = useState(item?.total ?? null);
  const [completed, setCompleted] = useState(item?.completed ?? 0);
  const remove = useDeleteItem(item);
  const kind = kindOf(type);
  const measure = measureOf({ type, measure: chosenMeasure });

  /** Changes the type or measure. Figures only carry over if they still count the same thing. */
  function change(next) {
    if (measureOf(next) !== measure) {
      const isOriginal = item && measureOf(next) === measureOf(item);
      setTotal(isOriginal ? item.total : null);
      setCompleted(isOriginal ? item.completed : 0);
    }
    setType(next.type);
    setChosenMeasure(next.measure);
  }
  const hasHistory = item && item.sessionCount + item.noteCount > 0;

  function readForm(data) {
    const { title, creator = '', status, progress = '' } = Object.fromEntries(data);
    const values = { type, title, creator, status };
    if (!measure) return { ...values, progress: null, total: null, completed: 0 };
    if (measure === 'percent') {
      const percent = progress === '' ? null : Number(progress);
      return { ...values, measure, progress: percent, total: null, completed: 0 };
    }
    return { ...values, measure, total, completed: total === null ? 0 : (completed ?? 0) };
  }

  return (
    <FormDialog
      title={item ? `Edit ${kindOf(item.type).label.toLowerCase()}` : 'Add to your library'}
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
              onChange={(event) => change({ type: event.target.value, measure: chosenMeasure })}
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
          {kind.measures?.length > 1 && (
            <Field
              as="select"
              label="Track progress by"
              value={measure}
              onChange={(event) => change({ type, measure: event.target.value })}
              error={errors.measure}
            >
              {kind.measures.map((value) => (
                <option key={value} value={value}>
                  {measures[value].name}
                </option>
              ))}
            </Field>
          )}
          {measure && measure !== 'percent' && (
            <ProgressFields
              measure={measure}
              total={total}
              completed={completed}
              onTotal={setTotal}
              onCompleted={setCompleted}
              errors={errors}
            />
          )}
          {measure === 'percent' && (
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
