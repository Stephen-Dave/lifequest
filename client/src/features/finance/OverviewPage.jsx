import { Plus } from 'lucide-react';
import { lazy, Suspense, useState } from 'react';
import { Button } from '../../components/Button.jsx';
import { Card } from '../../components/Card.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { PeriodNav } from '../../components/PeriodNav.jsx';
import { QueryStatus } from '../../components/QueryStatus.jsx';
import { shiftMonth } from '../../lib/dates.js';
import { formatKsh } from '../../lib/money.js';
import { useSummary, useTrends } from './queries.js';
import { SpendingBars } from './SpendingBars.jsx';
import { StartingBalanceDialog } from './StartingBalanceDialog.jsx';
import { TransactionDialog } from './TransactionDialog.jsx';
import { useMonth } from '../../lib/useMonth.js';

// The chart library is large, so it loads only when this page is opened.
const TrendChart = lazy(() => import('./TrendChart.jsx'));

function Balance({ summary, onEdit }) {
  return (
    <Card className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="text-sm text-muted">Available balance</p>
        <p className="font-display text-[2rem] leading-tight font-semibold wrap-anywhere">
          {formatKsh(summary.balance)}
        </p>
        <p className="mt-1 text-sm text-muted">Based on your records, over all time</p>
      </div>
      <Button variant="quiet" onClick={onEdit}>
        {summary.startingBalance === 0 ? 'Set starting balance' : 'Edit starting balance'}
      </Button>
    </Card>
  );
}

function MonthTotals({ summary }) {
  const figures = [
    ['Money in', summary.income],
    ['Money out', summary.expenses],
    ['Set aside', summary.saved],
  ];
  return (
    <dl className="grid gap-3 sm:grid-cols-3 sm:gap-4">
      {figures.map(([label, cents]) => (
        <Card key={label} className="flex items-baseline justify-between gap-3 sm:block">
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="text-xl font-semibold wrap-anywhere">{formatKsh(cents)}</dd>
        </Card>
      ))}
    </dl>
  );
}

export function OverviewPage() {
  const { month, entryDate, nav } = useMonth();
  const summary = useSummary(month);
  const trends = useTrends(shiftMonth(month, -5), month);
  const [open, setOpen] = useState(null);
  const close = () => setOpen(null);

  return (
    <>
      <PageHeader
        title="Finance"
        action={
          <Button onClick={() => setOpen('transaction')}>
            <Plus aria-hidden className="size-5" />
            Add transaction
          </Button>
        }
      />
      <QueryStatus query={summary}>
        {(data) => (
          <>
            <Balance summary={data} onEdit={() => setOpen('balance')} />
            <PeriodNav {...nav} />
            <MonthTotals summary={data} />
            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <Card className="min-w-0">
                <h3 className="mb-4 font-display text-lg font-semibold">Where it went</h3>
                {data.spending.length ? (
                  <SpendingBars spending={data.spending} />
                ) : (
                  <p className="text-muted">
                    Expenses will be grouped by category here. You enter everything yourself:
                    LifeQuest never connects to a bank or M-Pesa.
                  </p>
                )}
              </Card>
              <Card className="min-w-0">
                <h3 className="mb-4 font-display text-lg font-semibold">Six months</h3>
                <QueryStatus query={trends}>
                  {(months) =>
                    months.some(({ income, expenses }) => income || expenses) ? (
                      <Suspense fallback={<div className="h-72" />}>
                        <TrendChart months={months} />
                      </Suspense>
                    ) : (
                      <p className="text-muted">
                        Income and expenses will be compared month by month here.
                      </p>
                    )
                  }
                </QueryStatus>
              </Card>
            </div>
            {open === 'balance' && (
              <StartingBalanceDialog cents={data.startingBalance} onClose={close} />
            )}
          </>
        )}
      </QueryStatus>
      {open === 'transaction' && <TransactionDialog today={entryDate} onClose={close} />}
    </>
  );
}
