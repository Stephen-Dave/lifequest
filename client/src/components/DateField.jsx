import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import {
  formatDay,
  formatMonth,
  plusDays,
  plusMonths,
  todayText,
  weekdayOf,
} from '../lib/dates.js';
import { PickerField } from './PickerField.jsx';

const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
/** Weeks start on Monday, as they do in the summaries. */
const daysSinceMonday = (day) => (weekdayOf(day) + 6) % 7;

/** Six weeks, so the calendar keeps its height from month to month. */
function weeksOf(month) {
  const first = plusDays(`${month}-01`, -daysSinceMonday(`${month}-01`));
  return Array.from({ length: 6 }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => plusDays(first, week * 7 + day)),
  );
}

/**
 * `current` is the day the arrow keys are on. It also decides the month on show. `closing` makes a
 * button close the calendar.
 */
function Calendar({ chosen, max, isOptional, onChoose, closing }) {
  const today = todayText();
  const [current, setCurrent] = useState(chosen || today);
  const days = useRef(null);
  const month = current.slice(0, 7);
  const isTooLate = (day) => Boolean(max) && day > max;
  const move = (day) => setCurrent(isTooLate(day) ? max : day);
  const focusCurrent = () => days.current.querySelector('[tabindex="0"]').focus();

  // Opening it goes straight to the days.
  useEffect(focusCurrent, []);

  function handleKeyDown(event) {
    const weekday = daysSinceMonday(current);
    const target = {
      ArrowLeft: () => plusDays(current, -1),
      ArrowRight: () => plusDays(current, 1),
      ArrowUp: () => plusDays(current, -7),
      ArrowDown: () => plusDays(current, 7),
      Home: () => plusDays(current, -weekday),
      End: () => plusDays(current, 6 - weekday),
      PageUp: () => plusMonths(current, -1),
      PageDown: () => plusMonths(current, 1),
    }[event.key];
    if (!target) return;
    event.preventDefault();
    // Drawn at once, so the day exists before it is focused.
    flushSync(() => move(target()));
    focusCurrent();
  }

  const arrow =
    'grid size-10 place-items-center rounded-control transition-colors hover:bg-primary/15 disabled:opacity-40 disabled:hover:bg-transparent';
  const foot =
    'min-h-10 rounded-control px-3 text-sm font-semibold text-primary transition-colors hover:bg-primary/15 disabled:opacity-40';
  return (
    <>
      <div className="flex items-center justify-between">
        <button
          type="button"
          aria-label="Previous month"
          onClick={() => move(plusMonths(current, -1))}
          className={arrow}
        >
          <ChevronLeft aria-hidden className="size-5" />
        </button>
        <p aria-live="polite" className="font-display font-semibold">
          {formatMonth(month)}
        </p>
        <button
          type="button"
          aria-label="Next month"
          disabled={Boolean(max) && month >= max.slice(0, 7)}
          onClick={() => move(plusMonths(current, 1))}
          className={arrow}
        >
          <ChevronRight aria-hidden className="size-5" />
        </button>
      </div>
      <table role="grid" aria-label={formatMonth(month)} className="w-full table-fixed text-center">
        <thead>
          <tr>
            {weekdays.map((name) => (
              <th key={name} scope="col" abbr={name} className="h-8 text-xs font-medium text-muted">
                {name.slice(0, 2)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody ref={days} onKeyDown={handleKeyDown}>
          {weeksOf(month).map((week) => (
            <tr key={week[0]}>
              {week.map((day) => (
                <td key={day} aria-selected={day === chosen} className="p-0">
                  <button
                    type="button"
                    tabIndex={day === current ? 0 : -1}
                    aria-label={formatDay(day, 'EEEE d MMMM yyyy')}
                    aria-current={day === today ? 'date' : undefined}
                    disabled={isTooLate(day)}
                    onClick={() => onChoose(day)}
                    {...closing}
                    className={`h-10 w-full rounded-control tabular-nums transition-colors disabled:opacity-40 ${
                      day === chosen
                        ? 'bg-primary font-semibold text-on-primary'
                        : `enabled:hover:bg-primary/15 ${day.startsWith(month) ? '' : 'text-muted'} ${day === today ? 'font-bold text-primary inset-ring-2 inset-ring-primary/50' : ''}`
                    }`}
                  >
                    {Number(day.slice(8))}
                  </button>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-1 flex justify-between border-t border-line pt-1">
        <button
          type="button"
          disabled={isTooLate(today)}
          onClick={() => onChoose(today)}
          {...closing}
          className={foot}
        >
          Today
        </button>
        {isOptional && (
          <button type="button" onClick={() => onChoose('')} {...closing} className={foot}>
            No date
          </button>
        )}
      </div>
    </>
  );
}

/** A date for a form, typed or picked from a calendar. Days after `max` cannot be picked. */
export function DateField({ defaultValue = '', max, isOptional, ...props }) {
  const [value, setValue] = useState(defaultValue);
  return (
    <PickerField
      type="date"
      icon={CalendarDays}
      action="Choose a date"
      width="w-76"
      value={value}
      max={max}
      onChange={(event) => setValue(event.target.value)}
      {...props}
    >
      {(closing) => (
        <Calendar
          chosen={value}
          max={max}
          isOptional={isOptional}
          onChoose={setValue}
          closing={closing}
        />
      )}
    </PickerField>
  );
}
