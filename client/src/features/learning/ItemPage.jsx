import { ArrowLeft, Pencil } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Button } from '../../components/Button.jsx';
import { Card } from '../../components/Card.jsx';
import { FormError } from '../../components/FormError.jsx';
import { Notes } from '../../components/Notes.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { QueryStatus } from '../../components/QueryStatus.jsx';
import { useToday } from '../../lib/dates.js';
import { formatMinutes } from '../../lib/minutes.js';
import { ItemDialog } from './ItemDialog.jsx';
import { ItemProgress } from './ItemProgress.jsx';
import { measureOf, measures, showsProgress, statuses, useKinds } from './kinds.js';
import { ProgressForm } from './ProgressForm.jsx';
import { useDeleteNote, useItem, useSaveItem, useSaveNote } from './queries.js';
import { SessionDialog } from './SessionDialog.jsx';
import { SessionList } from './SessionList.jsx';

function Overview({ item, onLog }) {
  const save = useSaveItem(item);
  const isActive = item.status === 'active';
  const measure = measureOf(item);
  // Everything but a percentage needs a total first, which is set by editing the item.
  const canUpdate = measure === 'percent' || (measure && item.total);
  const next = isActive ? ['done', 'Mark as finished'] : ['active', 'Start'];
  if (item.status === 'done') next[1] = 'Pick up again';

  return (
    <Card>
      <p className="font-display text-2xl font-semibold">{formatMinutes(item.totalMinutes)}</p>
      <p className="text-sm text-muted">
        {item.sessionCount === 0
          ? 'No time recorded yet'
          : `over ${item.sessionCount} ${item.sessionCount === 1 ? 'session' : 'sessions'}`}
      </p>
      {showsProgress(item) && (
        <div className="mt-5">
          <ItemProgress item={item} />
        </div>
      )}
      {isActive && canUpdate && (
        // A saved change replaces what was typed.
        <ProgressForm
          key={`${item.completed}/${item.total}/${item.progress}`}
          item={item}
          save={save}
        />
      )}
      {isActive && measure && !canUpdate && (
        <p className="mt-4 text-sm text-muted">
          Choose Edit to add the{' '}
          {measure === 'time' ? 'run time' : `number of ${measures[measure].noun}`}, and progress is
          worked out for you.
        </p>
      )}
      <FormError
        error={
          save.error && {
            message:
              save.error.fields.progress ?? save.error.fields.completed ?? save.error.message,
          }
        }
      />
      <div className="mt-5 flex flex-wrap gap-3">
        <Button onClick={onLog}>Log time</Button>
        <Button
          variant="quiet"
          disabled={save.isPending}
          onClick={() => save.mutate({ status: next[0] })}
        >
          {next[1]}
        </Button>
      </div>
    </Card>
  );
}

function Item({ item }) {
  const today = useToday();
  const navigate = useNavigate();
  // What is open in a dialog: its `type`, and the session being edited, if any.
  const [open, setOpen] = useState(null);
  const close = () => setOpen(null);
  const kind = useKinds().kindOf(item.type);

  return (
    <>
      <PageHeader
        title={item.title}
        description={[kind.label, item.creator, statuses[item.status]].filter(Boolean).join(' · ')}
        action={
          <Button variant="quiet" onClick={() => setOpen({ type: 'item' })}>
            <Pencil aria-hidden className="size-4" />
            Edit
          </Button>
        }
      />
      <div className="grid gap-8 lg:grid-cols-[2fr_3fr]">
        <div className="min-w-0 space-y-8">
          <Overview item={item} onLog={() => setOpen({ type: 'session' })} />
          {item.sessions.length > 0 && (
            <section>
              <h2 className="mb-3 text-lg font-semibold">Time log</h2>
              <Card className="px-3! py-2!">
                <SessionList
                  sessions={item.sessions}
                  today={today}
                  onEdit={(session) => setOpen({ type: 'session', session })}
                />
              </Card>
            </section>
          )}
        </div>
        <div className="min-w-0">
          <Notes item={item} today={today} useSave={useSaveNote} useDelete={useDeleteNote} />
        </div>
      </div>

      {open?.type === 'item' && (
        <ItemDialog
          item={item}
          onClose={close}
          onDeleted={() => navigate('/learning', { replace: true })}
        />
      )}
      {open?.type === 'session' && (
        <SessionDialog session={open.session} itemId={item.id} today={today} onClose={close} />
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
        to="/learning"
        className="mb-2 inline-flex min-h-11 items-center gap-2 font-semibold text-primary"
      >
        <ArrowLeft aria-hidden className="size-4" />
        Library
      </Link>
      <QueryStatus query={query}>{(item) => <Item key={item.id} item={item} />}</QueryStatus>
    </>
  );
}
