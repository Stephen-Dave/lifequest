import { Field } from '../../components/Field.jsx';
import { toInput } from '../../lib/money.js';

/** An amount in shillings. Read it back with `readKsh`. */
export function AmountField({ label, name = 'amount', cents, ...props }) {
  return (
    <Field
      label={`${label} (KSh)`}
      name={name}
      inputMode="decimal"
      autoComplete="off"
      placeholder="1,250.50"
      defaultValue={toInput(cents)}
      {...props}
    />
  );
}
