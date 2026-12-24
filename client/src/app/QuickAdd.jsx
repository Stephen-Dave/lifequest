import { Clapperboard, HeartPulse, ListChecks, Repeat, Target, Wallet, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ItemDialog as EntertainmentDialog } from '../features/entertainment/ItemDialog.jsx';
import { TransactionDialog } from '../features/finance/TransactionDialog.jsx';
import { ActivityDialog } from '../features/lifestyle/ActivityDialog.jsx';
import { GoalDialog } from '../features/tasks/GoalDialog.jsx';
import { HabitDialog } from '../features/tasks/HabitDialog.jsx';
import { TaskDialog } from '../features/tasks/TaskDialog.jsx';
import { useToday } from '../lib/dates.js';

const kinds = [
  {
    name: 'Task',
    hint: 'Something to get done',
    icon: ListChecks,
    colour: 'text-area-tasks',
    Dialog: TaskDialog,
  },
  {
    name: 'Habit',
    hint: 'Something to repeat',
    icon: Repeat,
    colour: 'text-area-tasks',
    Dialog: HabitDialog,
  },
  {
    name: 'Goal',
    hint: 'Something to work towards',
    icon: Target,
    colour: 'text-area-tasks',
    Dialog: GoalDialog,
  },
  {
    name: 'Transaction',
    hint: 'Money in, out or set aside',
    icon: Wallet,
    colour: 'text-area-finance',
    Dialog: TransactionDialog,
  },
  {
    name: 'Activity',
    hint: 'Exercise or time for fun',
    icon: HeartPulse,
    colour: 'text-area-lifestyle',
    Dialog: ActivityDialog,
  },
  {
    name: 'Entertainment',
    hint: 'Something to watch, hear or play',
    icon: Clapperboard,
    colour: 'text-area-entertainment',
    Dialog: EntertainmentDialog,
  },
];

function Chooser({ onChoose, onClose }) {
  const dialog = useRef(null);
  useEffect(() => {
    dialog.current.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label="Add something"
      onClose={onClose}
      // A click on the dialog element itself is a click on the backdrop.
      onClick={(event) => event.target === dialog.current && dialog.current.close()}
      className="mx-auto mt-auto mb-0 w-full max-w-lg rounded-t-card bg-surface text-ink backdrop:bg-black/50 sm:mb-auto sm:max-w-sm sm:rounded-card"
    >
      <div className="p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="pl-3 text-lg font-semibold">Add something</h2>
          <button
            type="button"
            aria-label="Close"
            onClick={() => dialog.current.close()}
            className="grid size-11 place-items-center rounded-control hover:bg-raised"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>
        {kinds.map((kind) => (
          <button
            key={kind.name}
            type="button"
            onClick={() => onChoose(kind)}
            className="flex w-full items-center gap-4 rounded-control p-3 text-left hover:bg-raised"
          >
            <kind.icon aria-hidden className={`size-5 ${kind.colour}`} />
            <span>
              <span className="block font-semibold">{kind.name}</span>
              <span className="text-sm text-muted">{kind.hint}</span>
            </span>
          </button>
        ))}
      </div>
    </dialog>
  );
}

/** Adds a record from any page. Rendered while `isOpen`, plus its confirmation. */
export function QuickAdd({ isOpen, onClose }) {
  const today = useToday();
  const [kind, setKind] = useState(null);
  const [saved, setSaved] = useState('');

  useEffect(() => {
    if (!saved) return undefined;
    const timer = setTimeout(() => setSaved(''), 3000);
    return () => clearTimeout(timer);
  }, [saved]);

  function choose(next) {
    setKind(next);
    onClose();
  }

  return (
    <>
      {isOpen && <Chooser onChoose={choose} onClose={onClose} />}
      {kind && (
        <kind.Dialog
          today={today}
          onClose={() => setKind(null)}
          onSaved={() => setSaved(`${kind.name} added`)}
        />
      )}
      <p
        role="status"
        className="pointer-events-none fixed inset-x-0 bottom-20 z-20 mx-auto w-fit rounded-control bg-ink px-4 py-2 font-semibold text-canvas empty:hidden lg:bottom-6"
      >
        {saved}
      </p>
    </>
  );
}
