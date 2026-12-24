import { Plus, Wallet } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { Button } from '../../components/Button.jsx';
import { Card } from '../../components/Card.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { Field } from '../../components/Field.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { PeriodNav } from '../../components/PeriodNav.jsx';
import { QueryStatus } from '../../components/QueryStatus.jsx';
import { describeDay } from '../../lib/dates.js';
import { formatKsh } from '../../lib/money.js';
import { useCategories, useSavingsGoals, useTransactions } from './queries.js';
import { TransactionDialog } from './TransactionDialog.jsx';
import { useMonth } from '../../lib/useMonth.js';

const typeNames = { income: 'Income', expense: 'Expense', saving: 'Savings' };

/** Money in is marked with a plus. Money leaving the balance is marked with a minus. */
function signedAmount({ type, amount }) {
  const change = type === 'income' ? amount : -amount;
  return change > 0 ? `+${formatKsh(change)}` : formatKsh(change);
}

function TransactionRow({ transaction, linkName, onEdit }) {
  const { type, amount, description } = transaction;
  const kind = type === 'saving' && amount < 0 ? 'Taken from savings' : typeNames[type];
  return (
    <li className="py-1">
      <button
        type="button"
        onClick={onEdit}
        className="flex min-h-11 w-full items-start justify-between gap-4 rounded-control px-2 py-2 text-left hover:bg-raised"
      >
        <span className="min-w-0">
          <span className="block wrap-anywhere">{description || linkName}</span>
          <span className="block text-sm text-muted wrap-anywhere">
            {description ? `${kind} · ${linkName}` : kind}
          </span>
        </span>
        <span className="shrink-0 font-semibold tabular-nums">{signedAmount(transaction)}</span>
      </button>
    </li>
  );
}

/** Groups a list already in date order into [day, transactions] pairs. */
const groupByDay = (transactions) => [
  ...Map.groupBy(transactions, (transaction) => transaction.date),
];

export function TransactionsPage() {
  const { today, month, entryDate, nav } = useMonth();
  const query = useTransactions(month);
  const { data: categories = [] } = useCategories();
  const { data: goals = [] } = useSavingsGoals();
  // A type, a category ID, or everything.
  const [filter, setFilter] = useState('');
  const [editing, setEditing] = useState(null);

  const names = new Map([...categories, ...goals].map(({ id, name }) => [id, name]));
  const linkOf = (transaction) => transaction.categoryId ?? transaction.savingsGoalId;

  return (
    <>
      <PageHeader
        title="Transactions"
        action={
          <Button onClick={() => setEditing({})}>
            <Plus aria-hidden className="size-5" />
            Add transaction
          </Button>
        }
      />
      <PeriodNav {...nav} />
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <Field
          as="select"
          label="Show"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          className="w-full sm:w-64"
        >
          <option value="">Everything</option>
          {Object.entries(typeNames).map(([value, label]) => (
            <option key={value} value={value}>
              {value === 'expense' ? 'All expenses' : value === 'income' ? 'All income' : label}
            </option>
          ))}
          {['expense', 'income'].map((type) => (
            <optgroup key={type} label={`${typeNames[type]} categories`}>
              {categories
                .filter((category) => category.type === type)
                .map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
            </optgroup>
          ))}
        </Field>
        <Link
          to="/settings/categories"
          className="inline-flex min-h-11 items-center font-semibold text-primary"
        >
          Edit categories
        </Link>
      </div>
      <QueryStatus query={query}>
        {(transactions) => {
          if (transactions.length === 0) {
            return (
              <EmptyState
                icon={Wallet}
                areaClass="text-area-finance"
                title="Nothing recorded for this month"
              >
                Add money that came in, went out or was set aside. A few seconds each is enough.
              </EmptyState>
            );
          }
          const shown = transactions.filter(
            (entry) => !filter || entry.type === filter || linkOf(entry) === filter,
          );
          if (shown.length === 0) {
            return (
              <p className="text-muted">Nothing matches this month. Try showing everything.</p>
            );
          }
          return (
            <div className="space-y-6">
              {groupByDay(shown).map(([day, entries]) => (
                <section key={day}>
                  <h3 className="mb-2 font-semibold">{describeDay(day, today)}</h3>
                  <Card className="px-3! py-1!">
                    <ul className="divide-y divide-line">
                      {entries.map((transaction) => (
                        <TransactionRow
                          key={transaction.id}
                          transaction={transaction}
                          linkName={names.get(linkOf(transaction)) ?? ''}
                          onEdit={() => setEditing({ transaction })}
                        />
                      ))}
                    </ul>
                  </Card>
                </section>
              ))}
            </div>
          );
        }}
      </QueryStatus>
      {editing && (
        <TransactionDialog {...editing} today={entryDate} onClose={() => setEditing(null)} />
      )}
    </>
  );
}
