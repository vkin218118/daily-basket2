import { Link } from 'react-router-dom';
import { ShoppingBasket } from 'lucide-react';
import { cx } from '../lib/format';

export function Logo({ compact = false, light = false }: { compact?: boolean; light?: boolean }) {
  return (
    <Link to="/" className="group inline-flex items-center gap-2.5" aria-label="Daily Basket home">
      <span
        className={cx(
          'grid h-10 w-10 place-items-center rounded-2xl transition-transform duration-300 group-hover:-rotate-6',
          light ? 'bg-lime text-deep' : 'bg-forest text-paper',
        )}
      >
        <ShoppingBasket className="h-5 w-5" strokeWidth={1.8} />
      </span>
      {!compact && (
        <span className={cx('font-display text-[1.35rem] font-semibold leading-none tracking-tight', light ? 'text-paper' : 'text-ink')}>
          Daily Basket
        </span>
      )}
    </Link>
  );
}
