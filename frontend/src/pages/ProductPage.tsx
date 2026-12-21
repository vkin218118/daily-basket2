import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ChevronRight,
  Clock3,
  Heart,
  MapPin,
  Minus,
  PackageCheck,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBasket,
  Sparkles,
  Star,
  Store,
  Truck,
} from 'lucide-react';
import {
  categoryBySlug,
  coupons,
  departmentBySlug,
  productBySlug,
  productsByCategory,
} from '../data';
import { cx, discountPercent, formatPrice } from '../lib/format';
import { ProductImage } from '../components/ProductImage';
import { ProductCard } from '../components/ProductCard';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { EmptyState } from '../components/EmptyState';
import { SectionHeader } from '../components/SectionHeader';
import { useShop } from '../store/ShopContext';

const storageNote: Record<string, string> = {
  produce: 'Keep refrigerated. Wash just before use. Best within 3–5 days of delivery.',
  dairy: 'Keep chilled at 2–4°C. Check the pack date and consume within the printed window.',
  staples: 'Store in an airtight jar, away from direct sunlight and moisture.',
  snacks: 'Keep the pack sealed after opening. Store in a cool, dry place.',
  instant: 'Keep in a cool, dry pantry. Follow the cooking instructions on the pack.',
  home: 'Store upright, out of reach of children. Use as directed on the label.',
  care: 'Store in a cool, dry place. Patch test before first use and stop if irritation occurs.',
  baby: 'Store out of reach of children. Check the pack for age guidance and always supervise use.',
};

export function ProductPage() {
  const { slug = '' } = useParams();
  const product = productBySlug(slug);
  const { cart, addToCart, setQty, favorites, toggleFavorite, mode, deliveryPincode, selectedStore, setLocationOpen, notify } = useShop();
  const [qty, setLocalQty] = useState(1);

  if (!product) {
    return (
      <div className="container-page py-12">
        <EmptyState
          icon={ShoppingBasket}
          title="That product is no longer on the shelf"
          body="It may have been renamed or the link is incomplete. Search the shop for something just as useful."
          headingLevel="h1"
          action={<Link to="/search" className="btn-primary">Search the shop</Link>}
        />
      </div>
    );
  }

  const category = categoryBySlug(product.categorySlug);
  const department = departmentBySlug(product.departmentSlug);
  const inCart = cart.find((item) => item.productId === product.id);
  const saved = favorites.includes(product.id);
  const off = discountPercent(product.price, product.mrp);
  const related = productsByCategory(product.categorySlug).filter((entry) => entry.id !== product.id).slice(0, 4);
  const fallbackRelated = related.length >= 4 ? related : [
    ...related,
    ...productsByCategory('fresh-vegetables').filter((entry) => entry.id !== product.id),
  ].slice(0, 4);

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      notify(`${code} copied`, 'success');
    } catch {
      notify(`Use code ${code} at checkout`, 'info');
    }
  };

  return (
    <div className="container-page py-6 sm:py-9">
      <Breadcrumbs
        items={[
          { label: 'Categories', href: '/categories' },
          ...(category ? [{ label: category.name, href: `/category/${category.slug}` }] : []),
          { label: product.name },
        ]}
      />

      <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
        <div>
          <div className="relative overflow-hidden rounded-[2rem] border border-line/70 bg-cream">
            <ProductImage product={product} size="xl" rounded="rounded-[2rem]" className="aspect-square w-full" eager />
            {off > 0 && (
              <span className="absolute left-4 top-4 rounded-full bg-coral px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-white">
                Save {off}%
              </span>
            )}
            <span className="absolute bottom-4 left-4 rounded-full bg-white/85 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-forest backdrop-blur">
              {product.brand}
            </span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            {[
              { icon: Sparkles, title: 'Packed simply' },
              { icon: ShieldCheck, title: 'Clear pricing' },
              { icon: RotateCcw, title: 'Easy returns' },
            ].map((item) => (
              <div key={item.title} className="rounded-xl border border-line/70 bg-white px-2 py-3">
                <item.icon className="mx-auto h-4 w-4 text-forest" />
                <p className="mt-1.5 text-[10px] font-medium text-muted">{item.title}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:pt-2">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.17em] text-fern">{product.brand}</p>
              <h1 className="mt-2 font-display text-4xl font-semibold leading-[1.03] tracking-tight sm:text-[3.2rem]">{product.name}</h1>
              <p className="mt-2 text-sm text-muted">{product.unit}</p>
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-cream/70 px-2.5 py-1 text-[10px] font-semibold text-forest">
                <Store className="h-3 w-3" /> Sold by {product.storeName || 'Daily Basket'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => toggleFavorite(product.id)}
              className={cx('grid h-11 w-11 shrink-0 place-items-center rounded-full border transition', saved ? 'border-coral/20 bg-coral/10 text-coral' : 'border-line bg-white text-muted hover:text-coral')}
              aria-label={saved ? 'Remove from favourites' : 'Save to favourites'}
              aria-pressed={saved}
            >
              <Heart className={cx('h-5 w-5', saved && 'fill-coral')} />
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#eef5e4] px-2.5 py-1 text-[11px] font-semibold text-forest">
              <Star className="h-3 w-3 fill-marigold text-marigold" />
              {product.rating.toFixed(1)} · {product.reviews} reviews
            </span>
            <span className="text-[11px] text-muted">{product.tags.slice(0, 3).join(' · ')}</span>
          </div>

          <div className="mt-5 flex flex-wrap items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight">{formatPrice(product.price)}</span>
            {product.mrp > product.price && (
              <>
                <span className="text-sm text-muted line-through">{formatPrice(product.mrp)}</span>
                <span className="rounded-full bg-coral/10 px-2 py-0.5 text-[10px] font-bold text-coral">Save {formatPrice(product.mrp - product.price)}</span>
              </>
            )}
            <span className="ml-auto text-[10px] text-muted">Inclusive of all taxes</span>
          </div>

          <p className="mt-5 max-w-xl text-sm leading-7 text-ink/65">{product.description}</p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex h-12 items-center rounded-full border border-line bg-white">
              <button type="button" onClick={() => setLocalQty((current) => Math.max(1, current - 1))} className="grid h-11 w-11 place-items-center rounded-full text-forest hover:bg-forest/5" aria-label="Decrease quantity">
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-8 text-center text-sm font-semibold tabular-nums">{qty}</span>
              <button type="button" onClick={() => setLocalQty((current) => Math.min(product.stock, current + 1))} className="grid h-11 w-11 place-items-center rounded-full text-forest hover:bg-forest/5" aria-label="Increase quantity">
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <button
              type="button"
              disabled={product.stock === 0}
              onClick={() => addToCart(product.id, qty)}
              className="btn-primary h-12 flex-1 sm:flex-none sm:min-w-[220px]"
            >
              <ShoppingBasket className="h-4 w-4" />
              {product.stock === 0 ? 'Sold out' : `Add ${qty} to basket · ${formatPrice(product.price * qty)}`}
            </button>
          </div>
          {inCart && (
            <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-cream/70 px-4 py-2.5 text-xs">
              <span className="font-medium text-forest">{inCart.qty} in your basket</span>
              <button type="button" onClick={() => setQty(product.id, 0)} className="font-semibold text-coral">
                Remove
              </button>
            </div>
          )}
          <p className={cx('mt-2 text-[11px] font-medium', product.stock <= 4 ? 'text-coral' : 'text-muted')}>
            {product.stock === 0 ? 'Currently unavailable at this demo store' : product.stock <= 4 ? `Only ${product.stock} left on the shelf` : 'In stock at your selected store'}
          </p>

          <div className="mt-6 grid gap-2 sm:grid-cols-2">
            <button type="button" onClick={() => setLocationOpen(true)} className="flex items-start gap-3 rounded-2xl border border-line bg-white p-4 text-left transition hover:border-forest/30">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
              <span>
                <span className="block text-xs font-semibold">{mode === 'delivery' ? `Deliver to ${deliveryPincode}` : 'Check delivery'}</span>
                <span className="mt-0.5 block text-[11px] leading-4 text-muted">{mode === 'delivery' ? 'Free over ₹499 · same-day slots' : 'Enter a pincode for slots'}</span>
              </span>
            </button>
            <button type="button" onClick={() => setLocationOpen(true)} className="flex items-start gap-3 rounded-2xl border border-line bg-white p-4 text-left transition hover:border-forest/30">
              <Store className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
              <span>
                <span className="block text-xs font-semibold">{mode === 'pickup' && selectedStore ? `Pickup · ${selectedStore.area}` : 'Pick up nearby'}</span>
                <span className="mt-0.5 block text-[11px] leading-4 text-muted">Free · ready in 30 minutes</span>
              </span>
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-marigold" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">Demo offers</span>
            {coupons.slice(0, 2).map((coupon) => (
              <button key={coupon.code} type="button" onClick={() => copyCode(coupon.code)} className="rounded-full border border-dashed border-forest/30 bg-[#f5f9ee] px-2.5 py-1 text-[10px] font-bold text-forest">
                {coupon.code}
              </button>
            ))}
          </div>

          <div className="mt-7 divide-y divide-line/70 border-y border-line/70">
            <details open className="group py-3.5">
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold">
                Details & storage
                <ChevronRight className="h-4 w-4 text-muted transition group-open:rotate-90" />
              </summary>
              <div className="pt-3 text-xs leading-6 text-muted">
                <p>{storageNote[product.departmentSlug] ?? 'Store in a cool, dry place.'}</p>
                <p className="mt-2">Category: {category?.name} · Department: {department?.name} · Unit: {product.unit}</p>
              </div>
            </details>
            <details className="group py-3.5">
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold">
                Returns & freshness
                <ChevronRight className="h-4 w-4 text-muted transition group-open:rotate-90" />
              </summary>
              <div className="pt-3 text-xs leading-6 text-muted">
                Fresh items can be reported within 24 hours of delivery; pantry goods within 7 days. Personal care and opened items are not eligible. In this demo, use the order page to request a return.
              </div>
            </details>
            <details className="group py-3.5">
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold">
                Demo product note
                <ChevronRight className="h-4 w-4 text-muted transition group-open:rotate-90" />
              </summary>
              <div className="pt-3 text-xs leading-6 text-muted">
                This is an original, fictional product created for a portfolio storefront. Nutrition, certifications and manufacturer details are intentionally not shown.
              </div>
            </details>
          </div>

          <div className="mt-5 flex flex-wrap gap-1.5">
            {product.tags.map((tag) => (
              <Link key={tag} to={`/search?q=${encodeURIComponent(tag)}`} className="chip capitalize">
                {tag.replace('-', ' ')}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <section className="mt-14">
        <SectionHeader eyebrow="Carry on" title="Goes well with this" body={`More from ${category?.name ?? 'the same aisle'}.`} to={category ? `/category/${category.slug}` : '/categories'} />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {fallbackRelated.map((entry) => (
            <ProductCard key={entry.id} product={entry} />
          ))}
        </div>
      </section>

      <div className="mt-10 grid gap-3 rounded-2xl border border-line bg-white p-5 sm:grid-cols-3">
        <div className="flex items-center gap-3">
          <PackageCheck className="h-5 w-5 text-forest" />
          <p className="text-xs leading-5 text-muted"><span className="block font-semibold text-ink">Packed with care</span>Simple packaging, fewer surprises.</p>
        </div>
        <div className="flex items-center gap-3">
          <Clock3 className="h-5 w-5 text-forest" />
          <p className="text-xs leading-5 text-muted"><span className="block font-semibold text-ink">Slots that fit</span>Same-day delivery or quick pickup.</p>
        </div>
        <div className="flex items-center gap-3">
          <MapPin className="h-5 w-5 text-forest" />
          <p className="text-xs leading-5 text-muted"><span className="block font-semibold text-ink">Neighbourhood first</span>Six demo stores across three cities.</p>
        </div>
      </div>
    </div>
  );
}
