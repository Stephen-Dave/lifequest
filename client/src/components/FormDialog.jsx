import { Trash2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from './Button.jsx';
import { FormError } from './FormError.jsx';

/** Deletes the record being edited. With a `warning`, it asks before going ahead. */
function DeleteButton({ mutation, warning, onDeleted }) {
  const [isAsking, setIsAsking] = useState(false);
  const { error, isPending, mutate } = mutation;
  return (
    <div>
      {isAsking && (
        <p role="alert" className="mb-2 text-sm">
          {warning}
        </p>
      )}
      <Button
        variant="quiet"
        disabled={isPending}
        onClick={() =>
          warning && !isAsking ? setIsAsking(true) : mutate(undefined, { onSuccess: onDeleted })
        }
      >
        <Trash2 aria-hidden className="size-4" />
        {isAsking ? 'Delete anyway' : 'Delete'}
      </Button>
      <FormError error={error} />
    </div>
  );
}

/**
 * A form in a dialog. Render it to open it, and stop rendering it in `onClose`.
 * `removal` adds a Delete button: `{ mutation, warning, onDeleted }`, the last two optional.
 * `children` receives the field errors. `readForm` turns FormData into the request body.
 */
export function FormDialog({
  title,
  mutation,
  readForm,
  onClose,
  onSaved,
  removal,
  extraAction,
  children,
}) {
  const dialog = useRef(null);
  const { error, isPending, mutate } = mutation;

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  function handleSubmit(event) {
    event.preventDefault();
    if (isPending) return;
    mutate(readForm(new FormData(event.currentTarget)), {
      onSuccess: () => {
        onSaved?.();
        onClose();
      },
    });
  }

  return (
    <dialog
      ref={dialog}
      aria-label={title}
      onClose={onClose}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg rounded-card bg-surface text-ink backdrop:bg-black/50"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold">{title}</h2>
          <button
            type="button"
            aria-label="Close"
            onClick={() => dialog.current.close()}
            className="-mr-2 grid size-11 shrink-0 place-items-center rounded-control hover:bg-raised"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>
        {children(error?.fields ?? {})}
        <FormError error={error} />
        <div className="flex flex-wrap items-end justify-between gap-3">
          <Button type="submit" disabled={isPending} className="order-last ml-auto">
            {isPending ? 'Saving…' : 'Save'}
          </Button>
          {removal && <DeleteButton onDeleted={onClose} {...removal} />}
          {extraAction}
        </div>
      </form>
    </dialog>
  );
}
