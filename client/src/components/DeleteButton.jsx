import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from './Button.jsx';
import { FormError } from './FormError.jsx';

/** Deletes the record being edited. With a `warning`, it asks before going ahead. */
export function DeleteButton({
  mutation,
  warning,
  onDeleted,
  label = 'Delete',
  confirmLabel = 'Delete anyway',
}) {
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
        {isAsking ? confirmLabel : label}
      </Button>
      <FormError error={error} />
    </div>
  );
}
