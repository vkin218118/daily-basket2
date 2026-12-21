import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  ShoppingBasket,
  Store,
  Tag,
  Trash2,
  Truck,
} from 'lucide-react';
import { productById, products } from '../data';
import { cx, formatPrice } from '../lib/format';
import { ProductArt } from '../components/ProductArt';
import { QuantityStepper } from '../components/QuantityStepper';
import { ProductCard } from '../components/ProductCard';
import { EmptyState } from '../components/EmptyState';
import { useShop } from '../store/ShopContext';

export function CartPage() {
  const {
    user,
    cart,
    totals,
    mode,
    selectedStore,
    deliveryPincode,
    couponCode,
    setQty,
    removeFromCart,
    applyCoupon,
    removeCoupon,
    setLocationOpen,
    notify,
  } = useShop();
  const [code, setCode] = useState('');
  const [couponMessage, setCouponMessage] = useState<{ ok: boolean; message: string } | null>(null);

  const suggestions = products.filter((product) => product.featured && !cart.some((item) => item.productId === product.id)).slice(0, 4);
  const mrpTotal = cart.reduce((sum, item) => {
    const product = productById(item.productId);
    return sum + (product ? product.mrp * item.qty : 0);
  }, 0);
  const saved = Math.max(0, mrpTotal - totals.subtotal) + totals.discount;
  const freeGap = Math.max(0, 499 - totals.subtotal);
  const progress = Math.min(100, (totals.subtotal / 499) * 100);

  const submitCoupon = async (event: FormEvent) => {
    event.preventDefault();
    const result = await applyCoupon(code);
    setCouponMessage(result);
    if (result.ok) {
      notify(result.message, 'success');
      setCode('');
    } else {
      notify(result.message, 'error');
    }
  };

  if (cart.length === 0) {
    return (
      <div className="container-page py-8 sm:py-12">
        <EmptyState
          icon={ShoppingBasket}
          title="Your basket is taking a little walk"
          body="It is empty for now. Start with the fresh shelf, the pantry, or whatever is missing from dinner."
          headingLevel="h1"
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Link to="/categories" className="btn-primary">Browse the shop</Link>
              <Link to="/search?q=offers" className="btn-outline">See offers</Link>
            </div>
          }
        />
        <section className="mt-12">
          <div className="mb-5 flex items-end justify-between">
            <div>
              <p className="eyebrow">A gentle nudge</p>
              <h2 className="mt-1 font-display text-2xl font-semibold">Popular this week</h2>
            </div>
            <Link to="/search?q=featured" className="text-xs font-semibold text-forest">More picks →</Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {products.filter((product) => product.featured).slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="container-page py-7 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Your basket</p>
          <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight">The useful things.</h1>
          <p className="mt-2 text-sm text-muted">
            {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'} · {user ? 'saved to your account' : 'saved in this browser'}
          </p>
        </div>
        <Link to="/categories" className="text-xs font-semibold text-forest">Keep shopping →</Link>
      </div>

      <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
        <div>
          <div className="rounded-3xl border border-line/80 bg-white">
            <div className="flex flex-wrap items-center gap-3 border-b border-line/70 px-5 py-4">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-lime text-deep">
                {mode === 'pickup' ? <Store className="h-4 w-4" /> : <Truck className="h-4 w-4" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted">Fulfilment</p>
                <p className="truncate text-sm font-semibold">
                  {mode === 'delivery'
                    ? `Delivery · ${deliveryPincode}`
                    : mode === 'pickup' && selectedStore
                      ? `Pickup · ${selectedStore.area}`
                      : 'Choose delivery or pickup'}
                </p>
              </div>
              <button type="button" onClick={() => setLocationOpen(true)} className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-forest transition hover:border-forest/40">
                {mode ? 'Change' : 'Choose'}
              </button>
            </div>

            {mode === 'delivery' && (
              <div className="border-b border-line/70 bg-[#f7faef] px-5 py-3">
                <div className="flex items-center justify-between gap-3 text-[11px]">
                  <span className="font-medium text-forest">
                    {freeGap === 0 ? 'Free delivery unlocked' : `Add ${formatPrice(freeGap)} for free delivery`}
                  </span>
                  <span className="text-muted">{formatPrice(Math.min(totals.subtotal, 499))} / ₹499</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-forest/10">
                  <div className="h-full rounded-full bg-forest transition-all" style={{ width: `${progress}%` }} />
                </div>
              </div>
            )}

            {mode === 'pickup' && selectedStore && (
              <div className="flex items-start gap-2 border-b border-line/70 bg-sky-50/60 px-5 py-3 text-[11px] leading-5 text-muted">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" />
                <span>{selectedStore.address} · {selectedStore.slots[0]}</span>
              </div>
            )}

            <div className="divide-y divide-line/70">
              {cart.map((item) => {
                const product = productById(item.productId);
                if (!product) return null;
                return (
                  <div key={item.productId} className="flex gap-3 p-4 sm:gap-4 sm:p-5">
                    <Link to={`/product/${product.slug}`} className="shrink-0">
                      <ProductArt icon={product.icon} tone={product.tone} size="md" className="h-20 w-20 rounded-2xl sm:h-24 sm:w-24" />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-muted">{product.brand}</p>
                          <Link to={`/product/${product.slug}`} className="mt-0.5 line-clamp-2 text-sm font-semibold leading-5 hover:text-forest sm:text-[15px]">
                            {product.name}
                          </Link>
                          <p className="mt-0.5 text-[11px] text-muted">{product.unit}</p>
                        </div>
                        <button type="button" onClick={() => removeFromCart(product.id)} className="p-1 text-muted transition hover:text-coral" aria-label={`Remove ${product.name}`}>
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="mt-3 flex flex-wrap items-end justify-between gap-2">
                        <div>
                          <span className="text-sm font-bold">{formatPrice(product.price * item.qty)}</span>
                          {product.mrp > product.price && (
                            <span className="ml-1.5 text-[10px] text-muted line-through">{formatPrice(product.mrp * item.qty)}</span>
                          )}
                          {item.qty > 1 && <p className="mt-0.5 text-[10px] text-muted">{formatPrice(product.price)} each</p>}
                        </div>
                        <QuantityStepper value={item.qty} max={product.stock} onChange={(qty) => setQty(product.id, qty)} label={product.name} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-2xl bg-cream/60 px-4 py-3 text-[11px] leading-5 text-muted">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
            <p>
              {user
                ? 'This basket is saved to your Daily Basket account. Prices and stock are confirmed by the store at checkout.'
                : 'This basket lives in your browser until you sign in. Prices are confirmed by the store at checkout.'}
            </p>
          </div>

          <section className="mt-10">
            <div className="mb-4 flex items-end justify-between">
              <div>
                <p className="eyebrow">A small top-up</p>
                <h2 className="mt-1 font-display text-2xl font-semibold">Often added alongside</h2>
              </div>
              <Link to="/search?q=featured" className="text-xs font-semibold text-forest">More →</Link>
            </div>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {suggestions.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-32">
          <div className="rounded-3xl border border-line bg-white p-5">
            <h2 className="font-display text-xl font-semibold">Order summary</h2>

            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-muted">Subtotal ({totals.itemCount} items)</span>
                <span className="font-medium">{formatPrice(totals.subtotal)}</span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between gap-4 text-forest">
                  <span>Coupon {couponCode}</span>
                  <span className="font-medium">− {formatPrice(totals.discount)}</span>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <span className="text-muted">{mode === 'pickup' ? 'Pickup' : 'Delivery'}</span>
                <span className="font-medium">
                  {!mode ? 'Choose at checkout' : totals.deliveryFee === 0 ? 'Free' : formatPrice(totals.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted">Handling</span>
                <span className="font-medium">{formatPrice(totals.handlingFee)}</span>
              </div>
            </div>

            {couponCode ? (
              <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-forest/20 bg-[#f5f9ee] px-3 py-2.5 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-forest">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {couponCode} applied
                </span>
                <button type="button" onClick={() => { removeCoupon(); setCouponMessage(null); }} className="font-semibold text-coral">
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={submitCoupon} className="mt-4">
                <label htmlFor="coupon" className="field-label">
                  Have a demo code?
                </label>
                <div className="flex gap-2">
                  <input id="coupon" value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} placeholder="FRESH10" className="field min-w-0 flex-1 uppercase" />
                  <button type="submit" disabled={!code.trim()} className="btn-outline btn-sm shrink-0">Apply</button>
                </div>
                {couponMessage && !couponMessage.ok && <p className="field-error">{couponMessage.message}</p>}
                <p className="mt-2 text-[10px] text-muted">Try FRESH10, BASKET50 or FREESHIP.</p>
              </form>
            )}

            {saved > 0 && (
              <div className="mt-4 flex items-center justify-between rounded-xl bg-marigold/10 px-3 py-2.5 text-xs text-[#79551b]">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Tag className="h-3.5 w-3.5" />
                  You are saving
                </span>
                <span className="font-bold">{formatPrice(saved)}</span>
              </div>
            )}

            <div className="mt-4 flex items-end justify-between border-t border-line pt-4">
              <span className="text-sm font-semibold">Total</span>
              <span className="font-display text-2xl font-semibold">{formatPrice(totals.total)}</span>
            </div>
            <p className="mt-1 text-right text-[10px] text-muted">Inclusive of all taxes</p>

            {mode ? (
              <Link to="/checkout" className="btn-primary mt-4 w-full">
                Continue to checkout
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <button type="button" onClick={() => setLocationOpen(true)} className="btn-primary mt-4 w-full">
                <MapPin className="h-4 w-4" />
                Choose delivery or pickup
              </button>
            )}
            <Link to="/categories" className="btn-ghost mt-2 w-full">Keep shopping</Link>

            <div className="mt-4 grid grid-cols-2 gap-2 text-[10px] text-muted">
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-forest" />Demo payment</span>
              <span className="inline-flex items-center gap-1.5"><Store className="h-3.5 w-3.5 text-forest" />Free pickup</span>
            </div>
          </div>

          <div className={cx('mt-3 rounded-2xl border border-dashed px-4 py-3 text-[11px] leading-5', mode === 'delivery' ? 'border-forest/20 bg-[#f7faef] text-forest' : 'border-line text-muted')}>
            {mode === 'delivery'
              ? `Delivery to ${deliveryPincode} · ${freeGap === 0 ? 'free' : `₹39 fee applies below ₹499`}`
              : mode === 'pickup'
                ? 'Pickup is always free. Bring your order number to the store.'
                : 'Pickup is free. Delivery is free over ₹499, otherwise ₹39.'}
          </div>
        </aside>
      </div>
    </div>
  );
}
