import {
  Apple,
  Baby,
  Banana,
  Brush,
  Candy,
  Carrot,
  Cherry,
  Citrus,
  Coffee,
  Cookie,
  CookingPot,
  Croissant,
  CupSoda,
  Droplets,
  Egg,
  Grape,
  Heart,
  Leaf,
  Milk,
  Package,
  Salad,
  Sandwich,
  ShoppingBag,
  Sparkles,
  SprayCan,
  Sprout,
  Sun,
  Wheat,
  type LucideIcon,
} from 'lucide-react';
import { cx } from '../lib/format';
import { toneInk, toneSurface } from '../lib/tones';
import type { Tone } from '../types';

const icons: Record<string, LucideIcon> = {
  apple: Apple,
  baby: Baby,
  banana: Banana,
  brush: Brush,
  candy: Candy,
  carrot: Carrot,
  cherry: Cherry,
  citrus: Citrus,
  coffee: Coffee,
  cookie: Cookie,
  'cooking-pot': CookingPot,
  croissant: Croissant,
  'cup-soda': CupSoda,
  droplets: Droplets,
  egg: Egg,
  grape: Grape,
  heart: Heart,
  leaf: Leaf,
  milk: Milk,
  package: Package,
  salad: Salad,
  sandwich: Sandwich,
  'shopping-bag': ShoppingBag,
  sparkles: Sparkles,
  spray: SprayCan,
  sprout: Sprout,
  sun: Sun,
  wheat: Wheat,
};

const sizes = {
  sm: 'h-8 w-8',
  md: 'h-12 w-12',
  lg: 'h-20 w-20',
  xl: 'h-32 w-32',
};

export function ProductArt({
  icon,
  tone,
  size = 'md',
  className,
  rounded = 'rounded-3xl',
}: {
  icon: string;
  tone: Tone;
  size?: keyof typeof sizes;
  className?: string;
  rounded?: string;
}) {
  const Icon = icons[icon] ?? Package;
  return (
    <div
      className={cx(
        'relative isolate flex items-center justify-center overflow-hidden',
        toneSurface[tone],
        toneInk[tone],
        rounded,
        className,
      )}
    >
      <span className="absolute -right-5 -top-6 h-20 w-20 rounded-full bg-white/35" />
      <span className="absolute -bottom-7 -left-5 h-24 w-24 rounded-full border border-white/40 bg-white/20" />
      <span className="absolute bottom-3 right-3 h-1.5 w-1.5 rounded-full bg-current opacity-25" />
      <Icon className={cx('relative z-10', sizes[size])} strokeWidth={1.4} aria-hidden="true" />
    </div>
  );
}
