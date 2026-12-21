import { useEffect, useState } from 'react';
import { resolveMediaUrl } from '../lib/api';
import { cx } from '../lib/format';
import type { Product } from '../types';
import { ProductArt } from './ProductArt';

export function ProductImage({
  product,
  className,
  rounded = 'rounded-[1.15rem]',
  size = 'lg',
  eager = false,
}: {
  product: Product;
  className?: string;
  rounded?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  eager?: boolean;
}) {
  const source = resolveMediaUrl(product.imageUrl || product.images?.[0]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [source]);

  if (!source || failed) {
    return (
      <ProductArt
        icon={product.icon}
        tone={product.tone}
        size={size}
        rounded={rounded}
        className={className}
      />
    );
  }

  return (
    <img
      src={source}
      alt={product.name}
      loading={eager ? 'eager' : 'lazy'}
      onError={() => setFailed(true)}
      className={cx('h-full w-full object-cover', rounded, className)}
    />
  );
}
