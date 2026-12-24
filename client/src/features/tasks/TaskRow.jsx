import { CalendarDays, Flag, Repeat, Target } from 'lucide-react';
import { CheckCircle } from '../../components/CheckCircle.jsx';
import { FormError } from '../../components/FormError.jsx';
import { describeDay } from '../../lib/dates.js';
import { useToggleTask } from './queries.js';

const repeats = { daily: 'Every day', weekly: 'Every week', monthly: 'Every month' };

function describeCompletion(day, today) {
  const name = describeDay(day, today);
  // "Done today", but "Done Tue 22 Dec".
  return `Done ${name.includes(' ') ? name : name.toLowerCase()}`;
}

function Detail({ icon: Icon, children }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-1">
      <Icon aria-hidden className="size-3.5 shrink-0" />
      <span className="truncate">{children}</span>
    </span>
  );
}

export function TaskRow({ task, today, goalTitle, onEdit }) {
  const toggle = useToggleTask(task);
  const isDone = task.status === 'done';
  // Show the new state at once, and return to the saved one if the change fails.
  const checked = toggle.isPending ? !isDone : isDone;

  return (
    <li className="flex items-start gap-1 py-1.5">
      <CheckCircle
        label={`${isDone ? 'Reopen' : 'Complete'} ${task.title}`}
        checked={checked}
        disabled={toggle.isPending}
        onChange={() => toggle.mutate(today)}
      />
      <button
        type="button"
        onClick={() => onEdit(task)}
        disabled={isDone}
        className="min-h-11 min-w-0 flex-1 rounded-control px-2 py-1.5 text-left enabled:hover:bg-raised"
      >
        <span className={`block wrap-anywhere ${checked ? 'text-muted line-through' : ''}`}>
          {task.title}
        </span>
        <span className="mt-0.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted empty:hidden">
          {isDone && (
            <Detail icon={CalendarDays}>{describeCompletion(task.completedOn, today)}</Detail>
          )}
          {!isDone && task.dueDate && (
            <Detail icon={CalendarDays}>{describeDay(task.dueDate, today)}</Detail>
          )}
          {task.repeat !== 'none' && <Detail icon={Repeat}>{repeats[task.repeat]}</Detail>}
          {task.priority !== 'normal' && (
            <Detail icon={Flag}>{task.priority === 'high' ? 'High' : 'Low'} priority</Detail>
          )}
          {goalTitle && <Detail icon={Target}>{goalTitle}</Detail>}
        </span>
      </button>
      <FormError error={toggle.error} />
    </li>
  );
}
