import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-muted">
      <Link to="/" className="transition hover:text-forest">
        Home
      </Link>
      {items.map((item) => (
        <span key={`${item.label}-${item.href ?? 'current'}`} className="inline-flex items-center gap-1.5">
          <ChevronRight className="h-3 w-3 text-muted/50" />
          {item.href ? (
            <Link to={item.href} className="transition hover:text-forest">
              {item.label}
            </Link>
          ) : (
            <span className="font-medium text-ink/80">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
