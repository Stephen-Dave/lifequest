import { Trash2 } from 'lucide-react';
import { Button } from '../../components/Button.jsx';
import { Field } from '../../components/Field.jsx';
import { FormDialog } from '../../components/FormDialog.jsx';
import { FormError } from '../../components/FormError.jsx';
import { useDeleteTask, useGoals, useSaveTask } from './queries.js';

function readForm(data) {
  const { title, notes, priority, dueDate, repeat, goalId } = Object.fromEntries(data);
  return { title, notes, priority, repeat, dueDate: dueDate || null, goalId: goalId || null };
}

/** Adds a task, or edits the one given. */
export function TaskDialog({ task, today, onClose, onSaved }) {
  const { data: goals = [] } = useGoals();
  const remove = useDeleteTask(task);
  const choices = goals.filter((goal) => goal.status === 'active' || goal.id === task?.goalId);

  return (
    <FormDialog
      title={task ? 'Edit task' : 'New task'}
      mutation={useSaveTask(task)}
      readForm={readForm}
      onClose={onClose}
      onSaved={onSaved}
      extraAction={
        task && (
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
            defaultValue={task?.title}
            autoFocus={!task}
            error={errors.title}
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="Due date"
              name="dueDate"
              type="date"
              defaultValue={task ? (task.dueDate ?? '') : today}
              error={errors.dueDate}
            />
            <Field
              as="select"
              label="Repeat"
              name="repeat"
              defaultValue={task?.repeat ?? 'none'}
              error={errors.repeat}
            >
              <option value="none">Does not repeat</option>
              <option value="daily">Every day</option>
              <option value="weekly">Every week</option>
              <option value="monthly">Every month</option>
            </Field>
            <Field
              as="select"
              label="Priority"
              name="priority"
              defaultValue={task?.priority ?? 'normal'}
              error={errors.priority}
            >
              <option value="low">Low</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
            </Field>
            <Field
              // The goals can arrive after the dialog opens, so the choice is applied again then.
              key={choices.length}
              as="select"
              label="Goal"
              name="goalId"
              defaultValue={task?.goalId ?? ''}
              error={errors.goalId}
            >
              <option value="">No goal</option>
              {choices.map((goal) => (
                <option key={goal.id} value={goal.id}>
                  {goal.title}
                </option>
              ))}
            </Field>
          </div>
          <Field
            as="textarea"
            label="Notes"
            name="notes"
            rows={3}
            defaultValue={task?.notes}
            error={errors.notes}
          />
          <FormError error={remove.error} />
        </>
      )}
    </FormDialog>
  );
}
