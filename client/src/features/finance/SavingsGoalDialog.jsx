import { Archive } from 'lucide-react';
import { Button } from '../../components/Button.jsx';
import { DateField } from '../../components/DateField.jsx';
import { Field } from '../../components/Field.jsx';
import { FormDialog } from '../../components/FormDialog.jsx';
import { FormError } from '../../components/FormError.jsx';
import { readKsh } from '../../lib/money.js';
import { AmountField } from './AmountField.jsx';
import { useSaveSavingsGoal } from './queries.js';

const readForm = (data) => ({
  name: data.get('name'),
  target: readKsh(data.get('target')),
  targetDate: data.get('targetDate') || null,
});

/** Adds a savings goal, or edits the one given. */
export function SavingsGoalDialog({ goal, onClose }) {
  const archive = useSaveSavingsGoal(goal);
  return (
    <FormDialog
      title={goal ? 'Edit savings goal' : 'New savings goal'}
      mutation={useSaveSavingsGoal(goal)}
      readForm={readForm}
      onClose={onClose}
      extraAction={
        goal && (
          <Button
            variant="quiet"
            disabled={archive.isPending}
            onClick={() => archive.mutate({ archived: true }, { onSuccess: onClose })}
          >
            <Archive aria-hidden className="size-4" />
            Archive
          </Button>
        )
      }
    >
      {(errors) => (
        <>
          <Field
            label="What are you saving for?"
            name="name"
            defaultValue={goal?.name}
            autoFocus={!goal}
            error={errors.name}
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <AmountField label="Target" name="target" cents={goal?.target} error={errors.target} />
            <DateField
              label="Target date (optional)"
              name="targetDate"
              isOptional
              defaultValue={goal?.targetDate ?? ''}
              error={errors.targetDate}
            />
          </div>
          <FormError error={archive.error} />
        </>
      )}
    </FormDialog>
  );
}
