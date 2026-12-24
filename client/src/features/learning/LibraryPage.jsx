import { BookOpen, Plus } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { Button } from '../../components/Button.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { QueryStatus } from '../../components/QueryStatus.jsx';
import { useToday } from '../../lib/dates.js';
import { ItemCard } from './ItemCard.jsx';
import { ItemDialog } from './ItemDialog.jsx';
import { kinds, statuses } from './kinds.js';
import { useItems } from './queries.js';
import { SessionDialog } from './SessionDialog.jsx';

function TypeFilter({ type, onChange }) {
  const choices = [['', 'All'], ...Object.entries(kinds).map(([key, kind]) => [key, kind.plural])];
  return (
    <div role="group" aria-label="Show" className="mb-6 flex flex-wrap gap-2">
      {choices.map(([value, label]) => (
        <button
          key={value}
          type="button"
          aria-pressed={type === value}
          onClick={() => onChange(value)}
          className="min-h-11 rounded-full border border-control-line px-4 text-sm font-semibold transition-colors hover:bg-raised aria-pressed:border-area-learning aria-pressed:bg-area-learning aria-pressed:text-surface"
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export function LibraryPage() {
  const today = useToday();
  const query = useItems();
  const [params, setParams] = useSearchParams();
  const [isAdding, setIsAdding] = useState(false);
  const [loggingId, setLoggingId] = useState(null);
  const chosen = params.get('type');
  const type = Object.hasOwn(kinds, chosen ?? '') ? chosen : '';

  return (
    <>
      <PageHeader
        title="Learning"
        action={
          <Button onClick={() => setIsAdding(true)}>
            <Plus aria-hidden className="size-5" />
            Add to library
          </Button>
        }
      />
      <QueryStatus query={query}>
        {(items) => {
          if (items.length === 0) {
            return (
              <EmptyState
                icon={BookOpen}
                areaClass="text-area-learning"
                title="What would you like to learn?"
              >
                Add a book, a podcast, a video, a course, a skill or some music to practise.
              </EmptyState>
            );
          }
          const shown = items.filter((item) => !type || item.type === type);
          return (
            <>
              <TypeFilter
                type={type}
                onChange={(next) => setParams(next ? { type: next } : {}, { replace: true })}
              />
              {shown.length === 0 && (
                <p className="text-muted">Nothing here yet. Try another type, or add one.</p>
              )}
              <div className="space-y-10">
                {Object.entries(statuses).map(([status, label]) => {
                  const group = shown.filter((item) => item.status === status);
                  return (
                    group.length > 0 && (
                      <section key={status}>
                        <h2 className="mb-3 text-lg font-semibold">{label}</h2>
                        <div className="grid gap-4 md:grid-cols-2">
                          {group.map((item) => (
                            <ItemCard
                              key={item.id}
                              item={item}
                              onLog={() => setLoggingId(item.id)}
                            />
                          ))}
                        </div>
                      </section>
                    )
                  );
                })}
              </div>
            </>
          );
        }}
      </QueryStatus>
      {isAdding && <ItemDialog type={type || undefined} onClose={() => setIsAdding(false)} />}
      {loggingId && (
        <SessionDialog itemId={loggingId} today={today} onClose={() => setLoggingId(null)} />
      )}
    </>
  );
}
