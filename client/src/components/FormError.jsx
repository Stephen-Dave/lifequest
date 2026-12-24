/** Shows a failure that is not already explained beside a field. */
export function FormError({ error }) {
  if (!error || Object.keys(error.fields ?? {}).length > 0) return null;
  return (
    <p role="alert" className="text-danger">
      {error.message}
    </p>
  );
}
