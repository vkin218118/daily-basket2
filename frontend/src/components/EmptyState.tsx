import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export function EmptyState({
  icon: Icon,
  title,
  body,
  action,
  className,
  headingLevel = 'h2',
}: {
  icon: LucideIcon;
  title: string;
  body: string;
  action?: ReactNode;
  className?: string;
  headingLevel?: 'h1' | 'h2';
}) {
  const Heading = headingLevel;

  return (
    <div className={`surface flex flex-col items-center justify-center px-6 py-14 text-center ${className ?? ''}`}>
      <span className="mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-white text-forest shadow-lift">
        <Icon className="h-6 w-6" strokeWidth={1.6} />
      </span>
      <Heading className="font-display text-2xl font-semibold text-ink">{title}</Heading>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted">{body}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
