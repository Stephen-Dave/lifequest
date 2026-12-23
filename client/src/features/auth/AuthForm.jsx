import { Button } from '../../components/Button.jsx';
import { Card } from '../../components/Card.jsx';
import { Logo } from '../../components/Logo.jsx';

/** Page frame and form behaviour shared by login and registration. */
export function AuthForm({ title, description, submitLabel, mutation, footer, children }) {
  const { error, isPending, mutate } = mutation;
  const hasFieldErrors = error && Object.keys(error.fields).length > 0;

  function handleSubmit(event) {
    event.preventDefault();
    if (!isPending) mutate(Object.fromEntries(new FormData(event.currentTarget)));
  }

  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <title>{`${title} · LifeQuest`}</title>
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <Card className="sm:p-8">
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="mt-1 text-muted">{description}</p>
          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            {children(error?.fields ?? {})}
            {error && !hasFieldErrors && (
              <p role="alert" className="text-danger">
                {error.message}
              </p>
            )}
            <Button type="submit" disabled={isPending} className="w-full">
              {isPending ? 'One moment…' : submitLabel}
            </Button>
          </form>
        </Card>
        <p className="mt-6 text-center text-muted">{footer}</p>
      </div>
    </main>
  );
}
