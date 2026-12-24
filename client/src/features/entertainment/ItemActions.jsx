import { Button } from '../../components/Button.jsx';
import { FormError } from '../../components/FormError.jsx';
import { useKinds } from './kinds.js';
import { useSaveItem } from './queries.js';

/** The next steps for an item: start it, count another part, finish it or go back to it. */
export function ItemActions({ item, today }) {
  const save = useSaveItem(item);
  const { parts } = useKinds().kindOf(item.type);
  const { status, completed, total } = item;
  const action = (label, values, variant = 'quiet') => (
    <Button
      variant={variant}
      aria-label={`${label}: ${item.title}`}
      disabled={save.isPending}
      onClick={() => save.mutate(values)}
    >
      {label}
    </Button>
  );
  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {status === 'planned' && action('Start', { status: 'active' })}
        {status === 'active' &&
          parts &&
          (!total || completed < total) &&
          action(parts.next, { completed: completed + 1 })}
        {status !== 'done' &&
          action('Mark as finished', {
            status: 'done',
            finishedOn: today,
            // Finishing a series means every episode was watched.
            ...(parts && total && { completed: total }),
          })}
        {status === 'done' && action('Enjoy again', { status: 'active', completed: 0 })}
      </div>
      <FormError error={save.error} />
    </div>
  );
}
