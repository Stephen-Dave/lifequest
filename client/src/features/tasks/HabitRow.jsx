import { Flame } from 'lucide-react';
import { CheckCircle } from '../../components/CheckCircle.jsx';
import { FormError } from '../../components/FormError.jsx';
import { describeDay, formatDay, weekdayOf } from '../../lib/dates.js';
import { useLogHabit } from './queries.js';

const units = { daily: 'day', weekly: 'week', monthly: 'month' };
const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function Streak({ habit }) {
  if (habit.streak === 0) return null;
  return (
    <span className="inline-flex items-center gap-1">
      <Flame aria-hidden className="size-3.5 text-area-lifestyle" />
      {habit.streak} {units[habit.frequency]}
      {habit.streak === 1 ? '' : 's'}
    </span>
  );
}

export function describeSchedule({ frequency, daysOfWeek, timesPerPeriod, doneThisPeriod }) {
  if (frequency !== 'daily') {
    return `${doneThisPeriod} of ${timesPerPeriod} this ${units[frequency]}`;
  }
  if (daysOfWeek.length === 7) return 'Every day';
  // Monday first.
  const order = [...daysOfWeek].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7));
  return order.map((day) => dayNames[day]).join(', ');
}

function DayToggle({ habit, day, today }) {
  const log = useLogHabit(habit);
  const isDone = habit.recentDates.includes(day);
  const isPlanned = habit.frequency !== 'daily' || habit.daysOfWeek.includes(weekdayOf(day));
  return (
    <div className={`flex flex-col items-center ${day === today ? 'font-semibold' : 'text-muted'}`}>
      <span aria-hidden className="text-xs">
        {formatDay(day, 'EEEEE')}
      </span>
      <CheckCircle
        label={`${habit.name}, ${describeDay(day, today)}`}
        checked={log.isPending ? log.variables.done : isDone}
        disabled={log.isPending}
        muted={!isPlanned}
        onChange={(done) => log.mutate({ date: day, done })}
      />
      <FormError error={log.error && { message: 'Not saved' }} />
    </div>
  );
}

export function HabitRow({ habit, days, today, onEdit }) {
  return (
    <li className="gap-4 p-2 sm:flex sm:items-center sm:justify-between">
      <button
        type="button"
        onClick={() => onEdit(habit)}
        className="min-h-11 w-full min-w-0 flex-1 rounded-control px-2 py-1.5 text-left hover:bg-raised"
      >
        <span className="block font-semibold wrap-anywhere">{habit.name}</span>
        <span className="mt-0.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
          <span>{describeSchedule(habit)}</span>
          <Streak habit={habit} />
          {habit.consistency !== null && <span>{habit.consistency}% consistent</span>}
        </span>
      </button>
      <div className="mt-1 flex justify-between sm:mt-0 sm:justify-end">
        {days.map((day) => (
          <DayToggle key={day} habit={habit} day={day} today={today} />
        ))}
      </div>
    </li>
  );
}
