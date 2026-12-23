export function Card({ className = '', ...props }) {
  return (
    <div
      className={`rounded-card border border-line bg-surface p-4 sm:p-6 ${className}`}
      {...props}
    />
  );
}
