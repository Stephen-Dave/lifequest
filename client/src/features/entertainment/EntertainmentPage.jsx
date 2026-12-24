import { Clapperboard, Plus, Shuffle } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { Button } from '../../components/Button.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { FilterChips } from '../../components/FilterChips.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { QueryStatus } from '../../components/QueryStatus.jsx';
import { useToday } from '../../lib/dates.js';
import { ItemCard } from './ItemCard.jsx';
import { ItemDialog } from './ItemDialog.jsx';
import { statuses, useKinds } from './kinds.js';
import { PickDialog } from './PickDialog.jsx';
import { useItems } from './queries.js';

const FAVOURITES = 'favourites';

export function EntertainmentPage() {
  const today = useToday();
  const query = useItems();
  const { kindChoices } = useKinds();
  const [params, setParams] = useSearchParams();
  const [isAdding, setIsAdding] = useState(false);
  // What to pick from, while picking.
  const [pickingFrom, setPickingFrom] = useState(null);
  const shown = params.get('show') ?? '';
  const choices = kindChoices(shown).map(([value, { plural }]) => [value, plural]);
  const isType = choices.some(([value]) => value === shown);

  return (
    <>
      <PageHeader
        title="Entertainment"
        description="What you want to enjoy, and what you thought of it."
        action={
          <Button onClick={() => setIsAdding(true)}>
            <Plus aria-hidden className="size-5" />
            Add to list
          </Button>
        }
      />
      <QueryStatus query={query}>
        {(items) => {
          if (items.length === 0) {
            return (
              <EmptyState
                icon={Clapperboard}
                areaClass="text-area-entertainment"
                title="What are you looking forward to?"
              >
                Add a movie, a series, an album, a game or a live event.
              </EmptyState>
            );
          }
          const matching = items.filter((item) => {
            if (shown === FAVOURITES) return item.favourite;
            return !isType || item.type === shown;
          });
          const planned = matching.filter((item) => item.status === 'planned');
          return (
            <>
              <FilterChips
                choices={[...choices, [FAVOURITES, 'Favourites']]}
                value={isType || shown === FAVOURITES ? shown : ''}
                onChange={(next) => setParams(next ? { show: next } : {}, { replace: true })}
                activeClass="aria-pressed:border-area-entertainment aria-pressed:bg-area-entertainment"
              />
              {matching.length === 0 && <p className="text-muted">Nothing here yet.</p>}
              <div className="space-y-10">
                {Object.entries(statuses).map(([status, label]) => {
                  const group = matching.filter((item) => item.status === status);
                  return (
                    group.length > 0 && (
                      <section key={status}>
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                          <h2 className="text-lg font-semibold">{label}</h2>
                          {status === 'planned' && (
                            <Button variant="quiet" onClick={() => setPickingFrom(planned)}>
                              <Shuffle aria-hidden className="size-4" />
                              Pick something for me
                            </Button>
                          )}
                        </div>
                        <div className="grid gap-4 md:grid-cols-2">
                          {group.map((item) => (
                            <ItemCard key={item.id} item={item} today={today} />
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
      {isAdding && (
        <ItemDialog
          type={isType ? shown : undefined}
          today={today}
          onClose={() => setIsAdding(false)}
        />
      )}
      {pickingFrom && <PickDialog items={pickingFrom} onClose={() => setPickingFrom(null)} />}
    </>
  );
}
