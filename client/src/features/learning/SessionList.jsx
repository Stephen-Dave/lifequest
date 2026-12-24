import { describeDay } from '../../lib/dates.js';
import { formatMinutes } from '../../lib/minutes.js';

/** Sessions that open for editing. Item titles are shown when the sessions carry them. */
export function SessionList({ sessions, today, onEdit }) {
  return (
    <ul className="divide-y divide-line">
      {sessions.map((session) => {
        const day = describeDay(session.date, today);
        return (
          <li key={session.id} className="py-1">
            <button
              type="button"
              onClick={() => onEdit(session)}
              className="flex min-h-11 w-full items-start justify-between gap-4 rounded-control px-2 py-2 text-left hover:bg-raised"
            >
              <span className="min-w-0">
                <span className="block wrap-anywhere">{session.itemTitle ?? day}</span>
                {session.itemTitle !== undefined && (
                  <span className="block text-sm text-muted">{day}</span>
                )}
                {session.note && (
                  <span className="mt-0.5 block text-sm whitespace-pre-wrap text-muted wrap-anywhere">
                    {session.note}
                  </span>
                )}
              </span>
              <span className="shrink-0 font-semibold">{formatMinutes(session.minutes)}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
