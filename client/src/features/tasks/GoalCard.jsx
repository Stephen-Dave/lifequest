import { Pencil } from 'lucide-react';
import { Button } from '../../components/Button.jsx';
import { Card } from '../../components/Card.jsx';
import { CheckCircle } from '../../components/CheckCircle.jsx';
import { FormError } from '../../components/FormError.jsx';
import { formatDay } from '../../lib/dates.js';
import { useSaveGoal } from './queries.js';

const areas = {
  personal: { label: 'Personal', dot: 'bg-area-core' },
  learning: { label: 'Learning', dot: 'bg-area-learning' },
  finance: { label: 'Finance', dot: 'bg-area-finance' },
  lifestyle: { label: 'Lifestyle', dot: 'bg-area-lifestyle' },
};
const number = new Intl.NumberFormat('en-KE');

function UpdateAmount({ goal, save }) {
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate({ current: Number(new FormData(event.currentTarget).get('current')) });
      }}
      className="mt-4 flex gap-2"
    >
      <input
        // A saved change replaces what was typed.
        key={goal.current}
        name="current"
        type="number"
        inputMode="decimal"
        step="any"
        min={0}
        aria-label={`Progress so far for ${goal.title}`}
        defaultValue={goal.current}
        className="min-h-11 w-28 rounded-control border border-control-line bg-surface px-3"
      />
      <Button type="submit" variant="quiet" disabled={save.isPending}>
        Update
      </Button>
    </form>
  );
}

export function GoalCard({ goal, onEdit }) {
  const save = useSaveGoal(goal);
  const area = areas[goal.area];
  const isDone = goal.status === 'done';

  const toggleMilestone = (index, done) =>
    save.mutate({ milestones: goal.milestones.map((m, i) => (i === index ? { ...m, done } : m)) });

  return (
    <Card className="flex flex-col">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-sm text-muted">
            <span className={`size-2 rounded-full ${area.dot}`} />
            {area.label}
            {goal.dueDate && ` · by ${formatDay(goal.dueDate, 'd MMM yyyy')}`}
          </p>
          <h3 className="mt-1 font-display text-xl font-semibold wrap-anywhere">{goal.title}</h3>
        </div>
        <button
          type="button"
          aria-label={`Edit ${goal.title}`}
          onClick={() => onEdit(goal)}
          className="-mt-2 -mr-2 grid size-11 shrink-0 place-items-center rounded-control hover:bg-raised"
        >
          <Pencil aria-hidden className="size-4" />
        </button>
      </div>

      {goal.progress !== null && (
        <div className="mt-4">
          <div className="mb-1.5 flex justify-between gap-3 text-sm">
            <span className="text-muted">
              {goal.target
                ? `${number.format(goal.current)} of ${number.format(goal.target)} ${goal.unit}`
                : `${goal.milestones.filter((m) => m.done).length} of ${goal.milestones.length} milestones`}
            </span>
            <span className="font-semibold">{goal.progress}%</span>
          </div>
          <div
            role="progressbar"
            aria-label={`Progress for ${goal.title}`}
            aria-valuenow={goal.progress}
            className="h-2 overflow-hidden rounded-full bg-raised"
          >
            <div
              className={`h-full rounded-full transition-[width] duration-200 ${area.dot}`}
              style={{ width: `${goal.progress}%` }}
            />
          </div>
        </div>
      )}

      {goal.milestones.length > 0 && (
        <ul className="mt-3 -ml-2">
          {goal.milestones.map((milestone, index) => (
            <li key={index} className="flex items-center gap-1">
              <CheckCircle
                label={milestone.title}
                checked={milestone.done}
                disabled={isDone || save.isPending}
                onChange={(done) => toggleMilestone(index, done)}
              />
              <span className={`wrap-anywhere ${milestone.done ? 'text-muted line-through' : ''}`}>
                {milestone.title}
              </span>
            </li>
          ))}
        </ul>
      )}

      {!isDone && goal.target && <UpdateAmount goal={goal} save={save} />}
      <FormError
        error={save.error && { message: save.error.fields.current ?? save.error.message }}
      />
      <div className="mt-auto pt-4">
        <Button
          variant="quiet"
          disabled={save.isPending}
          onClick={() => save.mutate({ status: isDone ? 'active' : 'done' })}
        >
          {isDone ? 'Reopen' : 'Mark as achieved'}
        </Button>
      </div>
    </Card>
  );
}
