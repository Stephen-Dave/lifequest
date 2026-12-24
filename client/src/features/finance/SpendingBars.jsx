import { formatKsh } from '../../lib/money.js';

/** Spending by category, largest first. Each bar is measured against the largest. */
export function SpendingBars({ spending }) {
  const most = spending[0].amount;
  return (
    <ul className="space-y-4">
      {spending.map(({ categoryId, name, amount }) => (
        <li key={categoryId}>
          <p className="mb-1.5 flex justify-between gap-4 text-sm">
            <span className="min-w-0 wrap-anywhere">{name}</span>
            <span className="shrink-0 font-semibold">{formatKsh(amount)}</span>
          </p>
          <span aria-hidden className="block h-2 overflow-hidden rounded-full bg-raised">
            <span
              className="block h-full rounded-full bg-area-finance transition-[width] duration-200"
              style={{ width: `${(amount / most) * 100}%` }}
            />
          </span>
        </li>
      ))}
    </ul>
  );
}
