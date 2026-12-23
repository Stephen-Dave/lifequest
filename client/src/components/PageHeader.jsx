export function PageHeader({ title, description }) {
  return (
    <header className="mb-6 sm:mb-8">
      <title>{`${title} · LifeQuest`}</title>
      <h1 className="text-[2rem] leading-tight font-bold">{title}</h1>
      {description && <p className="mt-1 text-muted">{description}</p>}
    </header>
  );
}
