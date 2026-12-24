import { ArrowLeft, Pencil, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Button } from '../../components/Button.jsx';
import { Card } from '../../components/Card.jsx';
import { FormError } from '../../components/FormError.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { ProgressBar } from '../../components/ProgressBar.jsx';
import { QueryStatus } from '../../components/QueryStatus.jsx';
import { describeDay, useToday } from '../../lib/dates.js';
import { formatMinutes } from '../../lib/minutes.js';
import { ItemDialog } from './ItemDialog.jsx';
import { kinds, showsProgress, statuses } from './kinds.js';
import { NoteDialog } from './NoteDialog.jsx';
import { useItem, useSaveItem } from './queries.js';
import { SessionDialog } from './SessionDialog.jsx';
import { SessionList } from './SessionList.jsx';

function Overview({ item, onLog }) {
  const save = useSaveItem(item);
  const isActive = item.status === 'active';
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
          <ProgressBar
            label={`Progress for ${item.title}`}
            text="Progress"
            value={item.progress}
            barClass="bg-area-learning"
          />
        </div>
      )}
      {isActive && kinds[item.type].finite && (
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            const value = new FormData(event.currentTarget).get('progress');
            save.mutate({ progress: value === '' ? null : Number(value) });
          }}
          className="mt-4 flex gap-2"
        >
          <input
            // A saved change replaces what was typed.
            key={item.progress}
            name="progress"
            type="number"
            inputMode="numeric"
            min={0}
            max={100}
            placeholder="%"
            aria-label="Progress, in percent"
            defaultValue={item.progress ?? ''}
            className="min-h-11 w-24 rounded-control border border-control-line bg-surface px-3"
          />
          <Button type="submit" variant="quiet" disabled={save.isPending}>
            Update
          </Button>
        </form>
      )}
      <FormError
        error={save.error && { message: save.error.fields.progress ?? save.error.message }}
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

function Notes({ notes, today, onOpen }) {
  return (
    <section>
      <div className="mb-3 flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold">Notes</h2>
        <Button variant="quiet" onClick={() => onOpen({})}>
          <Plus aria-hidden className="size-4" />
          Add note
        </Button>
      </div>
      {notes.length === 0 ? (
        <Card className="text-muted">Keep ideas, quotes and thoughts here as you go.</Card>
      ) : (
        <ul className="space-y-3">
          {notes.map((note) => (
            <li key={note.id}>
              <Card>
                <div className="-mt-2 -mr-2 flex items-center justify-between">
                  <p className="text-sm text-muted">{describeDay(note.date, today)}</p>
                  <button
                    type="button"
                    aria-label={`Edit note from ${describeDay(note.date, today)}`}
                    onClick={() => onOpen({ note })}
                    className="grid size-11 place-items-center rounded-control hover:bg-raised"
                  >
                    <Pencil aria-hidden className="size-4" />
                  </button>
                </div>
                <p className="max-w-prose whitespace-pre-wrap wrap-anywhere">{note.text}</p>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Item({ item }) {
  const today = useToday();
  const navigate = useNavigate();
  // What is open in a dialog: its `type`, and the note or session being edited, if any.
  const [open, setOpen] = useState(null);
  const close = () => setOpen(null);
  const kind = kinds[item.type];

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
          <Notes
            notes={item.notes}
            today={today}
            onOpen={({ note }) => setOpen({ type: 'note', note })}
          />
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
      {open?.type === 'note' && (
        <NoteDialog item={item} note={open.note} today={today} onClose={close} />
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
