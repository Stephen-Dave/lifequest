import { Pencil } from 'lucide-react';
import { useState } from 'react';
import { Card } from '../../components/Card.jsx';
import { RichText } from '../../components/RichText.jsx';
import { WritingForm } from '../../components/WritingForm.jsx';
import { describeDay } from '../../lib/dates.js';
import { useDeleteNote, useSaveNote } from './queries.js';

function NewNote({ item, today, onDone }) {
  return (
    <WritingForm
      draftKey={`note-for-${item.id}`}
      label="New note"
      placeholder="Write a note: an idea, a quote, something to remember"
      mutation={useSaveNote(item)}
      readForm={() => ({ date: today })}
      onDone={onDone}
    />
  );
}

function EditNote({ item, note, onDone }) {
  return (
    <WritingForm
      draftKey={`note-${note.id}`}
      label="Note"
      record={note}
      mutation={useSaveNote(item, note)}
      removal={{
        mutation: useDeleteNote(item, note),
        warning: 'This note cannot be brought back once deleted.',
      }}
      onDone={onDone}
    />
  );
}

function Note({ item, note, today }) {
  const [isEditing, setIsEditing] = useState(false);
  const day = describeDay(note.date, today);
  if (isEditing) return <EditNote item={item} note={note} onDone={() => setIsEditing(false)} />;
  return (
    <Card>
      <div className="-mt-2 -mr-2 flex items-center justify-between">
        <p className="text-sm text-muted">{day}</p>
        <button
          type="button"
          aria-label={`Edit note from ${day}`}
          onClick={() => setIsEditing(true)}
          className="grid size-11 place-items-center rounded-control hover:bg-raised"
        >
          <Pencil aria-hidden className="size-4" />
        </button>
      </div>
      <RichText blocks={note.body} />
    </Card>
  );
}

export function Notes({ item, today }) {
  // Changing the key gives an empty box after each note.
  const [written, setWritten] = useState(0);
  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">Notes</h2>
      <NewNote
        key={written}
        item={item}
        today={today}
        onDone={() => setWritten((count) => count + 1)}
      />
      <ul className="mt-4 space-y-3">
        {item.notes.map((note) => (
          <li key={note.id}>
            <Note item={item} note={note} today={today} />
          </li>
        ))}
      </ul>
    </section>
  );
}
