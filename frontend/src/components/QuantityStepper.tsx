import { Minus, Plus } from 'lucide-react';
import { cx } from '../lib/format';

export function QuantityStepper({
  value,
  onChange,
  min = 0,
  max = 99,
  size = 'sm',
  label = 'quantity',
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  size?: 'sm' | 'md';
  label?: string;
}) {
  const compact = size === 'sm';
  return (
    <div
      className={cx(
        'inline-flex items-center rounded-full border border-forest/25 bg-white text-forest',
        compact ? 'h-9' : 'h-12',
      )}
      aria-label={`Adjust ${label}`}
    >
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onChange(Math.max(min, value - 1));
        }}
        className={cx(
          'grid place-items-center rounded-full transition hover:bg-forest/10',
          compact ? 'h-8 w-8' : 'h-11 w-11',
        )}
        aria-label={`Decrease ${label}`}
        disabled={value <= min}
      >
        <Minus className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
      </button>
      <span
        className={cx('min-w-6 text-center font-semibold tabular-nums', compact ? 'text-xs' : 'text-sm')}
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onChange(Math.min(max, value + 1));
        }}
        className={cx(
          'grid place-items-center rounded-full transition hover:bg-forest/10',
          compact ? 'h-8 w-8' : 'h-11 w-11',
        )}
        aria-label={`Increase ${label}`}
        disabled={value >= max}
      >
        <Plus className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
      </button>
    </div>
  );
}
