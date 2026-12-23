import { Button } from './Button.jsx';

/** Fills the screen while the app opens. */
export function LoadingScreen() {
  return (
    <div role="status" className="grid min-h-dvh place-items-center">
      <p className="animate-pulse text-muted">Opening LifeQuest…</p>
    </div>
  );
}

/** Fills the screen when something prevents the page from being shown. */
export function ErrorScreen({ title, message, actionLabel, onAction }) {
  return (
    <main className="grid min-h-dvh place-items-center p-6 text-center">
      <div>
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="mt-2 mb-6 max-w-md text-muted">{message}</p>
        <Button onClick={onAction}>{actionLabel}</Button>
      </div>
    </main>
  );
}
