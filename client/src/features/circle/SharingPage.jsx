import { useNavigate, useOutletContext } from 'react-router';
import { Card } from '../../components/Card.jsx';
import { DeleteButton } from '../../components/DeleteButton.jsx';
import { FormError } from '../../components/FormError.jsx';
import { QueryStatus } from '../../components/QueryStatus.jsx';
import { groupByKind } from './kinds.js';
import { useChoices, useRemoveFriend, useSetShared } from './queries.js';

function ChoiceRow({ friend, record, group }) {
  const { title, progress, isShared } = record;
  const change = useSetShared(friend.id, record);
  const line = [group.describe(record), progress != null && `${progress}%`].filter(Boolean);
  return (
    <li className="py-1">
      <label className="flex min-h-12 cursor-pointer items-center gap-4 py-1">
        <span className="min-w-0 flex-1">
          <span className="block wrap-anywhere">{title}</span>
          <span className="block text-sm text-muted">{line.join(' · ')}</span>
        </span>
        <input
          type="checkbox"
          role="switch"
          checked={isShared}
          disabled={change.isPending}
          onChange={(event) => change.mutate(event.target.checked)}
          className="peer sr-only"
        />
        <span
          aria-hidden
          className="flex h-7 w-12 shrink-0 items-center rounded-full border border-control-line bg-raised p-0.5 outline-offset-2 transition-colors peer-checked:border-primary peer-checked:bg-primary peer-focus-visible:outline-2 peer-focus-visible:outline-primary peer-disabled:opacity-60 peer-checked:[&>span]:translate-x-5 peer-checked:[&>span]:bg-on-primary"
        >
          <span className="size-5 rounded-full bg-control-line transition-transform" />
        </span>
      </label>
      <FormError error={change.error} />
    </li>
  );
}

function RemoveFriend({ friend }) {
  const navigate = useNavigate();
  return (
    <Card>
      <h2 className="text-lg font-semibold">Remove {friend.name}</h2>
      <p className="mt-1 mb-4 text-muted">
        You both stop seeing what the other shares, and the chat is deleted for both of you.
      </p>
      <DeleteButton
        mutation={useRemoveFriend(friend.id)}
        label="Remove from Circle"
        confirmLabel="Remove and delete chat"
        warning="This cannot be undone."
        onDeleted={() => navigate('/circle', { replace: true })}
      />
    </Card>
  );
}

/** What this person lets the friend see. */
export function SharingPage() {
  const friend = useOutletContext();
  return (
    <div className="max-w-2xl space-y-6">
      <p className="text-muted">
        {friend.name} sees only what you switch on here. Your journal, notes, moods and amounts of
        money are never shared.
      </p>
      <QueryStatus query={useChoices(friend.id)}>
        {(records) =>
          records.length === 0 ? (
            <Card>
              <p className="text-muted">
                There is nothing to share yet. Books, habits, goals, savings and entertainment will
                appear here once you add them.
              </p>
            </Card>
          ) : (
            groupByKind(records).map((group) => (
              <Card key={group.kind}>
                <h2 className="flex items-center gap-2.5 text-lg font-semibold">
                  <span aria-hidden className={`size-3 rounded-full ${group.dot}`} />
                  {group.label}
                </h2>
                <p className="mb-2 text-sm text-muted">They see: {group.sees.toLowerCase()}.</p>
                <ul className="divide-y divide-line">
                  {group.records.map((record) => (
                    <ChoiceRow key={record.id} friend={friend} record={record} group={group} />
                  ))}
                </ul>
              </Card>
            ))
          )
        }
      </QueryStatus>
      <RemoveFriend friend={friend} />
    </div>
  );
}
