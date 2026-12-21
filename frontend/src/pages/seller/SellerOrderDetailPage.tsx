import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  MapPin,
  PackageCheck,
  Phone,
  Store,
  Truck,
  X,
} from 'lucide-react';
import { api, ApiError, resolveMediaUrl } from '../../lib/api';
import { cx, formatPrice, orderStatusTone } from '../../lib/format';
import { useSeller } from '../../store/SellerContext';
import { useShop } from '../../store/ShopContext';
import type { OrderStatus, SellerOrder } from '../../types';

const steps: Array<{ value: OrderStatus; label: string; icon: typeof Clock3 }> = [
  { value: 'placed', label: 'New', icon: Clock3 },
  { value: 'packed', label: 'Packed', icon: PackageCheck },
  { value: 'out_for_delivery', label: 'Out for delivery', icon: Truck },
  { value: 'delivered', label: 'Delivered', icon: CheckCircle2 },
];

const statusActions: Partial<Record<OrderStatus, { next: OrderStatus; label: string; icon: typeof Check }>> = {
  placed: { next: 'packed', label: 'Accept & pack', icon: Check },
  packed: { next: 'out_for_delivery', label: 'Send out for delivery', icon: Truck },
  out_for_delivery: { next: 'delivered', label: 'Mark as delivered', icon: CheckCircle2 },
};

const labelFor = (status: OrderStatus) => (status === 'placed' ? 'New order' : status.replace(/_/g, ' '));

export function SellerOrderDetailPage() {
  const { orderNumber = '' } = useParams();
  const navigate = useNavigate();
  const { shopId, refreshNotifications } = useSeller();
  const { notify } = useShop();
  const [order, setOrder] = useState<SellerOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!shopId || !orderNumber) return;
    setLoading(true);
    try {
      const result = await api.seller.orders.get(orderNumber, shopId);
      setOrder(result.order);
      setError(null);
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Could not load this order');
    } finally {
      setLoading(false);
    }
  }, [orderNumber, shopId]);

  useEffect(() => {
    void load();
  }, [load]);

  const move = async (next: OrderStatus) => {
    if (!order) return;
    if (next === 'cancelled' && !window.confirm(`Cancel your items from ${order.orderNumber}? Reserved stock will be returned to your shop.`)) return;
    setBusy(true);
    try {
      const result = await api.seller.orders.updateStatus(order.orderNumber, next, shopId || undefined);
      setOrder(result.order);
      notify(`Order ${order.orderNumber} is now ${labelFor(next)}`, 'success');
      void refreshNotifications();
    } catch (cause) {
      notify(cause instanceof ApiError ? cause.message : 'Could not update this order', 'error');
    } finally {
      setBusy(false);
    }
  };

  if (loading && !order) {
    return <div className="flex min-h-[280px] items-center justify-center gap-2 text-sm text-muted"><LoaderCircle className="h-4 w-4 animate-spin" /> Loading order…</div>;
  }

  if (error || !order) {
    return (
      <div className="rounded-2xl border border-coral/20 bg-coral/5 p-8 text-center">
        <AlertTriangle className="mx-auto h-6 w-6 text-coral" />
        <p className="mt-3 text-sm font-semibold text-coral">{error || 'Order not found'}</p>
        <button type="button" onClick={() => navigate('/seller/orders')} className="btn-outline btn-sm mt-4"><ArrowLeft className="h-4 w-4" /> Back to orders</button>
      </div>
    );
  }

  const action = statusActions[order.shopStatus];
  const activeIndex = steps.findIndex((step) => step.value === order.shopStatus);
  const canCancel = order.shopStatus === 'placed' || order.shopStatus === 'packed';
  const customerName = order.customer?.name || order.address?.recipient || 'Customer';

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/seller/orders" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition hover:text-forest"><ArrowLeft className="h-4 w-4" /> All orders</Link>
        {order.storeIds.length > 1 && <span className="rounded-full bg-cream px-3 py-1 text-[10px] text-muted">Part of a multi-shop order · your items only</span>}
      </div>

      <section className="overflow-hidden rounded-2xl border border-line/80 bg-white">
        <div className="flex flex-col gap-3 border-b border-line/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight">{order.orderNumber}</h1>
              <span className={cx('rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide', orderStatusTone[order.shopStatus])}>{labelFor(order.shopStatus)}</span>
            </div>
            <p className="mt-1 text-[11px] text-muted">Placed {new Date(order.placedAt).toLocaleString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' })} · {order.mode === 'delivery' ? 'Delivery' : 'Pickup'}</p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-lg font-bold text-forest">{formatPrice(order.subtotal)}</p>
            <p className="text-[10px] text-muted">Your items total</p>
          </div>
        </div>

        <div className="grid gap-4 border-b border-line/70 p-5 sm:grid-cols-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">Customer</p>
            <p className="mt-1 text-xs font-semibold">{customerName}</p>
            {order.customer?.phone && <p className="mt-1 flex items-center gap-1 text-[11px] text-muted"><Phone className="h-3 w-3" /> {order.customer.phone}</p>}
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">{order.mode === 'delivery' ? 'Delivery address' : 'Pickup'}</p>
            {order.mode === 'delivery' && order.address ? (
              <p className="mt-1 flex items-start gap-1 text-[11px] leading-5 text-muted"><MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {order.address.line1}{order.address.line2 ? `, ${order.address.line2}` : ''}, {order.address.city}, {order.address.state} {order.address.pincode}</p>
            ) : (
              <p className="mt-1 flex items-center gap-1 text-[11px] text-muted"><Store className="h-3.5 w-3.5" /> Customer will collect from your shop.</p>
            )}
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">Slot & payment</p>
            <p className="mt-1 text-[11px] text-muted">{order.slot}</p>
            <p className="mt-1 text-[11px] font-semibold uppercase">{order.paymentMethod}</p>
          </div>
        </div>

        {order.shopStatus !== 'cancelled' ? (
          <div className="border-b border-line/70 px-5 py-5">
            <div className="flex items-center">
              {steps.map((step, index) => {
                const reached = activeIndex >= index;
                return (
                  <div key={step.value} className={cx('flex items-center', index < steps.length - 1 && 'flex-1')}>
                    <div className="flex flex-col items-center gap-1.5">
                      <span className={cx('grid h-8 w-8 place-items-center rounded-full border-2', reached ? 'border-forest bg-forest text-paper' : 'border-line bg-white text-muted')}>
                        <step.icon className="h-3.5 w-3.5" />
                      </span>
                      <span className={cx('whitespace-nowrap text-[9px] font-semibold', reached ? 'text-forest' : 'text-muted')}>{step.label}</span>
                    </div>
                    {index < steps.length - 1 && <span className={cx('mx-1 -mt-4 h-0.5 flex-1 sm:mx-2', activeIndex > index ? 'bg-forest' : 'bg-line')} />}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 border-b border-line/70 bg-coral/5 px-5 py-4 text-xs font-semibold text-coral"><X className="h-4 w-4" /> Your items from this order were cancelled. Stock was returned.</div>
        )}

        <div className="p-5">
          <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Your items</h2>
          <div className="mt-3 divide-y divide-line/60">
            {order.items.map((item) => (
              <div key={item.productId} className="flex items-center gap-3 py-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-cream text-[10px] font-bold uppercase text-forest">
                  {item.imageUrl ? <img src={resolveMediaUrl(item.imageUrl)} alt="" className="h-full w-full object-cover" /> : item.name.slice(0, 2)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-semibold">{item.name}</span>
                  <span className="text-[10px] text-muted">{item.unit} · {formatPrice(item.price)} each</span>
                </span>
                <span className="text-xs font-semibold">× {item.qty}</span>
                <span className="w-16 text-right text-xs font-bold">{formatPrice(item.price * item.qty)}</span>
              </div>
            ))}
          </div>

          <div className="ml-auto mt-4 w-full max-w-[260px] space-y-1.5 text-[11px]">
            <div className="flex justify-between text-muted"><span>Your item subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
            {order.discount > 0 && <div className="flex justify-between text-muted"><span>Allocated discount</span><span className="text-coral">− {formatPrice(order.discount)}</span></div>}
            <div className="flex justify-between border-t border-line/70 pt-2 text-sm font-bold"><span>Your share</span><span>{formatPrice(order.total)}</span></div>
            <p className="pt-1 text-[9px] leading-4 text-muted">This is the product value allocated to your shop, after its share of discounts. Delivery and handling fees are not shop revenue.</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-line/70 bg-cream/20 px-5 py-4">
          {action && (
            <button type="button" disabled={busy} onClick={() => void move(action.next)} className="btn-primary btn-sm">
              {busy ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <action.icon className="h-3.5 w-3.5" />} {action.label}
            </button>
          )}
          {canCancel && (
            <button type="button" disabled={busy} onClick={() => void move('cancelled')} className="btn-danger btn-sm"><X className="h-3.5 w-3.5" /> Cancel my items</button>
          )}
          <button type="button" onClick={() => void load()} disabled={loading} className="btn-outline btn-sm ml-auto">{loading ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : null} Refresh</button>
        </div>
      </section>

      <p className="text-center text-[10px] leading-5 text-muted">Status changes affect only the items supplied by this shop. The customer sees the combined order continue across all shops.</p>
    </div>
  );
}
