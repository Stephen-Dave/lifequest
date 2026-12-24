import { Pencil } from 'lucide-react';
import { useState } from 'react';
import { Card } from './Card.jsx';
import { RichText } from './RichText.jsx';
import { WritingForm } from './WritingForm.jsx';
import { describeDay } from '../lib/dates.js';

function NewNote({ item, today, useSave, onDone }) {
  return (
    <WritingForm
      draftKey={`note-for-${item.id}`}
      label="New note"
      placeholder="Write an idea, a quote, a thought"
      mutation={useSave(item)}
      readForm={() => ({ date: today })}
      onDone={onDone}
    />
  );
}

function EditNote({ item, note, useSave, useDelete, onDone }) {
  return (
    <WritingForm
      draftKey={`note-${note.id}`}
      label="Note"
      record={note}
      mutation={useSave(item, note)}
      removal={{
        mutation: useDelete(item, note),
        warning: 'This note cannot be brought back once deleted.',
      }}
      onDone={onDone}
    />
  );
}

function Note({ note, today, ...rest }) {
  const [isEditing, setIsEditing] = useState(false);
  const day = describeDay(note.date, today);
  if (isEditing) return <EditNote note={note} {...rest} onDone={() => setIsEditing(false)} />;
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

/**
 * Notes on an item, with a box for a new one. `useSave` and `useDelete` are the saving hooks, and
 * are given the item and the note.
 */
export function Notes({ item, today, useSave, useDelete }) {
  // Changing the key gives an empty box after each note.
  const [written, setWritten] = useState(0);
  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">Notes</h2>
      <NewNote
        key={written}
        item={item}
        today={today}
        useSave={useSave}
        onDone={() => setWritten((count) => count + 1)}
      />
      <ul className="mt-4 space-y-3">
        {item.notes.map((note) => (
          <li key={note.id}>
            <Note note={note} today={today} item={item} useSave={useSave} useDelete={useDelete} />
          </li>
        ))}
      </ul>
    </section>
  );
}
