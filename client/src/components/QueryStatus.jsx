import { Button } from './Button.jsx';
import { Card } from './Card.jsx';

/** Shows loading and error states, then calls `children` with the data. */
export function QueryStatus({ query, children }) {
  if (query.data !== undefined) return children(query.data);
  if (query.isPending) {
    return (
      <div role="status" className="animate-pulse space-y-3">
        <span className="sr-only">Loading…</span>
        {[1, 2, 3].map((row) => (
          <div key={row} className="h-16 rounded-card bg-raised" />
        ))}
      </div>
    );
  }
  return (
    <Card className="text-center">
      <p role="alert" className="mb-4">
        {query.error.message}
      </p>
      <Button variant="quiet" onClick={() => query.refetch()}>
        Try again
      </Button>
    </Card>
  );
}
