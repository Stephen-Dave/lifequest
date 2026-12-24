import { Link, useNavigate, useParams } from 'react-router';
import { Avatar } from '../../components/Avatar.jsx';
import { Button } from '../../components/Button.jsx';
import { Card } from '../../components/Card.jsx';
import { FormError } from '../../components/FormError.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { QueryStatus } from '../../components/QueryStatus.jsx';
import { useAcceptInvite, useInvite } from './queries.js';

function Invitation({ name, avatar, friendId, token }) {
  const accept = useAcceptInvite(token);
  const navigate = useNavigate();
  const open = ({ id }) => navigate(`/circle/friends/${id}`, { replace: true });

  return (
    <Card className="mx-auto max-w-lg">
      <div className="mb-4 flex items-center gap-4">
        <Avatar name={name} avatar={avatar} />
        <h2 className="text-xl font-semibold wrap-anywhere">
          {friendId ? `You and ${name} are already connected` : `${name} invited you`}
        </h2>
      </div>
      {friendId ? (
        <Button onClick={() => open({ id: friendId })}>Open chat</Button>
      ) : (
        <>
          <p className="mb-5 text-muted">
            You will be able to chat. Neither of you sees anything from the other’s records until it
            is shared, and either of you can leave at any time.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              disabled={accept.isPending}
              onClick={() => accept.mutate(undefined, { onSuccess: open })}
            >
              Join {name}
            </Button>
            <Link
              to="/"
              className="inline-flex min-h-11 items-center rounded-control border border-control-line px-4 font-semibold hover:bg-raised"
            >
              Not now
            </Link>
          </div>
          <FormError error={accept.error} />
        </>
      )}
    </Card>
  );
}

export function JoinPage() {
  const { token } = useParams();
  return (
    <>
      <PageHeader title="Join a Circle" />
      <QueryStatus query={useInvite(token)}>
        {(invite) => <Invitation {...invite} token={token} />}
      </QueryStatus>
    </>
  );
}
