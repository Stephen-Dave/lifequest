/** `title` names the browser tab. `heading` is shown instead of it when given. */
export function PageHeader({ title, heading = title, description, action }) {
  return (
    <header className="mb-6 flex flex-wrap items-center justify-between gap-4 sm:mb-8">
      <title>{`${title} · LifeQuest`}</title>
      <div>
        <h1 className="text-[2rem] leading-tight font-bold">{heading}</h1>
        {description && <p className="mt-1 text-muted">{description}</p>}
      </div>
      {action}
    </header>
  );
}
