import { Moon } from 'lucide-react';
import { Field } from '../../components/Field.jsx';
import { formatMinutes, minutesBetween } from '../../lib/minutes.js';

/** When someone slept and woke, and how long that was. `earlier` is sleep recorded in hours. */
export function SleepTimes({ bedTime, wakeTime, earlier, onChange, errors }) {
  const length = bedTime && wakeTime && bedTime !== wakeTime && minutesBetween(bedTime, wakeTime);
  return (
    <div>
      <div className="grid grid-cols-2 gap-4">
        <Field
          label="Went to sleep"
          type="time"
          value={bedTime ?? ''}
          onChange={(event) => onChange({ bedTime: event.target.value || null })}
          error={errors.bedTime}
        />
        <Field
          label="Woke up"
          type="time"
          value={wakeTime ?? ''}
          onChange={(event) => onChange({ wakeTime: event.target.value || null })}
          error={errors.wakeTime}
        />
      </div>
      <p role="status" className="mt-2 flex items-center gap-2 text-sm text-muted">
        <Moon aria-hidden className="size-4 shrink-0 text-area-lifestyle" />
        {length ? (
          <span>
            <span className="font-semibold text-ink">{formatMinutes(length)}</span> of sleep
          </span>
        ) : (
          <span>
            {earlier && !bedTime && !wakeTime
              ? `${formatMinutes(earlier)} recorded before. Add times to replace it.`
              : 'Your hours of sleep are worked out from the times.'}
          </span>
        )}
      </p>
    </div>
  );
}
