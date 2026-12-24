import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatDay } from '../../lib/dates.js';

const tick = { fill: 'var(--muted)', fontSize: 12 };
const corners = [4, 4, 0, 0];

/** One figure for each week, with the same figures as a table underneath. */
export default function WeeksChart({ weeks, field, metric }) {
  const show = (value) => (value === null ? 'Nothing recorded' : metric.format(value));

  function Details({ active, payload }) {
    if (!active || !payload?.length) return null;
    const week = payload[0].payload;
    return (
      <div className="rounded-control border border-line bg-surface px-3 py-2 text-sm shadow-lg">
        <p className="text-muted">Week of {formatDay(week.start, 'd MMM')}</p>
        <p className="font-semibold">{show(week[field])}</p>
      </div>
    );
  }

  return (
    <>
      <div className="h-64">
        <ResponsiveContainer>
          <BarChart
            data={weeks}
            margin={{ top: 4, right: 0, bottom: 0, left: 0 }}
            title={`${metric.label} by week`}
          >
            <CartesianGrid vertical={false} stroke="var(--line)" />
            <XAxis
              dataKey="start"
              tickFormatter={(start) => formatDay(start, 'd MMM')}
              tick={tick}
              tickLine={false}
              axisLine={{ stroke: 'var(--line)' }}
              minTickGap={12}
            />
            <YAxis
              width={48}
              domain={metric.domain}
              ticks={metric.ticks}
              allowDecimals={!metric.isWhole}
              tickFormatter={metric.axis}
              tick={tick}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={Details} cursor={{ fill: 'var(--raised)' }} />
            <Bar
              dataKey={field}
              fill={`var(--area-${metric.area})`}
              maxBarSize={28}
              radius={corners}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <details className="mt-3 text-sm">
        <summary className="min-h-11 cursor-pointer py-3 font-semibold">Show as a table</summary>
        <table className="w-full tabular-nums">
          <thead className="text-left text-muted">
            <tr>
              <th className="py-1.5 font-normal">Week of</th>
              <th className="py-1.5 text-right font-normal">{metric.label}</th>
            </tr>
          </thead>
          <tbody>
            {weeks.map((week) => (
              <tr key={week.start} className="border-t border-line">
                <th className="py-1.5 text-left font-normal">
                  {formatDay(week.start, 'd MMM yyyy')}
                </th>
                <td className="py-1.5 text-right">{show(week[field])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  );
}
