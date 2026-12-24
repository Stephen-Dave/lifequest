import { useState } from 'react';
import { DateField } from '../../components/DateField.jsx';
import { Field } from '../../components/Field.jsx';
import { FormDialog } from '../../components/FormDialog.jsx';
import { readKsh } from '../../lib/money.js';
import { AmountField } from './AmountField.jsx';
import {
  useCategories,
  useDeleteTransaction,
  useSaveTransaction,
  useSavingsGoals,
} from './queries.js';

const types = [
  ['expense', 'Expense'],
  ['income', 'Income'],
  ['saving', 'Savings'],
];

function Choice({ legend, name, options, value, onChange }) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold">{legend}</legend>
      <div className="flex gap-1.5">
        {options.map(([option, label]) => (
          <label
            key={option}
            className="grid min-h-11 flex-1 cursor-pointer place-items-center rounded-control border border-control-line px-2 text-center has-checked:border-area-finance has-checked:bg-area-finance has-checked:font-semibold has-checked:text-surface has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
          >
            <input
              type="radio"
              name={name}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
              className="sr-only"
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** A choice of categories or goals. Archived ones appear only if already chosen. */
function RecordSelect({ records, chosenId, ...props }) {
  const choices = records.filter((record) => !record.archived || record.id === chosenId);
  return (
    // The choices can arrive after the dialog opens, so the choice is applied again then.
    <Field key={choices.length} as="select" defaultValue={chosenId ?? ''} {...props}>
      <option value="">Choose one</option>
      {choices.map(({ id, name }) => (
        <option key={id} value={id}>
          {name}
        </option>
      ))}
    </Field>
  );
}

/** Records money in, out or set aside, or edits the transaction given. */
export function TransactionDialog({
  transaction,
  type: firstType = 'expense',
  savingsGoalId,
  today,
  onClose,
  onSaved,
}) {
  const [type, setType] = useState(transaction?.type ?? firstType);
  const [direction, setDirection] = useState(transaction?.amount < 0 ? 'out' : 'in');
  const { data: categories = [] } = useCategories();
  const { data: goals = [] } = useSavingsGoals();
  const remove = useDeleteTransaction(transaction);
  const isSaving = type === 'saving';

  function readForm(data) {
    const amount = readKsh(data.get('amount'));
    const values = { type, amount, date: data.get('date'), description: data.get('description') };
    if (!isSaving) return { ...values, categoryId: data.get('categoryId') };
    return {
      ...values,
      // A minus sign typed by hand is refused, because the buttons already say which way.
      amount: amount === null || amount < 0 ? null : direction === 'out' ? -amount : amount,
      savingsGoalId: data.get('savingsGoalId'),
    };
  }

  return (
    <FormDialog
      title={transaction ? 'Edit transaction' : 'New transaction'}
      mutation={useSaveTransaction(transaction)}
      readForm={readForm}
      onClose={onClose}
      onSaved={onSaved}
      removal={transaction && { mutation: remove }}
    >
      {(errors) => (
        <>
          <Choice legend="Type" name="type" options={types} value={type} onChange={setType} />
          {isSaving && (
            <Choice
              legend="Direction"
              name="direction"
              options={[
                ['in', 'Set aside'],
                ['out', 'Take back out'],
              ]}
              value={direction}
              onChange={setDirection}
            />
          )}
          <div className="grid gap-5 sm:grid-cols-2">
            <AmountField
              label="Amount"
              cents={transaction && Math.abs(transaction.amount)}
              autoFocus={!transaction}
              error={errors.amount}
            />
            <DateField
              label="Date"
              name="date"

              defaultValue={transaction?.date ?? today}
              error={errors.date}
            />
          </div>
          {isSaving ? (
            <RecordSelect
              label="Savings goal"
              name="savingsGoalId"
              records={goals}
              chosenId={transaction?.savingsGoalId ?? savingsGoalId}
              hint={
                goals.length === 0 ? 'Add a savings goal on the Savings page first.' : undefined
              }
              error={errors.savingsGoalId}
            />
          ) : (
            <RecordSelect
              // Income and expenses have separate categories.
              key={type}
              label="Category"
              name="categoryId"
              records={categories.filter((category) => category.type === type)}
              chosenId={transaction?.type === type ? transaction.categoryId : undefined}
              error={errors.categoryId}
            />
          )}
          <Field
            label="Description (optional)"
            name="description"
            defaultValue={transaction?.description}
            hint="Please leave out account and card numbers."
            error={errors.description}
          />
        </>
      )}
    </FormDialog>
  );
}
