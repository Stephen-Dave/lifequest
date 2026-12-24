import { Pencil, PiggyBank, Plus } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../components/Button.jsx';
import { Card } from '../../components/Card.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { FormError } from '../../components/FormError.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { PeriodNav } from '../../components/PeriodNav.jsx';
import { ProgressBar } from '../../components/ProgressBar.jsx';
import { QueryStatus } from '../../components/QueryStatus.jsx';
import { formatMonth, shiftMonth } from '../../lib/dates.js';
import { formatKsh } from '../../lib/money.js';
import { BudgetDialog } from './BudgetDialog.jsx';
import { useBudgets, useCategories, useCopyBudgets } from './queries.js';
import { useMonth } from '../../lib/useMonth.js';

function BudgetCard({ budget, onEdit }) {
  const { name, limit, spent, remaining } = budget;
  return (
    <Card>
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-semibold wrap-anywhere">{name}</h3>
          <p className="font-display text-xl font-semibold wrap-anywhere">
            {remaining < 0 ? `${formatKsh(-remaining)} over` : `${formatKsh(remaining)} left`}
          </p>
        </div>
        <button
          type="button"
          aria-label={`Edit ${name} budget`}
          onClick={onEdit}
          className="-mt-2 -mr-2 grid size-11 shrink-0 place-items-center rounded-control hover:bg-raised"
        >
          <Pencil aria-hidden className="size-4" />
        </button>
      </div>
      <ProgressBar
        label={`${name} budget used`}
        text={`${formatKsh(spent)} of ${formatKsh(limit)}`}
        value={Math.floor((spent / limit) * 100)}
        barClass="bg-area-finance"
      />
    </Card>
  );
}

/** Offers the month before's limits when this month has none. */
function CopyBudgets({ month }) {
  const previous = shiftMonth(month, -1);
  const { data: budgets = [] } = useBudgets(previous);
  const copy = useCopyBudgets(month);
  if (budgets.length === 0) return null;
  return (
    <div className="mt-4 text-center">
      <Button variant="quiet" disabled={copy.isPending} onClick={() => copy.mutate(budgets)}>
        Use the same as {formatMonth(previous, 'MMMM')}
      </Button>
      <FormError error={copy.error} />
    </div>
  );
}

export function BudgetsPage() {
  const { month, nav } = useMonth();
  const query = useBudgets(month);
  const { data: categories = [] } = useCategories();
  const [editing, setEditing] = useState(null);

  const used = new Set(query.data?.map((budget) => budget.categoryId));
  const choices = categories.filter(
    ({ id, type, archived }) => type === 'expense' && !archived && !used.has(id),
  );

  return (
    <>
      <PageHeader
        title="Budgets"
        action={
          <Button disabled={choices.length === 0} onClick={() => setEditing({})}>
            <Plus aria-hidden className="size-5" />
            Add budget
          </Button>
        }
      />
      <PeriodNav {...nav} />
      <QueryStatus query={query}>
        {(budgets) =>
          budgets.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {budgets.map((budget) => (
                <BudgetCard
                  key={budget.categoryId}
                  budget={budget}
                  onEdit={() => setEditing({ budget })}
                />
              ))}
            </div>
          ) : (
            <>
              <EmptyState
                icon={PiggyBank}
                areaClass="text-area-finance"
                title="Give your spending a gentle limit"
              >
                Choose a category and an amount for the month. Your expenses are counted against it.
              </EmptyState>
              <CopyBudgets month={month} />
            </>
          )
        }
      </QueryStatus>
      {editing && (
        <BudgetDialog
          {...editing}
          choices={choices}
          month={month}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}
