import { Archive } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../components/Button.jsx';
import { Field } from '../../components/Field.jsx';
import { FormDialog } from '../../components/FormDialog.jsx';
import { FormError } from '../../components/FormError.jsx';
import { daysUntil, formatDay } from '../../lib/dates.js';
import { listRoutines, useHabits, useSaveHabit } from './queries.js';

const weekdays = [
  [1, 'Mon'],
  [2, 'Tue'],
  [3, 'Wed'],
  [4, 'Thu'],
  [5, 'Fri'],
  [6, 'Sat'],
  [0, 'Sun'],
];

function DayPicker({ chosen, error }) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold">Days</legend>
      <div className="grid grid-cols-7 gap-1.5">
        {weekdays.map(([value, label]) => (
          <label
            key={value}
            className="grid min-h-11 cursor-pointer place-items-center rounded-control border border-control-line text-sm has-checked:border-area-tasks has-checked:bg-area-tasks has-checked:font-semibold has-checked:text-surface has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
          >
            <input
              type="checkbox"
              name="daysOfWeek"
              value={value}
              defaultChecked={chosen.includes(value)}
              className="sr-only"
            />
            {label}
          </label>
        ))}
      </div>
      {error && <p className="mt-1.5 text-sm text-danger">{error}</p>}
    </fieldset>
  );
}

function History({ habit, today }) {
  const days = daysUntil(today, 35);
  const done = new Set(habit.recentDates);
  return (
    <section>
      <h3 className="mb-2 text-sm font-semibold">Last five weeks</h3>
      <div
        role="img"
        aria-label={`Done on ${done.size} of the last 35 days`}
        className="grid grid-cols-7 gap-1.5"
      >
        {days.map((day) => (
          <span
            key={day}
            title={`${formatDay(day)}${done.has(day) ? ': done' : ''}`}
            className={`grid h-8 place-items-center rounded-md text-xs ${
              done.has(day) ? 'bg-area-tasks font-semibold text-surface' : 'bg-raised text-muted'
            }`}
          >
            {Number(day.slice(8))}
          </span>
        ))}
      </div>
      <p className="mt-2 text-sm text-muted">
        Best streak: {habit.bestStreak}. Tracking since {formatDay(habit.startDate, 'd MMM yyyy')}.
      </p>
    </section>
  );
}

/** Adds a habit, or edits the one given. */
export function HabitDialog({ habit, today, onClose, onSaved }) {
  const [frequency, setFrequency] = useState(habit?.frequency ?? 'daily');
  const archive = useSaveHabit(habit);
  const { data: habits = [] } = useHabits(today);

  function readForm(data) {
    const values = { name: data.get('name'), routine: data.get('routine'), frequency };
    if (frequency === 'daily') values.daysOfWeek = data.getAll('daysOfWeek').map(Number);
    else values.timesPerPeriod = Number(data.get('timesPerPeriod'));
    return habit ? values : { ...values, startDate: today };
  }

  return (
    <FormDialog
      title={habit ? 'Edit habit' : 'New habit'}
      mutation={useSaveHabit(habit)}
      readForm={readForm}
      onClose={onClose}
      onSaved={onSaved}
      extraAction={
        habit && (
          <Button
            variant="quiet"
            disabled={archive.isPending}
            onClick={() => archive.mutate({ archived: true }, { onSuccess: onClose })}
          >
            <Archive aria-hidden className="size-4" />
            Archive
          </Button>
        )
      }
    >
      {(errors) => (
        <>
          <Field
            label="Name"
            name="name"
            defaultValue={habit?.name}
            autoFocus={!habit}
            error={errors.name}
          />
          <Field
            as="select"
            label="How often"
            value={frequency}
            onChange={(event) => setFrequency(event.target.value)}
          >
            <option value="daily">On chosen days</option>
            <option value="weekly">A number of times a week</option>
            <option value="monthly">A number of times a month</option>
          </Field>
          {frequency === 'daily' ? (
            <DayPicker
              chosen={habit?.daysOfWeek ?? [0, 1, 2, 3, 4, 5, 6]}
              error={errors.daysOfWeek}
            />
          ) : (
            <Field
              label={frequency === 'weekly' ? 'Times a week' : 'Times a month'}
              name="timesPerPeriod"
              type="number"
              inputMode="numeric"
              min={1}
              max={frequency === 'weekly' ? 7 : 31}
              defaultValue={habit?.timesPerPeriod ?? 1}
              error={errors.timesPerPeriod}
            />
          )}
          <Field
            label="Routine"
            name="routine"
            list="routine-names"
            placeholder="Morning"
            defaultValue={habit?.routine}
            hint="Optional. Habits with the same routine are shown together."
            error={errors.routine}
          />
          <datalist id="routine-names">
            {listRoutines(habits).map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
          {habit && <History habit={habit} today={today} />}
          <FormError error={archive.error} />
        </>
      )}
    </FormDialog>
  );
}
