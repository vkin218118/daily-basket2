import { Link, useLocation, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  CreditCard,
  HelpCircle,
  MapPin,
  Package,
  Printer,
  RotateCcw,
  Store,
  Truck,
  XCircle,
} from 'lucide-react';
import { storeById } from '../data';
import type { OrderStatus } from '../types';
import {
  cx,
  formatDate,
  formatPrice,
  orderStatusLabel,
  orderStatusTone,
  orderSteps,
} from '../lib/format';
import { ProductArt } from '../components/ProductArt';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { EmptyState } from '../components/EmptyState';
import { useShop } from '../store/ShopContext';

const paymentLabels = {
  upi: 'UPI',
  card: 'Card',
  netbanking: 'Net banking',
  cod: 'Cash on delivery',
};

export function OrderPage() {
  const { orderId = '' } = useParams();
  const location = useLocation();
  const fresh = Boolean((location.state as { fresh?: boolean } | null)?.fresh);
  const { orders, ordersLoading, authLoading, user, setAuthOpen, cancelOrder, requestReturn, advanceOrder, notify } = useShop();
  const order = orders.find((entry) => entry.id === orderId);

  if (authLoading && !user) {
    return (
      <div className="container-page py-12">
        <div className="mx-auto max-w-md rounded-3xl border border-line bg-white px-6 py-10 text-center">
          <p className="eyebrow">Order details</p>
          <p className="mt-2 text-sm text-muted">Checking your sign-in…</p>
        </div>
      </div>
    );
  }

  if (ordersLoading && !order) {
    return (
      <div className="container-page py-12">
        <div className="mx-auto max-w-md rounded-3xl border border-line bg-white px-6 py-10 text-center">
          <p className="eyebrow">Order details</p>
          <p className="mt-2 text-sm text-muted">Loading your order…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container-page py-12">
        <EmptyState
          icon={Package}
          title="Sign in to see this order"
          body="Order details are tied to the account used at checkout. Sign in to pick up where you left off."
          headingLevel="h1"
          action={<button type="button" onClick={() => setAuthOpen(true)} className="btn-primary">Sign in</button>}
        />
      </div>
    );
  }

  if (!order || order.userId !== user.id) {
    return (
      <div className="container-page py-12">
        <EmptyState
          icon={Package}
          title="We cannot find that order"
          body="The order number may be incomplete or it belongs to another account. Your order history is the safest place to look."
          headingLevel="h1"
          action={<Link to="/account/orders" className="btn-primary">View order history</Link>}
        />
      </div>
    );
  }

  const store = storeById(order.storeId);
  const isCancelled = order.status === 'cancelled';
  const currentStep = order.status === 'return_requested' || order.status === 'delivered'
    ? 3
    : Math.max(0, orderSteps.indexOf(order.status as (typeof orderSteps)[number]));
  const canCancel = order.status === 'placed' || order.status === 'packed';
  const canReturn = order.status === 'delivered';
  const canAdvance = user.role === 'admin' && !isCancelled && order.status !== 'delivered' && order.status !== 'return_requested';

  const print = () => {
    notify('Opening the browser print dialog', 'info');
    window.setTimeout(() => window.print(), 250);
  };

  return (
    <div className="container-page py-7 sm:py-10">
      <div className="no-print">
        <Breadcrumbs items={[{ label: 'Account', href: '/account' }, { label: 'Orders', href: '/account/orders' }, { label: order.id }]} />
      </div>

      {fresh && (
        <div className="relative mb-5 overflow-hidden rounded-3xl bg-forest p-6 text-paper sm:p-8">
          <div className="absolute -right-12 -top-16 h-48 w-48 rounded-full border-[28px] border-lime/15" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-lime text-deep">
                <CheckCircle2 className="h-6 w-6" />
              </span>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-lime">Order confirmed</p>
                <h1 className="mt-1 font-display text-3xl font-semibold leading-tight">That’s in the basket. Metaphorically.</h1>
                <p className="mt-1.5 text-sm text-paper/60">Order {order.id} · {formatPrice(order.total)} · {order.slot}</p>
              </div>
            </div>
            <Link to="/categories" className="btn-secondary shrink-0">Keep shopping</Link>
          </div>
        </div>
      )}

      {!fresh && (
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Order details</p>
            <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight">{order.id}</h1>
            <p className="mt-1.5 text-sm text-muted">Placed on {formatDate(order.placedAt)} · {order.items.reduce((sum, item) => sum + item.qty, 0)} items</p>
          </div>
          <span className={cx('rounded-full px-3 py-1.5 text-[11px] font-semibold', orderStatusTone[order.status as OrderStatus])}>
            {orderStatusLabel[order.status as OrderStatus]}
          </span>
        </div>
      )}

      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_350px] lg:items-start">
        <div className="space-y-4">
          <section className="rounded-3xl border border-line bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-xl font-semibold">Progress</h2>
              <span className="text-[10px] font-medium text-muted">Status updates are managed by the store</span>
            </div>

            {isCancelled ? (
              <div className="mt-5 flex items-center gap-3 rounded-2xl bg-rose-50 px-4 py-4 text-rose-700">
                <XCircle className="h-5 w-5 shrink-0" />
                <div>
                  <p className="text-sm font-semibold">This order was cancelled</p>
                  <p className="text-[11px]">No real payment was ever taken.</p>
                </div>
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-4 gap-1">
                {orderSteps.map((step, index) => {
                  const done = index <= currentStep;
                  const labels = ['Placed', 'Packed', 'On the way', 'Delivered'];
                  return (
                    <div key={step} className="relative text-center">
                      {index < orderSteps.length - 1 && (
                        <span className={cx('absolute left-1/2 top-3.5 h-0.5 w-full', index < currentStep ? 'bg-forest' : 'bg-line')} />
                      )}
                      <span
                        className={cx(
                          'relative z-10 mx-auto grid h-7 w-7 place-items-center rounded-full border text-[10px]',
                          done ? 'border-forest bg-forest text-paper' : 'border-line bg-white text-muted',
                        )}
                      >
                        {done ? <Check className="h-3.5 w-3.5" /> : index + 1}
                      </span>
                      <p className={cx('mt-2 text-[10px] font-medium', done ? 'text-forest' : 'text-muted')}>{labels[index]}</p>
                    </div>
                  );
                })}
              </div>
            )}

            {order.status === 'return_requested' && (
              <p className="mt-4 rounded-xl bg-orange-50 px-3 py-2 text-[11px] font-medium text-orange-700">
                Return requested. Support would review this within one working day in a real store.
              </p>
            )}

            <div className="mt-5 flex flex-wrap gap-2">
              {canAdvance && (
                <button type="button" onClick={() => advanceOrder(order.id)} className="btn-outline btn-sm">
                  Advance status
                </button>
              )}
              {canCancel && (
                <button type="button" onClick={() => cancelOrder(order.id)} className="btn-danger btn-sm">
                  Cancel order
                </button>
              )}
              {canReturn && (
                <button type="button" onClick={() => requestReturn(order.id)} className="btn-outline btn-sm">
                  <RotateCcw className="h-3.5 w-3.5" />
                  Request return
                </button>
              )}
              <button type="button" onClick={print} className="btn-ghost btn-sm">
                <Printer className="h-3.5 w-3.5" />
                Print summary
              </button>
            </div>
          </section>

          <section className="rounded-3xl border border-line bg-white p-5 sm:p-6">
            <h2 className="font-display text-xl font-semibold">Items</h2>
            <div className="mt-4 divide-y divide-line/70">
              {order.items.map((item) => (
                <div key={item.productId} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <ProductArt icon={item.icon} tone={item.tone} size="md" className="h-14 w-14 shrink-0 rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{item.name}</p>
                    <p className="mt-0.5 text-[11px] text-muted">{item.brand} · {item.unit} · Qty {item.qty}</p>
                  </div>
                  <p className="text-sm font-semibold">{formatPrice(item.price * item.qty)}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-line bg-white p-4">
              <div className="flex items-center gap-2 text-forest">
                {order.mode === 'pickup' ? <Store className="h-4 w-4" /> : <Truck className="h-4 w-4" />}
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em]">{order.mode === 'pickup' ? 'Pickup' : 'Delivery'}</p>
              </div>
              <p className="mt-2 text-sm font-semibold">{order.slot}</p>
              <p className="mt-1 text-[11px] leading-5 text-muted">
                {order.mode === 'pickup' && store
                  ? `${store.name} · ${store.address}`
                  : order.address
                    ? `${order.address.recipient}, ${order.address.line1}${order.address.line2 ? `, ${order.address.line2}` : ''}, ${order.address.city} ${order.address.pincode}`
                    : 'Address no longer available'}
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-white p-4">
              <div className="flex items-center gap-2 text-forest">
                <CreditCard className="h-4 w-4" />
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em]">Payment</p>
              </div>
              <p className="mt-2 text-sm font-semibold">{paymentLabels[order.paymentMethod]}</p>
              <p className="mt-1 text-[11px] leading-5 text-muted">Simulated payment · no real money moved</p>
            </div>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-32">
          <div className="rounded-3xl border border-line bg-white p-5">
            <h2 className="font-display text-xl font-semibold">Receipt</h2>
            <div className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-muted">Subtotal</span><span className="font-medium">{formatPrice(order.subtotal)}</span></div>
              {order.discount > 0 && <div className="flex justify-between text-forest"><span>Coupon {order.couponCode}</span><span>− {formatPrice(order.discount)}</span></div>}
              <div className="flex justify-between"><span className="text-muted">Delivery</span><span className="font-medium">{order.deliveryFee === 0 ? 'Free' : formatPrice(order.deliveryFee)}</span></div>
              <div className="flex justify-between"><span className="text-muted">Handling</span><span className="font-medium">{formatPrice(order.handlingFee)}</span></div>
              <div className="flex items-end justify-between border-t border-line pt-3 text-sm font-semibold">
                <span>Total</span>
                <span className="font-display text-2xl">{formatPrice(order.total)}</span>
              </div>
            </div>
            <p className="mt-2 text-[10px] text-muted">Inclusive of all taxes</p>
          </div>

          <div className="rounded-3xl bg-cream/60 p-5">
            <div className="flex items-center gap-2">
              <Clock3 className="h-4 w-4 text-forest" />
              <p className="text-xs font-semibold">Need a hand?</p>
            </div>
            <p className="mt-1.5 text-[11px] leading-5 text-muted">
              Every order in this store is a demo. For the shape of support, visits are free and questions are welcome.
            </p>
            <Link to="/help" className="btn-outline btn-sm mt-3 w-full">
              <HelpCircle className="h-3.5 w-3.5" />
              Visit help centre
            </Link>
          </div>

          <div className="rounded-3xl border border-line bg-white p-5">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-forest" />
              <p className="text-xs font-semibold">Ordered from</p>
            </div>
            <p className="mt-2 text-xs font-medium">{store?.name ?? 'Daily Basket demo store'}</p>
            <p className="mt-0.5 text-[11px] leading-5 text-muted">{store?.address ?? 'Address unavailable'}</p>
            <Link to="/account/orders" className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-forest">
              All orders
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
