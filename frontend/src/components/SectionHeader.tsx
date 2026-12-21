import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function SectionHeader({
  eyebrow,
  title,
  body,
  to,
  linkLabel = 'See all',
}: {
  eyebrow?: string;
  title: string;
  body?: string;
  to?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h2 className="font-display text-[1.7rem] font-semibold leading-tight tracking-tight text-ink sm:text-3xl">{title}</h2>
        {body && <p className="mt-2 max-w-xl text-sm leading-6 text-muted">{body}</p>}
      </div>
      {to && (
        <Link to={to} className="group inline-flex items-center gap-1.5 text-sm font-semibold text-forest">
          {linkLabel}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}
