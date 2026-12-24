import { Plus, Target } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../components/Button.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { QueryStatus } from '../../components/QueryStatus.jsx';
import { GoalCard } from './GoalCard.jsx';
import { GoalDialog } from './GoalDialog.jsx';
import { useGoals } from './queries.js';

export function GoalsPage() {
  const query = useGoals();
  const [editing, setEditing] = useState(null);

  const renderGoals = (goals) => (
    <div className="grid gap-4 md:grid-cols-2">
      {goals.map((goal) => (
        <GoalCard key={goal.id} goal={goal} onEdit={(chosen) => setEditing({ goal: chosen })} />
      ))}
    </div>
  );

  return (
    <>
      <PageHeader
        title="Goals"
        action={
          <Button onClick={() => setEditing({})}>
            <Plus aria-hidden className="size-5" />
            Add goal
          </Button>
        }
      />
      <QueryStatus query={query}>
        {(goals) => {
          const active = goals.filter((goal) => goal.status === 'active');
          const achieved = goals.filter((goal) => goal.status === 'done');
          return (
            <>
              <h2 className="sr-only">In progress</h2>
              {active.length ? (
                renderGoals(active)
              ) : (
                <EmptyState
                  icon={Target}
                  areaClass="text-area-tasks"
                  title="What would you like to work towards?"
                >
                  Give a goal a target, a few milestones, or just a name.
                </EmptyState>
              )}
              {achieved.length > 0 && (
                <section className="mt-10">
                  <h2 className="mb-3 text-lg font-semibold">Achieved</h2>
                  {renderGoals(achieved)}
                </section>
              )}
            </>
          );
        }}
      </QueryStatus>
      {editing && <GoalDialog {...editing} onClose={() => setEditing(null)} />}
    </>
  );
}
