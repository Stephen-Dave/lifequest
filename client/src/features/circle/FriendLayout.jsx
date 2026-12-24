import { ArrowLeft, UsersRound } from 'lucide-react';
import { Link, Outlet, useParams } from 'react-router';
import { Avatar } from '../../components/Avatar.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { QueryStatus } from '../../components/QueryStatus.jsx';
import { Tabs } from '../../components/Tabs.jsx';
import { useCircle } from './queries.js';

/** One friend. The pages inside receive them from `useOutletContext`. */
export function FriendLayout() {
  const { id } = useParams();
  const path = `/circle/friends/${id}`;

  return (
    <>
      <Link
        to="/circle"
        className="-mt-2 mb-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted hover:text-ink"
      >
        <ArrowLeft aria-hidden className="size-4" />
        Circle
      </Link>
      <QueryStatus query={useCircle()}>
        {({ friends }) => {
          const friend = friends.find((each) => each.id === id);
          if (!friend) {
            return (
              <EmptyState
                icon={UsersRound}
                areaClass="text-area-core"
                title="This person is not in your Circle"
              >
                One of you may have left. The chat and everything shared has been removed for both.
              </EmptyState>
            );
          }
          return (
            <>
              <header className="mb-3 flex items-center gap-3">
                <title>{`${friend.name} · LifeQuest`}</title>
                <Avatar {...friend} />
                <h1 className="min-w-0 text-2xl font-bold wrap-anywhere">{friend.name}</h1>
              </header>
              <Tabs
                label={friend.name}
                borderClass="border-area-core"
                tabs={[
                  { to: path, label: 'Chat' },
                  { to: `${path}/shared`, label: 'Shared with you' },
                  { to: `${path}/sharing`, label: 'You share' },
                ]}
              />
              <Outlet key={id} context={friend} />
            </>
          );
        }}
      </QueryStatus>
    </>
  );
}
