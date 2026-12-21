import { Star } from 'lucide-react';
import { cx } from '../lib/format';

export function Rating({
  value,
  reviews,
  className,
}: {
  value: number;
  reviews?: number;
  className?: string;
}) {
  return (
    <span className={cx('inline-flex items-center gap-1 text-[11px] font-medium text-ink/55', className)}>
      <Star className="h-3 w-3 fill-marigold text-marigold" />
      <span className="font-semibold text-ink/75">{value.toFixed(1)}</span>
      {reviews !== undefined && <span>({reviews})</span>}
    </span>
  );
}
