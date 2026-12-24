import { FormDialog } from '../../components/FormDialog.jsx';
import { readKsh } from '../../lib/money.js';
import { AmountField } from './AmountField.jsx';
import { useSaveStartingBalance } from './queries.js';

export function StartingBalanceDialog({ cents, onClose }) {
  return (
    <FormDialog
      title="Starting balance"
      mutation={useSaveStartingBalance()}
      readForm={(data) => ({ startingBalance: readKsh(data.get('startingBalance')) })}
      onClose={onClose}
    >
      {(errors) => (
        <AmountField
          label="What you had before your first record"
          name="startingBalance"
          cents={cents}
          hint="Your records are added to this, so the balance matches real life."
          error={errors.startingBalance}
        />
      )}
    </FormDialog>
  );
}
