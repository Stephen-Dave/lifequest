import { Check, Copy, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '../../components/Button.jsx';
import { Field } from '../../components/Field.jsx';

const isOnThisComputer = ['localhost', '127.0.0.1'].includes(window.location.hostname);

/** Shows a new invite link. It cannot be shown again, since only its owner should have it. */
export function InviteDialog({ token, onClose }) {
  const dialog = useRef(null);
  const [isCopied, setIsCopied] = useState(false);
  const link = `${window.location.origin}/circle/join/${token}`;

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setIsCopied(true);
    } catch {
      // Copying can be blocked. The link is selected instead, ready to copy by hand.
      dialog.current.querySelector('input').select();
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-label="Invite link"
      onClose={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-card bg-surface text-ink backdrop:bg-black/50"
    >
      <div className="space-y-5 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold">Send this link to your friend</h2>
          <button
            type="button"
            aria-label="Close"
            onClick={() => dialog.current.close()}
            className="-mr-2 grid size-11 shrink-0 place-items-center rounded-control hover:bg-raised"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>
        <Field
          label="Invite link"
          readOnly
          value={link}
          onFocus={(event) => event.target.select()}
          hint="It works once, for one person, within a week. Copy it now, as it is only shown here."
        />
        {isOnThisComputer && (
          <p className="text-sm text-muted">
            LifeQuest is only running on this computer for now, so the link opens only here.
          </p>
        )}
        <div className="flex justify-end">
          <Button onClick={copy}>
            {isCopied ? (
              <Check aria-hidden className="size-4" />
            ) : (
              <Copy aria-hidden className="size-4" />
            )}
            {isCopied ? 'Copied' : 'Copy link'}
          </Button>
          <span role="status" className="sr-only">
            {isCopied && 'Link copied'}
          </span>
        </div>
      </div>
    </dialog>
  );
}
