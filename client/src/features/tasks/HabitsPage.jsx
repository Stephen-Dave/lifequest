import { Plus, Repeat } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../components/Button.jsx';
import { Card } from '../../components/Card.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { FormError } from '../../components/FormError.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { QueryStatus } from '../../components/QueryStatus.jsx';
import { daysUntil, useToday } from '../../lib/dates.js';
import { HabitDialog } from './HabitDialog.jsx';
import { HabitRow } from './HabitRow.jsx';
import { useHabits, useSaveHabit } from './queries.js';

function ArchivedHabit({ habit }) {
  const restore = useSaveHabit(habit);
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 p-2 pl-4">
      <span className="min-w-0 wrap-anywhere">{habit.name}</span>
      <Button
        variant="quiet"
        disabled={restore.isPending}
        onClick={() => restore.mutate({ archived: false })}
      >
        Restore
      </Button>
      <FormError error={restore.error} />
    </li>
  );
}

export function HabitsPage() {
  const today = useToday();
  const query = useHabits(today);
  const [editing, setEditing] = useState(null);

  const active = query.data?.filter((habit) => !habit.archived) ?? [];
  const archived = query.data?.filter((habit) => habit.archived) ?? [];
  const routines = [...new Set(active.map((habit) => habit.routine))].filter(Boolean);
  const days = daysUntil(today, 7);

  // Named routines first, in the order they were created, then everything else.
  const groups = [...routines, '']
    .map((name) => ({ name, habits: active.filter((habit) => habit.routine === name) }))
    .filter((group) => group.habits.length > 0);

  return (
    <>
      <PageHeader
        title="Habits"
        action={
          <Button onClick={() => setEditing({})}>
            <Plus aria-hidden className="size-5" />
            Add habit
          </Button>
        }
      />
      <QueryStatus query={query}>
        {() =>
          groups.length ? (
            <div className="space-y-6">
              {groups.map(({ name, habits }) => (
                <section key={name}>
                  {(name || routines.length > 0) && (
                    <h2 className="mb-2 text-lg font-semibold">{name || 'Other habits'}</h2>
                  )}
                  <Card className="p-1!">
                    <ul className="divide-y divide-line">
                      {habits.map((habit) => (
                        <HabitRow
                          key={habit.id}
                          habit={habit}
                          days={days}
                          today={today}
                          onEdit={(chosen) => setEditing({ habit: chosen })}
                        />
                      ))}
                    </ul>
                  </Card>
                </section>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Repeat}
              areaClass="text-area-tasks"
              title="Start with one small habit"
            >
              Pick something easy to repeat. You can group habits into routines, such as Morning.
            </EmptyState>
          )
        }
      </QueryStatus>
      {archived.length > 0 && (
        <details className="mt-8">
          <summary className="min-h-11 cursor-pointer py-2 font-semibold">Archived</summary>
          <Card className="p-1!">
            <ul className="divide-y divide-line">
              {archived.map((habit) => (
                <ArchivedHabit key={habit.id} habit={habit} />
              ))}
            </ul>
          </Card>
        </details>
      )}
      {editing && (
        <HabitDialog
          {...editing}
          today={today}
          routines={routines}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}
