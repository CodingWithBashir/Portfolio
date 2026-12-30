export function SectionHeading({
  eyebrow,
  title,
  children,
  action,
  id,
}: {
  eyebrow: string;
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
  id?: string;
}) {
  return (
    <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl space-y-3">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-accent">{eyebrow}</p>
        <h2 id={id} className="text-3xl font-bold sm:text-4xl">
          {title}
        </h2>
        {children && <p className="text-muted sm:text-lg">{children}</p>}
      </div>
      {action}
    </div>
  );
}
