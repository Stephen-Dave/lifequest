import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { Button } from '../../components/Button.jsx';
import { Card } from '../../components/Card.jsx';
import { DurationField } from '../../components/DurationField.jsx';
import { FormError } from '../../components/FormError.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { PeriodNav } from '../../components/PeriodNav.jsx';
import { QueryStatus } from '../../components/QueryStatus.jsx';
import { WeekBars } from '../../components/WeekBars.jsx';
import { describeDay, plusDays, useToday } from '../../lib/dates.js';
import { formatMinutes, formatShort } from '../../lib/minutes.js';
import { MoodMessage } from './MoodMessage.jsx';
import { useSaveDay, useWeek } from './queries.js';
import { ScalePicker } from './ScalePicker.jsx';
import { SleepTimes } from './SleepTimes.jsx';
import { scales } from './scales.js';

/** One day's check-in. Every part is optional. */
function CheckInForm({ day }) {
  const { date, sleepMinutes, ...saved } = day;
  const [values, setValues] = useState(saved);
  const save = useSaveDay(date);
  const set = (field) => (value) => setValues((all) => ({ ...all, [field]: value }));
  const errors = save.error?.fields ?? {};
  const hasChanged = Object.keys(values).some((field) => values[field] !== saved[field]);
  const hasSaved = Object.values(day).some((value) => value !== null && value !== date);

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (!save.isPending) save.mutate(values);
      }}
      className="space-y-6"
    >
      <div className="space-y-2">
        <ScalePicker scale="mood" value={values.mood} onChange={set('mood')} />
        <MoodMessage mood={values.mood} date={date} />
      </div>
      <ScalePicker scale="energy" value={values.energy} onChange={set('energy')} />
      <SleepTimes
        bedTime={values.bedTime}
        wakeTime={values.wakeTime}
        earlier={sleepMinutes}
        onChange={(times) => setValues((all) => ({ ...all, ...times }))}
        errors={errors}
      />
      <ScalePicker
        scale="sleepQuality"
        value={values.sleepQuality}
        onChange={set('sleepQuality')}
      />
      <DurationField
        label="Screen time"
        value={values.screenMinutes}
        onChange={set('screenMinutes')}
        hint="Your phone's settings can tell you."
        error={errors.screenMinutes}
      />
      <FormError error={save.error} />
      <div className="flex items-center gap-4">
        <Button type="submit" disabled={save.isPending || !hasChanged}>
          {save.isPending ? 'Saving…' : 'Save check-in'}
        </Button>
        <p role="status" className="text-sm text-muted">
          {hasSaved && !hasChanged && 'Saved'}
        </p>
      </div>
    </form>
  );
}

function Averages({ week }) {
  const { averages, exerciseMinutes } = week;
  const minutes = (value) => (value === null ? '–' : formatMinutes(Math.round(value)));
  const figures = [
    ['Sleep a night', minutes(averages.sleepMinutes)],
    ['Mood', averages.mood === null ? '–' : `${averages.mood} of 5`],
    ['Screen time a day', minutes(averages.screenMinutes)],
    ['Exercise in total', formatMinutes(exerciseMinutes)],
  ];
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-5">
      {figures.map(([label, value]) => (
        <div key={label}>
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="text-xl font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

const moodBars = (days) =>
  days.map(({ date, mood }) => ({
    date,
    figure: mood,
    summary: mood ? scales.mood.names[mood - 1] : 'no mood recorded',
    share: (mood ?? 0) / 5,
  }));

/** The longest night fills its column. */
function sleepBars(days) {
  const most = Math.max(...days.map((day) => day.sleepMinutes ?? 0), 1);
  return days.map(({ date, sleepMinutes }) => ({
    date,
    figure: sleepMinutes !== null && formatShort(sleepMinutes),
    summary: sleepMinutes === null ? 'no sleep recorded' : formatMinutes(sleepMinutes),
    share: (sleepMinutes ?? 0) / most,
  }));
}

export function CheckInPage() {
  const today = useToday();
  const [params, setParams] = useSearchParams();
  const asked = params.get('date');
  const date = /^\d{4}-\d{2}-\d{2}$/.test(asked ?? '') && asked < today ? asked : today;
  const query = useWeek(date);
  const go = (next) => setParams(next === today ? {} : { date: next });

  return (
    <>
      <PageHeader title="Lifestyle" description="A moment to notice how you are doing." />
      <PeriodNav
        unit="day"
        title={describeDay(date, today)}
        onPrevious={() => go(plusDays(date, -1))}
        onNext={date < today ? () => go(plusDays(date, 1)) : undefined}
      />
      <QueryStatus query={query}>
        {(week) => (
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CheckInForm key={date} day={week.days.find((day) => day.date === date)} />
            </Card>
            <div className="min-w-0 space-y-6">
              <Card>
                <h3 className="mb-4 font-display text-lg font-semibold">Week at a glance</h3>
                <Averages week={week} />
              </Card>
              <Card>
                <h3 className="mb-4 font-display text-lg font-semibold">Mood</h3>
                <WeekBars days={moodBars(week.days)} today={date} barClass="bg-area-lifestyle" />
              </Card>
              <Card>
                <h3 className="mb-4 font-display text-lg font-semibold">Sleep</h3>
                <WeekBars days={sleepBars(week.days)} today={date} barClass="bg-area-lifestyle" />
              </Card>
            </div>
          </div>
        )}
      </QueryStatus>
    </>
  );
}
