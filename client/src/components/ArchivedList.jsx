import { Button } from './Button.jsx';
import { Card } from './Card.jsx';
import { FormError } from './FormError.jsx';

function ArchivedRecord({ record, useSave }) {
  const restore = useSave(record);
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 p-2 pl-4">
      <span className="min-w-0 wrap-anywhere">{record.name}</span>
      <Button
        variant="quiet"
        aria-label={`Restore ${record.name}`}
        disabled={restore.isPending}
        onClick={() => restore.mutate({ archived: false })}
      >
        Restore
      </Button>
      <FormError error={restore.error} />
    </li>
  );
}

/** Archived records, folded away, each with a way back. `useSave` is their saving hook. */
export function ArchivedList({ records, useSave }) {
  if (records.length === 0) return null;
  return (
    <details className="mt-8">
      <summary className="min-h-11 cursor-pointer py-2 font-semibold">Archived</summary>
      <Card className="p-1!">
        <ul className="divide-y divide-line">
          {records.map((record) => (
            <ArchivedRecord key={record.id} record={record} useSave={useSave} />
          ))}
        </ul>
      </Card>
    </details>
  );
}
