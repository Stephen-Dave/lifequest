import { Plus, Repeat } from 'lucide-react';
import { useState } from 'react';
import { ArchivedList } from '../../components/ArchivedList.jsx';
import { Button } from '../../components/Button.jsx';
import { Card } from '../../components/Card.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { QueryStatus } from '../../components/QueryStatus.jsx';
import { daysUntil, useToday } from '../../lib/dates.js';
import { HabitDialog } from './HabitDialog.jsx';
import { HabitRow } from './HabitRow.jsx';
import { listRoutines, useHabits, useSaveHabit } from './queries.js';

export function HabitsPage() {
  const today = useToday();
  const query = useHabits(today);
  const [editing, setEditing] = useState(null);

  const active = query.data?.filter((habit) => !habit.archived) ?? [];
  const archived = query.data?.filter((habit) => habit.archived) ?? [];
  const routines = listRoutines(active);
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
      <ArchivedList records={archived} useSave={useSaveHabit} />
      {editing && <HabitDialog {...editing} today={today} onClose={() => setEditing(null)} />}
    </>
  );
}
