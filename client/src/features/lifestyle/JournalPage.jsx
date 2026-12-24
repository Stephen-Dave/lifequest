import { Pencil } from 'lucide-react';
import { useState } from 'react';
import { Card } from '../../components/Card.jsx';
import { DateField } from '../../components/DateField.jsx';
import { Field } from '../../components/Field.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { PeriodNav } from '../../components/PeriodNav.jsx';
import { QueryStatus } from '../../components/QueryStatus.jsx';
import { RichText } from '../../components/RichText.jsx';
import { WritingForm } from '../../components/WritingForm.jsx';
import { describeDay } from '../../lib/dates.js';
import { useMonth } from '../../lib/useMonth.js';
import { useDeleteEntry, useJournal, useSaveEntry } from './queries.js';

const readForm = (data) => ({ title: data.get('title'), date: data.get('date') });

/** Writes a new entry, or edits the one given. */
function EntryForm({ entry, date, onDone }) {
  const remove = useDeleteEntry(entry);
  return (
    <WritingForm
      draftKey={entry ? `entry-${entry.id}` : 'entry'}
      label={entry ? 'Entry' : 'New entry'}
      placeholder="What is on your mind?"
      record={entry}
      mutation={useSaveEntry(entry)}
      removal={
        entry && { mutation: remove, warning: 'This entry cannot be brought back once deleted.' }
      }
      readForm={readForm}
      onDone={onDone}
    >
      {(errors) => (
        <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
          <Field
            label="Title (optional)"
            name="title"
            defaultValue={entry?.title}
            error={errors.title}
          />
          <DateField
            label="Date"
            name="date"

            defaultValue={entry?.date ?? date}
            error={errors.date}
          />
        </div>
      )}
    </WritingForm>
  );
}

function Entry({ entry, today }) {
  const [isEditing, setIsEditing] = useState(false);
  const day = describeDay(entry.date, today);
  return (
    <Card>
      {isEditing ? (
        <EntryForm entry={entry} onDone={() => setIsEditing(false)} />
      ) : (
        <article>
          <div className="-mt-2 -mr-2 flex items-start justify-between gap-2">
            <div className="min-w-0 pt-2">
              <p className="text-sm text-muted">{day}</p>
              {entry.title && (
                <h3 className="font-display text-xl font-semibold wrap-anywhere">{entry.title}</h3>
              )}
            </div>
            <button
              type="button"
              aria-label={`Edit ${entry.title || `entry from ${day}`}`}
              onClick={() => setIsEditing(true)}
              className="grid size-11 shrink-0 place-items-center rounded-control hover:bg-raised"
            >
              <Pencil aria-hidden className="size-4" />
            </button>
          </div>
          <div className="mt-2 max-w-prose">
            <RichText blocks={entry.body} />
          </div>
        </article>
      )}
    </Card>
  );
}

export function JournalPage() {
  const { today, month, entryDate, nav } = useMonth();
  const query = useJournal(month);
  // Changing the key gives an empty box after each entry.
  const [written, setWritten] = useState(0);

  return (
    <div className="max-w-3xl">
      <PageHeader title="Journal" description="Only you can see what you write here." />
      <div className="mb-8">
        <EntryForm
          key={`${written} ${entryDate}`}
          date={entryDate}
          onDone={() => setWritten((count) => count + 1)}
        />
      </div>
      <PeriodNav {...nav} />
      <QueryStatus query={query}>
        {(entries) =>
          entries.length ? (
            <ul className="space-y-4">
              {entries.map((entry) => (
                <li key={entry.id}>
                  <Entry entry={entry} today={today} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-muted">No entries for this month.</p>
          )
        }
      </QueryStatus>
    </div>
  );
}
