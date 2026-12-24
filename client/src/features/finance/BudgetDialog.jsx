import { Field } from '../../components/Field.jsx';
import { FormDialog } from '../../components/FormDialog.jsx';
import { readKsh } from '../../lib/money.js';
import { AmountField } from './AmountField.jsx';
import { useDeleteBudget, useSaveBudget } from './queries.js';

/** Sets a limit for one category in one month. `choices` are the categories without one yet. */
export function BudgetDialog({ budget, choices, month, onClose }) {
  const remove = useDeleteBudget(month, budget);
  return (
    <FormDialog
      title={budget ? `${budget.name} budget` : 'New budget'}
      mutation={useSaveBudget(month)}
      readForm={(data) => ({
        categoryId: budget?.categoryId ?? data.get('categoryId'),
        limit: readKsh(data.get('limit')),
      })}
      onClose={onClose}
      removal={budget && { mutation: remove }}
    >
      {(errors) => (
        <>
          {!budget && (
            <Field as="select" label="Category" name="categoryId" error={errors.categoryId}>
              {choices.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </Field>
          )}
          <AmountField
            label="Limit for the month"
            name="limit"
            cents={budget?.limit}
            autoFocus
            error={errors.limit}
          />
        </>
      )}
    </FormDialog>
  );
}
