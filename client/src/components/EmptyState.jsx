import { Card } from './Card.jsx';

/** Shown where content will be. `areaClass` is the text colour of the life area. */
export function EmptyState({ icon: Icon, areaClass, title, children }) {
  return (
    <Card className="flex flex-col items-center px-6 py-14 text-center sm:py-20">
      <Icon aria-hidden className={`size-10 ${areaClass}`} strokeWidth={1.75} />
      <h2 className="mt-5 text-xl font-semibold">{title}</h2>
      <p className="mt-2 max-w-md text-muted">{children}</p>
    </Card>
  );
}
