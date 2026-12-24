import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Button } from './Button.jsx';
import { DeleteButton } from './DeleteButton.jsx';
import { FormError } from './FormError.jsx';
import { RichTextEditor } from './RichTextEditor.jsx';

/**
 * A place to write, straight on the page. It opens up when clicked. Unsaved writing is kept
 * under `draftKey` until the app is closed or reloaded, in case the person looks at another page.
 *
 * `children` are extra fields, shown once open. They are a function of the field errors.
 * `readForm` turns their FormData into the rest of the request body.
 */
export function WritingForm({
  draftKey,
  label,
  placeholder,
  record,
  mutation,
  removal,
  readForm = () => ({}),
  onDone,
  children,
}) {
  const queryClient = useQueryClient();
  // Kept with the other data, so it is cleared at log out.
  const key = ['draft', draftKey];
  const [initial] = useState(() => queryClient.getQueryData(key) ?? record?.body ?? []);
  const [body, setBody] = useState(initial);
  const [isOpen, setIsOpen] = useState(Boolean(record) || initial.length > 0);
  const { error, isPending, mutate } = mutation;

  function finish() {
    queryClient.removeQueries({ queryKey: key });
    onDone();
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (isPending) return;
    mutate({ ...readForm(new FormData(event.currentTarget)), body }, { onSuccess: finish });
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      onKeyDown={(event) => {
        if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
          event.preventDefault();
          event.currentTarget.requestSubmit();
        }
      }}
      className="space-y-4"
    >
      {isOpen && children?.(error?.fields ?? {})}
      <RichTextEditor
        label={label}
        placeholder={placeholder}
        initial={initial}
        showTools={isOpen}
        autoFocus={Boolean(record)}
        onFocus={() => setIsOpen(true)}
        onChange={(blocks) => {
          setBody(blocks);
          queryClient.setQueryData(key, blocks);
        }}
        error={error?.fields?.body}
      />
      {isOpen && (
        <>
          <FormError error={error?.fields?.body ? null : error} />
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="order-last ml-auto flex gap-3">
              <Button variant="quiet" disabled={isPending} onClick={finish}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? 'Saving…' : 'Save'}
              </Button>
            </div>
            {removal && <DeleteButton onDeleted={finish} {...removal} />}
          </div>
        </>
      )}
    </form>
  );
}
