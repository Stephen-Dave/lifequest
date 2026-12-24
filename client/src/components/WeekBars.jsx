import { formatDay } from '../lib/dates.js';

/**
 * Daily columns, usually seven. Each day has a `date`, a `figure` shown above it, a `summary` for
 * screen readers, and a `share` of the full height from 0 to 1. A quiet day is an empty column.
 * `isCompact` fits a whole month, with thin columns and only a few dates.
 */
export function WeekBars({ days, today, barClass, isCompact }) {
  return (
    <ol className={`flex ${isCompact ? 'gap-0.5' : 'gap-2'}`}>
      {days.map(({ date, figure, summary, share }, index) => (
        <li
          key={date}
          title={`${formatDay(date)}: ${summary}`}
          className={`min-w-0 flex-1 text-center text-xs ${date === today ? 'font-semibold' : 'text-muted'}`}
        >
          <span className="sr-only">{`${formatDay(date)}: ${summary}`}</span>
          <span aria-hidden className="block h-4 whitespace-nowrap">
            {!isCompact && figure}
          </span>
          <span
            aria-hidden
            className="mt-1 mb-1.5 flex h-20 items-end overflow-hidden rounded-sm bg-raised"
          >
            <span
              className={`block w-full rounded-t-sm transition-[height] duration-200 ${barClass}`}
              style={{ height: `${share * 100}%` }}
            />
          </span>
          <span aria-hidden className="whitespace-nowrap">
            {isCompact ? index % 7 === 0 && formatDay(date, 'd') : formatDay(date, 'EEEEE')}
          </span>
        </li>
      ))}
    </ol>
  );
}
