import { Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../components/Button.jsx';
import { Field } from '../../components/Field.jsx';
import { FormDialog } from '../../components/FormDialog.jsx';
import { FormError } from '../../components/FormError.jsx';
import { useDeleteGoal, useSaveGoal } from './queries.js';

let nextKey = 0;
const withKey = (milestone) => ({ ...milestone, key: (nextKey += 1) });

/** Adds a goal, or edits the one given. */
export function GoalDialog({ goal, onClose, onSaved }) {
  const [milestones, setMilestones] = useState(() => (goal?.milestones ?? []).map(withKey));
  const remove = useDeleteGoal(goal);

  function readForm(data) {
    const { title, area, target, current, unit, dueDate } = Object.fromEntries(data);
    return {
      title,
      area,
      unit,
      target: target === '' ? null : Number(target),
      current: Number(current),
      dueDate: dueDate || null,
      // Milestones left blank are dropped.
      milestones: milestones
        .filter((milestone) => milestone.title.trim())
        .map(({ title: name, done }) => ({ title: name, done })),
    };
  }

  const rename = (key, title) =>
    setMilestones((all) => all.map((m) => (m.key === key ? { ...m, title } : m)));

  return (
    <FormDialog
      title={goal ? 'Edit goal' : 'New goal'}
      mutation={useSaveGoal(goal)}
      readForm={readForm}
      onClose={onClose}
      onSaved={onSaved}
      extraAction={
        goal && (
          <Button
            variant="quiet"
            disabled={remove.isPending}
            onClick={() => remove.mutate(undefined, { onSuccess: onClose })}
          >
            <Trash2 aria-hidden className="size-4" />
            Delete
          </Button>
        )
      }
    >
      {(errors) => (
        <>
          <Field
            label="Title"
            name="title"
            defaultValue={goal?.title}
            autoFocus={!goal}
            error={errors.title}
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              as="select"
              label="Area"
              name="area"
              defaultValue={goal?.area ?? 'personal'}
              error={errors.area}
            >
              <option value="personal">Personal</option>
              <option value="learning">Learning</option>
              <option value="finance">Finance</option>
              <option value="lifestyle">Lifestyle</option>
            </Field>
            <Field
              label="Target date"
              name="dueDate"
              type="date"
              defaultValue={goal?.dueDate ?? ''}
              error={errors.dueDate}
            />
          </div>
          <fieldset>
            <legend className="text-sm font-semibold">Measure it (optional)</legend>
            <div className="mt-2 grid grid-cols-3 gap-3">
              <Field
                label="So far"
                name="current"
                type="number"
                inputMode="decimal"
                step="any"
                min={0}
                defaultValue={goal?.current ?? 0}
                error={errors.current}
              />
              <Field
                label="Target"
                name="target"
                type="number"
                inputMode="decimal"
                step="any"
                min={0}
                defaultValue={goal?.target ?? ''}
                error={errors.target}
              />
              <Field
                label="Unit"
                name="unit"
                placeholder="books"
                defaultValue={goal?.unit}
                error={errors.unit}
              />
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">Milestones (optional)</legend>
            <div className="space-y-2">
              {milestones.map((milestone, index) => (
                <div key={milestone.key} className="flex gap-2">
                  <input
                    aria-label={`Milestone ${index + 1}`}
                    value={milestone.title}
                    maxLength={200}
                    autoFocus={milestone.isNew}
                    onChange={(event) => rename(milestone.key, event.target.value)}
                    className="min-h-11 w-full rounded-control border border-control-line bg-surface px-3"
                  />
                  <button
                    type="button"
                    aria-label={`Remove milestone ${index + 1}`}
                    onClick={() =>
                      setMilestones((all) => all.filter((m) => m.key !== milestone.key))
                    }
                    className="grid size-11 shrink-0 place-items-center rounded-control hover:bg-raised"
                  >
                    <X aria-hidden className="size-4" />
                  </button>
                </div>
              ))}
              <Button
                variant="quiet"
                onClick={() =>
                  setMilestones((all) => [...all, withKey({ title: '', done: false, isNew: true })])
                }
              >
                <Plus aria-hidden className="size-4" />
                Add milestone
              </Button>
              {errors.milestones && <p className="text-sm text-danger">{errors.milestones}</p>}
            </div>
          </fieldset>
          <FormError error={remove.error} />
        </>
      )}
    </FormDialog>
  );
}
