import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '../../components/Button.jsx';
import { FormError } from '../../components/FormError.jsx';
import { useKinds } from './kinds.js';
import { useSaveItem } from './queries.js';

const pickFrom = (items) => items[Math.floor(Math.random() * items.length)];

/** Suggests one of the items given, chosen at random. */
export function PickDialog({ items, onClose }) {
  const dialog = useRef(null);
  const [item, setItem] = useState(() => pickFrom(items));
  const { kindOf } = useKinds();
  const save = useSaveItem(item);
  const kind = kindOf(item.type);

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label="How about this?"
      onClose={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-card bg-surface text-ink backdrop:bg-black/50"
    >
      <div className="p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold">How about this?</h2>
          <button
            type="button"
            aria-label="Close"
            onClick={() => dialog.current.close()}
            className="-mr-2 grid size-11 shrink-0 place-items-center rounded-control hover:bg-raised"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>
        <div role="status" className="py-8 text-center">
          <kind.icon
            aria-hidden
            className="mx-auto size-10 text-area-entertainment"
            strokeWidth={1.75}
          />
          <p className="mt-4 font-display text-2xl font-semibold wrap-anywhere">{item.title}</p>
          <p className="mt-1 text-muted wrap-anywhere">
            {[kind.label, item.creator].filter(Boolean).join(' · ')}
          </p>
        </div>
        <FormError error={save.error} />
        <div className="flex flex-wrap justify-end gap-3">
          {items.length > 1 && (
            <Button
              variant="quiet"
              disabled={save.isPending}
              onClick={() => setItem(pickFrom(items.filter(({ id }) => id !== item.id)))}
            >
              Pick another
            </Button>
          )}
          <Button
            disabled={save.isPending}
            onClick={() => save.mutate({ status: 'active' }, { onSuccess: onClose })}
          >
            Start this one
          </Button>
        </div>
      </div>
    </dialog>
  );
}
