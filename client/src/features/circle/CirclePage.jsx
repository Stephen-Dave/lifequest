import { ChevronRight, UserPlus, UsersRound } from 'lucide-react';
import { Link } from 'react-router';
import { Avatar } from '../../components/Avatar.jsx';
import { Button } from '../../components/Button.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { FormError } from '../../components/FormError.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { QueryStatus } from '../../components/QueryStatus.jsx';
import { InviteDialog } from './InviteDialog.jsx';
import { useCancelInvites, useCircle, useCreateInvite } from './queries.js';

function FriendLink({ friend: { id, name, avatar, unread } }) {
  return (
    <Link
      to={`/circle/friends/${id}`}
      className="flex items-center gap-4 rounded-card border border-line bg-surface p-4 transition-colors hover:bg-raised"
    >
      <Avatar name={name} avatar={avatar} />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold wrap-anywhere">{name}</span>
        <span className={`text-sm ${unread ? 'font-semibold' : 'text-muted'}`}>
          {unread ? `${unread} new ${unread === 1 ? 'message' : 'messages'}` : 'Chat and sharing'}
        </span>
      </span>
      <ChevronRight aria-hidden className="size-5 shrink-0 text-muted" />
    </Link>
  );
}

export function CirclePage() {
  const circle = useCircle();
  const invite = useCreateInvite();
  const cancel = useCancelInvites();

  return (
    <>
      <PageHeader
        title="Circle"
        description="Friends who cheer you on, and see only what you choose."
        action={
          <Button disabled={invite.isPending} onClick={() => invite.mutate()}>
            <UserPlus aria-hidden className="size-5" />
            Invite a friend
          </Button>
        }
      />
      <FormError error={invite.error ?? cancel.error} />
      <QueryStatus query={circle}>
        {({ friends, inviteCount }) => (
          <div className="space-y-6">
            {friends.length === 0 ? (
              <EmptyState
                icon={UsersRound}
                areaClass="text-area-core"
                title="Your Circle starts with one friend"
              >
                Invite someone you trust. You can chat, and share things like a book you are reading
                or how a goal is going. They see nothing until you share it.
              </EmptyState>
            ) : (
              <ul className="grid gap-3 md:grid-cols-2">
                {friends.map((friend) => (
                  <li key={friend.id}>
                    <FriendLink friend={friend} />
                  </li>
                ))}
              </ul>
            )}
            {inviteCount > 0 && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
                <p>
                  {inviteCount === 1
                    ? '1 invite link is waiting to be used.'
                    : `${inviteCount} invite links are waiting to be used.`}
                </p>
                <Button
                  variant="quiet"
                  className="text-ink"
                  disabled={cancel.isPending}
                  onClick={() => cancel.mutate()}
                >
                  {inviteCount === 1 ? 'Cancel link' : 'Cancel links'}
                </Button>
              </div>
            )}
          </div>
        )}
      </QueryStatus>
      {invite.data && <InviteDialog token={invite.data.token} onClose={invite.reset} />}
    </>
  );
}
