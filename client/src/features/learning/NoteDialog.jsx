import { Field } from '../../components/Field.jsx';
import { FormDialog } from '../../components/FormDialog.jsx';
import { useDeleteNote, useSaveNote } from './queries.js';

/** Adds a note to an item, or edits the one given. */
export function NoteDialog({ item, note, today, onClose }) {
  const remove = useDeleteNote(item, note);
  // A note keeps the date it was written.
  const readForm = (data) =>
    note ? { text: data.get('text') } : { text: data.get('text'), date: today };

  return (
    <FormDialog
      title={note ? 'Edit note' : 'New note'}
      mutation={useSaveNote(item, note)}
      readForm={readForm}
      onClose={onClose}
      removal={
        note && { mutation: remove, warning: 'This note cannot be brought back once deleted.' }
      }
    >
      {(errors) => (
        <Field
          as="textarea"
          label="Note"
          name="text"
          rows={8}
          placeholder="An idea, a quote, something to remember"
          defaultValue={note?.text}
          autoFocus={!note}
          error={errors.text}
        />
      )}
    </FormDialog>
  );
}
