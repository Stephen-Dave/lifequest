import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { Button } from '../../components/Button.jsx';
import { Card } from '../../components/Card.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { PeriodNav } from '../../components/PeriodNav.jsx';
import { QueryStatus } from '../../components/QueryStatus.jsx';
import { WeekBars } from '../../components/WeekBars.jsx';
import { formatDay, plusDays, useToday } from '../../lib/dates.js';
import { formatMinutes, formatShort } from '../../lib/minutes.js';
import { useKinds } from './kinds.js';
import { useItems, useWeek } from './queries.js';
import { SessionDialog } from './SessionDialog.jsx';
import { SessionList } from './SessionList.jsx';

/** Minutes on each day, ready to draw. The busiest day fills its column. */
function toBars(days) {
  const most = Math.max(...days.map((day) => day.minutes), 1);
  return days.map(({ date, minutes }) => ({
    date,
    figure: minutes > 0 && formatShort(minutes),
    summary: minutes > 0 ? formatMinutes(minutes) : 'no time recorded',
    share: minutes / most,
  }));
}

function Week({ week, today, onMove, onEdit }) {
  const { kindOf } = useKinds();
  const end = plusDays(week.start, 6);
  const isCurrent = today >= week.start && today <= end;

  return (
    <>
      <PeriodNav
        unit="week"
        title={
          isCurrent
            ? 'This week'
            : `${formatDay(week.start, 'd MMM')} to ${formatDay(end, 'd MMM yyyy')}`
        }
        onPrevious={() => onMove(plusDays(week.start, -7))}
        onNext={end < today ? () => onMove(plusDays(week.start, 7)) : undefined}
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <p className="font-display text-2xl font-semibold">{formatMinutes(week.minutes)}</p>
          <p className="mb-5 text-sm text-muted">of learning</p>
          <WeekBars days={toBars(week.days)} today={today} barClass="bg-area-learning" />
          {week.types.length > 0 && (
            <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
              {week.types.map(({ type, minutes }) => (
                <div key={type} className="flex justify-between gap-4">
                  <dt className="text-muted">{kindOf(type).plural}</dt>
                  <dd className="font-semibold">{formatMinutes(minutes)}</dd>
                </div>
              ))}
            </dl>
          )}
        </Card>
        <Card className="self-start px-3! py-2!">
          {week.sessions.length > 0 ? (
            <SessionList sessions={week.sessions} today={today} onEdit={onEdit} />
          ) : (
            <p className="px-2 py-4 text-muted">
              {isCurrent
                ? 'Time you log this week will be listed here.'
                : 'No time was recorded this week.'}
            </p>
          )}
        </Card>
      </div>
    </>
  );
}

export function TimePage() {
  const today = useToday();
  const [params, setParams] = useSearchParams();
  const chosen = params.get('week') ?? today;
  const query = useWeek(chosen);
  const { data: items } = useItems();
  // The session being edited, or {} for a new one.
  const [editing, setEditing] = useState(null);

  return (
    <>
      <PageHeader
        title="Learning time"
        description={items?.length === 0 ? 'Add something to your library first.' : undefined}
        action={
          <Button disabled={!items?.length} onClick={() => setEditing({})}>
            <Plus aria-hidden className="size-5" />
            Log time
          </Button>
        }
      />
      <QueryStatus query={query}>
        {(week) => (
          <Week
            week={week}
            today={today}
            onMove={(start) => setParams(start > plusDays(today, -7) ? {} : { week: start })}
            onEdit={(session) => setEditing({ session })}
          />
        )}
      </QueryStatus>
      {editing && <SessionDialog {...editing} today={today} onClose={() => setEditing(null)} />}
    </>
  );
}
