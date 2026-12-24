import { Pencil, PiggyBank, Plus } from 'lucide-react';
import { useState } from 'react';
import { ArchivedList } from '../../components/ArchivedList.jsx';
import { Button } from '../../components/Button.jsx';
import { Card } from '../../components/Card.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { ProgressBar } from '../../components/ProgressBar.jsx';
import { QueryStatus } from '../../components/QueryStatus.jsx';
import { formatDay, useToday } from '../../lib/dates.js';
import { formatKsh } from '../../lib/money.js';
import { useSaveSavingsGoal, useSavingsGoals } from './queries.js';
import { SavingsGoalDialog } from './SavingsGoalDialog.jsx';
import { TransactionDialog } from './TransactionDialog.jsx';

function SavingsCard({ goal, onEdit, onRecord }) {
  return (
    <Card>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="font-sans font-semibold wrap-anywhere">{goal.name}</h2>
          <p className="font-display text-2xl font-semibold wrap-anywhere">
            {formatKsh(goal.saved)}
          </p>
        </div>
        <button
          type="button"
          aria-label={`Edit ${goal.name}`}
          onClick={onEdit}
          className="-mt-2 -mr-2 grid size-11 shrink-0 place-items-center rounded-control hover:bg-raised"
        >
          <Pencil aria-hidden className="size-4" />
        </button>
      </div>
      <div className="mt-3 mb-4">
        <ProgressBar
          label={`Progress for ${goal.name}`}
          text={`of ${formatKsh(goal.target)}${
            goal.targetDate ? ` by ${formatDay(goal.targetDate, 'd MMM yyyy')}` : ''
          }`}
          value={goal.progress}
          barClass="bg-area-finance"
        />
      </div>
      <Button variant="quiet" aria-label={`Add or take out for ${goal.name}`} onClick={onRecord}>
        Add or take out
      </Button>
    </Card>
  );
}

export function SavingsPage() {
  const today = useToday();
  const query = useSavingsGoals();
  // What is open in a dialog: its `type`, and the goal it is for, if any.
  const [open, setOpen] = useState(null);
  const close = () => setOpen(null);

  return (
    <>
      <PageHeader
        title="Savings"
        action={
          <Button onClick={() => setOpen({ type: 'goal' })}>
            <Plus aria-hidden className="size-5" />
            Add savings goal
          </Button>
        }
      />
      <QueryStatus query={query}>
        {(goals) => {
          const active = goals.filter((goal) => !goal.archived);
          return (
            <>
              {active.length ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {active.map((goal) => (
                    <SavingsCard
                      key={goal.id}
                      goal={goal}
                      onEdit={() => setOpen({ type: 'goal', goal })}
                      onRecord={() => setOpen({ type: 'transaction', goal })}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={PiggyBank}
                  areaClass="text-area-finance"
                  title="What are you saving for?"
                >
                  Name it, set a target, and record what you put aside. The money itself stays
                  wherever you keep it.
                </EmptyState>
              )}
              <ArchivedList
                records={goals.filter((goal) => goal.archived)}
                useSave={useSaveSavingsGoal}
              />
            </>
          );
        }}
      </QueryStatus>
      {open?.type === 'goal' && <SavingsGoalDialog goal={open.goal} onClose={close} />}
      {open?.type === 'transaction' && (
        <TransactionDialog
          type="saving"
          savingsGoalId={open.goal.id}
          today={today}
          onClose={close}
        />
      )}
    </>
  );
}
