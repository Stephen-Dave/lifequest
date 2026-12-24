import { ArrowLeft, Heart, Pencil } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Button } from '../../components/Button.jsx';
import { Card } from '../../components/Card.jsx';
import { FormError } from '../../components/FormError.jsx';
import { Notes } from '../../components/Notes.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { QueryStatus } from '../../components/QueryStatus.jsx';
import { StarRating } from '../../components/StarRating.jsx';
import { describeDay, useToday } from '../../lib/dates.js';
import { ItemActions } from './ItemActions.jsx';
import { ItemDialog } from './ItemDialog.jsx';
import { statuses, useKinds } from './kinds.js';
import { PartsProgress } from './PartsProgress.jsx';
import { useDeleteNote, useItem, useSaveItem, useSaveNote } from './queries.js';

function Opinion({ item }) {
  const save = useSaveItem(item);
  const shown = save.isPending ? { ...item, ...save.variables } : item;
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <StarRating
        rating={shown.rating}
        disabled={save.isPending}
        onChange={(rating) => save.mutate({ rating })}
      />
      <Button
        variant="quiet"
        aria-pressed={shown.favourite}
        disabled={save.isPending}
        onClick={() => save.mutate({ favourite: !item.favourite })}
      >
        <Heart
          aria-hidden
          className={`size-4 ${shown.favourite ? 'fill-area-lifestyle text-area-lifestyle' : ''}`}
        />
        Favourite
      </Button>
      <FormError error={save.error} />
    </div>
  );
}

function Item({ item }) {
  const today = useToday();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const kind = useKinds().kindOf(item.type);

  return (
    <>
      <PageHeader
        title={item.title}
        description={[kind.label, item.creator, statuses[item.status]].filter(Boolean).join(' · ')}
        action={
          <Button variant="quiet" onClick={() => setIsEditing(true)}>
            <Pencil aria-hidden className="size-4" />
            Edit
          </Button>
        }
      />
      <div className="grid gap-8 lg:grid-cols-[2fr_3fr]">
        <Card className="min-w-0 space-y-6 self-start">
          {item.finishedOn && (
            <p>
              <span className="block text-sm text-muted">Finished</span>
              <span className="text-lg font-semibold">{describeDay(item.finishedOn, today)}</span>
            </p>
          )}
          <PartsProgress item={item} />
          <Opinion item={item} />
          <ItemActions item={item} today={today} />
        </Card>
        <div className="min-w-0">
          <Notes item={item} today={today} useSave={useSaveNote} useDelete={useDeleteNote} />
        </div>
      </div>
      {isEditing && (
        <ItemDialog
          item={item}
          today={today}
          onClose={() => setIsEditing(false)}
          onDeleted={() => navigate('/entertainment', { replace: true })}
        />
      )}
    </>
  );
}

export function ItemPage() {
  const { id } = useParams();
  const query = useItem(id);
  return (
    <>
      <Link
        to="/entertainment"
        className="mb-2 inline-flex min-h-11 items-center gap-2 font-semibold text-primary"
      >
        <ArrowLeft aria-hidden className="size-4" />
        Entertainment
      </Link>
      <QueryStatus query={query}>{(item) => <Item key={item.id} item={item} />}</QueryStatus>
    </>
  );
}
