import { Link } from 'react-router';
import { Button } from '../../components/Button.jsx';
import { Card } from '../../components/Card.jsx';
import { ProgressBar } from '../../components/ProgressBar.jsx';
import { formatMinutes } from '../../lib/minutes.js';
import { kinds, showsProgress } from './kinds.js';

export function ItemCard({ item, onLog }) {
  const kind = kinds[item.type];
  return (
    <Card className="flex flex-col">
      <p className="flex items-center gap-2 text-sm text-muted">
        <kind.icon aria-hidden className="size-4 text-area-learning" />
        {kind.label}
      </p>
      <h3 className="mt-1 font-display text-xl font-semibold wrap-anywhere">
        <Link to={`/learning/items/${item.id}`} className="hover:underline">
          {item.title}
        </Link>
      </h3>
      {item.creator && <p className="text-muted wrap-anywhere">{item.creator}</p>}
      {showsProgress(item) && (
        <div className="mt-4">
          <ProgressBar
            label={`Progress for ${item.title}`}
            text="Progress"
            value={item.progress}
            barClass="bg-area-learning"
          />
        </div>
      )}
      <div className="mt-auto flex items-center justify-between gap-3 pt-4">
        <p className="text-sm text-muted">
          {item.totalMinutes > 0 ? `${formatMinutes(item.totalMinutes)} so far` : 'No time yet'}
        </p>
        <Button variant="quiet" aria-label={`Log time for ${item.title}`} onClick={onLog}>
          Log time
        </Button>
      </div>
    </Card>
  );
}
