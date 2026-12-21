import { Heart, Plus, Store } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Product } from '../types';
import { cx, discountPercent, formatPrice } from '../lib/format';
import { useShop } from '../store/ShopContext';
import { ProductImage } from './ProductImage';
import { QuantityStepper } from './QuantityStepper';
import { Rating } from './Rating';

export function ProductCard({ product, className }: { product: Product; className?: string }) {
  const { cart, addToCart, setQty, favorites, toggleFavorite } = useShop();
  const inCart = cart.find((item) => item.productId === product.id);
  const saved = favorites.includes(product.id);
  const off = discountPercent(product.price, product.mrp);
  const badge = product.stock === 0 ? 'Sold out' : off > 0 ? `${off}% off` : product.tags.includes('new') ? 'New' : product.tags.includes('bestseller') ? 'Bestseller' : '';

  return (
    <article
      className={cx(
        'group relative flex min-w-0 flex-col rounded-3xl border border-line/80 bg-white p-2.5 transition duration-300 hover:-translate-y-0.5 hover:border-forest/20 hover:shadow-lift',
        className,
      )}
    >
      <Link to={`/product/${product.slug}`} className="relative block overflow-hidden rounded-[1.15rem]">
        <ProductImage
          product={product}
          size="lg"
          rounded="rounded-[1.15rem]"
          className="aspect-[5/4] w-full transition-transform duration-500 group-hover:scale-[1.03]"
        />
        {badge && (
          <span
            className={cx(
              'absolute left-2.5 top-2.5 rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-[0.08em]',
              product.stock === 0 ? 'bg-ink/75 text-paper' : off > 0 ? 'bg-coral text-white' : 'bg-white/90 text-deep',
            )}
          >
            {badge}
          </span>
        )}
      </Link>

      <button
        type="button"
        onClick={() => toggleFavorite(product.id)}
        className={cx(
          'absolute right-4 top-4 z-10 grid h-8 w-8 place-items-center rounded-full bg-white/85 backdrop-blur transition hover:bg-white',
          saved ? 'text-coral' : 'text-ink/45 hover:text-coral',
        )}
        aria-label={saved ? `Remove ${product.name} from favourites` : `Save ${product.name} to favourites`}
        aria-pressed={saved}
      >
        <Heart className={cx('h-4 w-4', saved && 'fill-coral')} />
      </button>

      <div className="flex flex-1 flex-col px-1.5 pb-1 pt-3">
        <p className="truncate text-[10px] font-semibold uppercase tracking-[0.13em] text-muted">{product.brand}</p>
        <p className="mt-0.5 flex items-center gap-1 truncate text-[9px] text-muted/80"><Store className="h-2.5 w-2.5 shrink-0" /> {product.storeName || 'Daily Basket'}</p>
        <Link to={`/product/${product.slug}`} className="mt-1 line-clamp-2 text-[13px] font-semibold leading-5 text-ink transition hover:text-forest">
          {product.name}
        </Link>
        <div className="mt-1 flex items-center justify-between gap-2">
          <span className="text-[11px] text-muted">{product.unit}</span>
          <Rating value={product.rating} />
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-1.5">
              <span className="text-[15px] font-bold text-ink">{formatPrice(product.price)}</span>
              {product.mrp > product.price && <span className="text-[11px] text-muted line-through">{formatPrice(product.mrp)}</span>}
            </div>
            {product.stock > 0 && product.stock <= 4 && <p className="mt-0.5 text-[10px] font-medium text-coral">Only {product.stock} left</p>}
          </div>

          {product.stock === 0 ? (
            <span className="rounded-full bg-cream px-3 py-2 text-[10px] font-semibold uppercase tracking-wide text-muted">Sold out</span>
          ) : inCart ? (
            <QuantityStepper value={inCart.qty} max={product.stock} onChange={(qty) => setQty(product.id, qty)} label={product.name} />
          ) : (
            <button
              type="button"
              onClick={() => addToCart(product.id)}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-forest/25 text-forest transition hover:bg-forest hover:text-paper"
              aria-label={`Add ${product.name} to basket`}
            >
              <Plus className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
