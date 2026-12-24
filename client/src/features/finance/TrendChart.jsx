import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatMonth } from '../../lib/dates.js';
import { formatKsh } from '../../lib/money.js';

const series = [
  { key: 'income', label: 'Income', colour: 'var(--area-core)', dot: 'bg-area-core' },
  { key: 'expenses', label: 'Expenses', colour: 'var(--area-lifestyle)', dot: 'bg-area-lifestyle' },
];

const compact = new Intl.NumberFormat('en-KE', { notation: 'compact', maximumFractionDigits: 1 });
const tick = { fill: 'var(--muted)', fontSize: 12 };
const corners = [4, 4, 0, 0];

function Details({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const month = payload[0].payload;
  return (
    <div className="rounded-control border border-line bg-surface px-3 py-2 text-sm shadow-lg">
      <p className="mb-1 text-muted">{formatMonth(label)}</p>
      {series.map(({ key, label: name, dot }) => (
        <p key={key} className="flex items-center gap-2">
          <span className={`h-0.5 w-3 rounded-full ${dot}`} />
          <span className="font-semibold">{formatKsh(month[key])}</span>
          <span className="text-muted">{name}</span>
        </p>
      ))}
    </div>
  );
}

/** Income beside expenses for each month, with the same figures as a table underneath. */
export default function TrendChart({ months }) {
  return (
    <>
      <ul className="mb-4 flex gap-5 text-sm">
        {series.map(({ key, label, dot }) => (
          <li key={key} className="flex items-center gap-2">
            <span className={`size-3 rounded-sm ${dot}`} />
            {label}
          </li>
        ))}
      </ul>
      <div className="h-56">
        <ResponsiveContainer>
          <BarChart
            data={months}
            barGap={2}
            margin={{ top: 4, right: 0, bottom: 0, left: 0 }}
            title="Income and expenses by month"
          >
            <CartesianGrid vertical={false} stroke="var(--line)" />
            <XAxis
              dataKey="month"
              tickFormatter={(month) => formatMonth(month, 'MMM')}
              tick={tick}
              tickLine={false}
              axisLine={{ stroke: 'var(--line)' }}
            />
            <YAxis
              width={44}
              // Only the axis labels are rounded to shillings.
              tickFormatter={(cents) => compact.format(cents / 100)}
              tick={tick}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={Details} cursor={{ fill: 'var(--raised)' }} />
            {series.map(({ key, colour }) => (
              <Bar
                key={key}
                dataKey={key}
                fill={colour}
                maxBarSize={24}
                radius={corners}
                isAnimationActive={false}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
      <details className="mt-3 text-sm">
        <summary className="min-h-11 cursor-pointer py-3 font-semibold">Show as a table</summary>
        <table className="w-full tabular-nums">
          <thead className="text-left text-muted">
            <tr>
              <th className="py-1.5 font-normal">Month</th>
              <th className="py-1.5 text-right font-normal">Income</th>
              <th className="py-1.5 text-right font-normal">Expenses</th>
            </tr>
          </thead>
          <tbody>
            {months.map(({ month, income, expenses }) => (
              <tr key={month} className="border-t border-line">
                <th className="py-1.5 text-left font-normal">{formatMonth(month, 'MMM yyyy')}</th>
                <td className="py-1.5 text-right">{formatKsh(income)}</td>
                <td className="py-1.5 text-right">{formatKsh(expenses)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  );
}
