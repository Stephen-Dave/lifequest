import { Heart } from 'lucide-react';
import { Link } from 'react-router';
import { Card } from '../../components/Card.jsx';
import { Stars } from '../../components/StarRating.jsx';
import { describeDay } from '../../lib/dates.js';
import { ItemActions } from './ItemActions.jsx';
import { useKinds } from './kinds.js';
import { PartsProgress } from './PartsProgress.jsx';

export function ItemCard({ item, today }) {
  const kind = useKinds().kindOf(item.type);
  return (
    <Card className="flex flex-col">
      <p className="flex items-center gap-2 text-sm text-muted">
        <kind.icon aria-hidden className="size-4 text-area-entertainment" />
        <span className="min-w-0 wrap-anywhere">{kind.label}</span>
        {item.favourite && (
          <Heart
            role="img"
            aria-label="Favourite"
            className="ml-auto size-4 shrink-0 fill-area-lifestyle text-area-lifestyle"
          />
        )}
      </p>
      <h3 className="mt-1 font-display text-xl font-semibold wrap-anywhere">
        <Link to={`/entertainment/items/${item.id}`} className="hover:underline">
          {item.title}
        </Link>
      </h3>
      {item.creator && <p className="text-muted wrap-anywhere">{item.creator}</p>}
      <div className="mt-3 empty:hidden">
        <PartsProgress item={item} />
      </div>
      {item.status === 'done' ? (
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
          {item.rating ? (
            <Stars rating={item.rating} />
          ) : (
            <span className="text-sm text-muted">Not rated</span>
          )}
          {item.finishedOn && (
            <span className="text-sm text-muted">{describeDay(item.finishedOn, today)}</span>
          )}
        </div>
      ) : (
        <div className="mt-auto pt-4">
          <ItemActions item={item} today={today} />
        </div>
      )}
    </Card>
  );
}
