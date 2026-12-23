const variants = {
  primary: 'bg-primary text-on-primary hover:bg-primary-hover',
  quiet: 'border border-control-line hover:bg-raised',
};

export function Button({ variant = 'primary', className = '', type = 'button', ...props }) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-control px-4 font-semibold transition-colors disabled:opacity-60 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
