import { HeartHandshake } from 'lucide-react';
import { useOutletContext } from 'react-router';
import { Card } from '../../components/Card.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { ProgressBar } from '../../components/ProgressBar.jsx';
import { QueryStatus } from '../../components/QueryStatus.jsx';
import { Stars } from '../../components/StarRating.jsx';
import { groupByKind } from './kinds.js';
import { useSharedWithMe } from './queries.js';

function SharedCard({ record, group }) {
  const { title, creator, progress, rating } = record;
  const line = group.describe(record);
  return (
    <Card>
      <h3 className="font-semibold wrap-anywhere">{title}</h3>
      {creator && <p className="text-sm text-muted wrap-anywhere">{creator}</p>}
      <div className="mt-3">
        {progress == null ? (
          <p className="text-sm text-muted">{line}</p>
        ) : (
          <ProgressBar
            label={`Progress: ${title}`}
            text={line}
            value={progress}
            barClass={group.dot}
          />
        )}
      </div>
      {rating && (
        <div className="mt-3">
          <Stars rating={rating} />
        </div>
      )}
    </Card>
  );
}

/** What the friend has chosen to show. */
export function SharedPage() {
  const friend = useOutletContext();
  return (
    <QueryStatus query={useSharedWithMe(friend.id)}>
      {(records) =>
        records.length === 0 ? (
          <EmptyState
            icon={HeartHandshake}
            areaClass="text-area-core"
            title="Nothing shared with you yet"
          >
            When {friend.name} shares a book, a habit or a goal, you can follow along here.
          </EmptyState>
        ) : (
          <div className="space-y-8">
            {groupByKind(records).map((group) => (
              <section key={group.kind}>
                <h2 className="mb-3 text-lg font-semibold">{group.label}</h2>
                <div className="grid gap-4 md:grid-cols-2">
                  {group.records.map((record) => (
                    <SharedCard key={record.id} record={record} group={group} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )
      }
    </QueryStatus>
  );
}
