import { formatDay } from '../../lib/dates.js';

/** Planned habits done on each of the last seven days. A quiet day is simply an empty column. */
export function HabitWeek({ week }) {
  return (
    <ol className="flex gap-2">
      {week.map(({ date, planned, done }, index) => {
        const isToday = index === week.length - 1;
        const summary = planned ? `${done} of ${planned} habits done` : 'no habits planned';
        return (
          <li
            key={date}
            title={`${formatDay(date)}: ${summary}`}
            className={`flex-1 text-center text-xs ${isToday ? 'font-semibold' : 'text-muted'}`}
          >
            <span className="sr-only">{`${formatDay(date)}: ${summary}`}</span>
            <span aria-hidden className="block h-4">
              {planned > 0 && `${done}/${planned}`}
            </span>
            <span
              aria-hidden
              className="mt-1 mb-1.5 flex h-20 items-end overflow-hidden rounded-md bg-raised"
            >
              <span
                className="block w-full rounded-t-sm bg-area-tasks transition-[height] duration-200"
                style={{ height: planned ? `${(done / planned) * 100}%` : 0 }}
              />
            </span>
            <span aria-hidden>{formatDay(date, 'EEEEE')}</span>
          </li>
        );
      })}
    </ol>
  );
}
