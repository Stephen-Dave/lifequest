import { Dumbbell, HeartPulse, Palette, Plus } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../components/Button.jsx';
import { Card } from '../../components/Card.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { PeriodNav } from '../../components/PeriodNav.jsx';
import { QueryStatus } from '../../components/QueryStatus.jsx';
import { describeDay } from '../../lib/dates.js';
import { formatMinutes } from '../../lib/minutes.js';
import { useMonth } from '../../lib/useMonth.js';
import { ActivityDialog } from './ActivityDialog.jsx';
import { useActivities } from './queries.js';

const kinds = {
  exercise: { label: 'Exercise', icon: Dumbbell },
  recreation: { label: 'Recreation', icon: Palette },
};

function ActivityRow({ activity, today, onEdit }) {
  const { label, icon: Icon } = kinds[activity.kind];
  return (
    <li className="py-1">
      <button
        type="button"
        onClick={onEdit}
        className="flex min-h-11 w-full items-start gap-4 rounded-control px-2 py-2 text-left hover:bg-raised"
      >
        <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-area-lifestyle" />
        <span className="min-w-0 flex-1">
          <span className="block wrap-anywhere">{activity.name}</span>
          <span className="block text-sm text-muted">
            {label} · {describeDay(activity.date, today)}
          </span>
        </span>
        <span className="shrink-0 font-semibold">{formatMinutes(activity.minutes)}</span>
      </button>
    </li>
  );
}

export function ActivitiesPage() {
  const { today, month, entryDate, nav } = useMonth();
  const query = useActivities(month);
  const [editing, setEditing] = useState(null);

  return (
    <>
      <PageHeader
        title="Activities"
        action={
          <Button onClick={() => setEditing({})}>
            <Plus aria-hidden className="size-5" />
            Add activity
          </Button>
        }
      />
      <PeriodNav {...nav} />
      <QueryStatus query={query}>
        {({ activities, exerciseMinutes, recreationMinutes }) =>
          activities.length ? (
            <>
              <dl className="mb-6 grid grid-cols-2 gap-4">
                <Card>
                  <dt className="text-sm text-muted">Exercise</dt>
                  <dd className="text-xl font-semibold">{formatMinutes(exerciseMinutes)}</dd>
                </Card>
                <Card>
                  <dt className="text-sm text-muted">Recreation</dt>
                  <dd className="text-xl font-semibold">{formatMinutes(recreationMinutes)}</dd>
                </Card>
              </dl>
              <Card className="px-3! py-1!">
                <ul className="divide-y divide-line">
                  {activities.map((activity) => (
                    <ActivityRow
                      key={activity.id}
                      activity={activity}
                      today={today}
                      onEdit={() => setEditing({ activity })}
                    />
                  ))}
                </ul>
              </Card>
            </>
          ) : (
            <EmptyState
              icon={HeartPulse}
              areaClass="text-area-lifestyle"
              title="Anything that moved or rested you"
            >
              A walk, a workout, painting, time with friends. It all counts.
            </EmptyState>
          )
        }
      </QueryStatus>
      {editing && (
        <ActivityDialog {...editing} today={entryDate} onClose={() => setEditing(null)} />
      )}
    </>
  );
}
