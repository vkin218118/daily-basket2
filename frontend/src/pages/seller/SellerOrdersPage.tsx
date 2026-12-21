import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  ShoppingBag,
  Truck,
  X,
} from 'lucide-react';
import { api, ApiError } from '../../lib/api';
import { cx, formatPrice, orderStatusTone } from '../../lib/format';
import { useSeller } from '../../store/SellerContext';
import { useShop } from '../../store/ShopContext';
import type { OrderStatus, SellerOrder } from '../../types';

const tabs: Array<{ label: string; value: string }> = [
  { label: 'New', value: 'placed' },
  { label: 'In progress', value: 'packed' },
  { label: 'Out for delivery', value: 'out_for_delivery' },
  { label: 'Completed', value: 'delivered' },
  { label: 'Cancelled', value: 'cancelled' },
  { label: 'All', value: '' },
];

const statusLabel = (status: OrderStatus) => (status === 'placed' ? 'New order' : status.replace(/_/g, ' '));

const nextAction: Partial<Record<OrderStatus, { status: OrderStatus; label: string; icon: typeof Check }>> = {
  placed: { status: 'packed', label: 'Accept & pack', icon: Check },
  packed: { status: 'out_for_delivery', label: 'Out for delivery', icon: Truck },
  out_for_delivery: { status: 'delivered', label: 'Mark delivered', icon: Check },
};

export function SellerOrdersPage() {
  const { shopId, refreshNotifications } = useSeller();
  const { notify } = useShop();
  const [params, setParams] = useSearchParams();
  const status = params.get('status') || '';
  const [searchInput, setSearchInput] = useState(params.get('search') || '');
  const [orders, setOrders] = useState<SellerOrder[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [working, setWorking] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!shopId) return;
    setLoading(true);
    try {
      const result = await api.seller.orders.list({
        storeId: shopId,
        status: status || undefined,
        search: params.get('search') || undefined,
        page,
        limit: 12,
      });
      setOrders(result.orders);
      setTotal(result.total);
      setPages(result.pages);
      setError(null);
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Could not load orders');
    } finally {
      setLoading(false);
    }
  }, [page, params, shopId, status]);

  useEffect(() => {
    void load();
  }, [load]);

  const setFilter = (value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set('status', value);
    else next.delete('status');
    next.delete('search');
    setSearchInput('');
    setPage(1);
    setParams(next);
  };

  const runSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const next = new URLSearchParams(params);
    if (searchInput.trim()) next.set('search', searchInput.trim());
    else next.delete('search');
    setPage(1);
    setParams(next);
  };

  const updateStatus = async (order: SellerOrder, next: OrderStatus) => {
    if (next === 'cancelled' && !window.confirm(`Cancel the items from ${order.orderNumber}? Stock will be returned to your shop.`)) return;
    setWorking(order.orderNumber);
    try {
      const result = await api.seller.orders.updateStatus(order.orderNumber, next, shopId || undefined);
      setOrders((current) => current.map((entry) => (entry.id === order.id ? result.order : entry)));
      notify(`Order ${order.orderNumber} moved to ${statusLabel(next)}`, 'success');
      void refreshNotifications();
    } catch (cause) {
      notify(cause instanceof ApiError ? cause.message : 'Could not update that order', 'error');
    } finally {
      setWorking(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Orders</p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight">Shop orders</h1>
          <p className="mt-1 text-xs text-muted">You only see items belonging to this shop. Updates affect those items only.</p>
        </div>
        <button type="button" onClick={() => void load()} className="btn-outline btn-sm self-start sm:self-auto"><RefreshCw className={cx('h-4 w-4', loading && 'animate-spin')} /> Refresh</button>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-line/80 bg-white p-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar flex gap-1 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setFilter(tab.value)}
              className={cx(
                'shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold transition',
                status === tab.value ? 'bg-forest text-paper' : 'text-muted hover:bg-cream',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <form onSubmit={runSearch} className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
            <input value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="Order number" className="field h-9 w-[180px] pl-9 text-xs" />
          </div>
          <button type="submit" className="btn-outline btn-sm">Search</button>
        </form>
      </div>

      {error && <p className="rounded-xl border border-coral/20 bg-coral/5 px-4 py-3 text-xs text-coral">{error}</p>}

      {loading && orders.length === 0 ? (
        <div className="flex min-h-[240px] items-center justify-center gap-2 text-sm text-muted"><LoaderCircle className="h-4 w-4 animate-spin" /> Loading orders…</div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-16 text-center">
          <ShoppingBag className="mx-auto h-7 w-7 text-forest/50" />
          <p className="mt-3 text-sm font-semibold">No orders in this view</p>
          <p className="mt-1 text-xs text-muted">New customer orders will appear here and trigger an alert.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const action = nextAction[order.shopStatus];
            const isNew = order.shopStatus === 'placed';
            return (
              <article key={order.id} className={cx('overflow-hidden rounded-2xl border bg-white', isNew ? 'border-marigold/50 shadow-[0_0_0_3px_rgba(242,169,59,0.08)]' : 'border-line/80')}>
                <div className="flex flex-col gap-3 border-b border-line/60 bg-cream/25 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2">
                    {isNew && <span className="h-2 w-2 animate-pulse rounded-full bg-coral" />}
                    <Link to={`/seller/orders/${order.orderNumber}`} className="text-xs font-bold hover:text-forest">{order.orderNumber}</Link>
                    <span className={cx('rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide', orderStatusTone[order.shopStatus])}>{statusLabel(order.shopStatus)}</span>
                    {order.status !== order.shopStatus && <span className="text-[9px] text-muted">order {order.status.replace(/_/g, ' ')}</span>}
                    <span className="text-[10px] text-muted">{new Date(order.placedAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</span>
                  </div>
                  <p className="text-sm font-bold">{formatPrice(order.subtotal)} <span className="text-[10px] font-normal text-muted">your items</span></p>
                </div>

                <div className="grid gap-4 px-4 py-4 lg:grid-cols-[1fr_260px]">
                  <div className="min-w-0">
                    <div className="space-y-2">
                      {order.items.map((item) => (
                        <div key={item.productId} className="flex items-center justify-between gap-3 text-xs">
                          <span className="min-w-0">
                            <span className="block truncate font-medium">{item.name}</span>
                            <span className="text-[10px] text-muted">{item.unit} · {formatPrice(item.price)} each</span>
                          </span>
                          <span className="shrink-0 font-semibold">× {item.qty}</span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-muted">
                      <span className="inline-flex items-center gap-1"><ShoppingBag className="h-3 w-3" /> {order.mode === 'delivery' ? 'Delivery' : 'Pickup'} · {order.slot}</span>
                      <span>Payment: {order.paymentMethod.toUpperCase()}</span>
                      {order.discount > 0 && <span>Discount: {formatPrice(order.discount)}</span>}
                    </div>
                  </div>

                  <div className="rounded-xl bg-cream/35 p-3 text-[11px]">
                    <p className="font-semibold">{order.customer?.name || order.address?.recipient || 'Customer'}</p>
                    {order.mode === 'delivery' && order.address ? (
                      <p className="mt-1 flex items-start gap-1 text-muted"><MapPin className="mt-0.5 h-3 w-3 shrink-0" /> {order.address.line1}{order.address.line2 ? `, ${order.address.line2}` : ''}, {order.address.city} {order.address.pincode}</p>
                    ) : (
                      <p className="mt-1 text-muted">Customer pickup</p>
                    )}
                    {order.customer?.phone && <p className="mt-1 flex items-center gap-1 text-muted"><Phone className="h-3 w-3" /> {order.customer.phone}</p>}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-line/60 px-4 py-3">
                  <Link to={`/seller/orders/${order.orderNumber}`} className="btn-outline btn-sm">View details</Link>
                  {action && (
                    <button type="button" disabled={working === order.orderNumber} onClick={() => void updateStatus(order, action.status)} className="btn-primary btn-sm">
                      {working === order.orderNumber ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <action.icon className="h-3.5 w-3.5" />} {action.label}
                    </button>
                  )}
                  {(order.shopStatus === 'placed' || order.shopStatus === 'packed') && (
                    <button type="button" disabled={working === order.orderNumber} onClick={() => void updateStatus(order, 'cancelled')} className="btn-danger btn-sm ml-auto"><X className="h-3.5 w-3.5" /> Cancel items</button>
                  )}
                  {order.shopStatus === 'delivered' && <span className="ml-auto inline-flex items-center gap-1 text-[10px] font-semibold text-forest"><Check className="h-3.5 w-3.5" /> Completed</span>}
                  {order.shopStatus === 'cancelled' && <span className="ml-auto inline-flex items-center gap-1 text-[10px] font-semibold text-coral"><AlertTriangle className="h-3.5 w-3.5" /> Cancelled</span>}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {pages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-[11px] text-muted">{total} orders · page {page} of {pages}</p>
          <div className="flex gap-1">
            <button type="button" disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))} className="icon-btn border border-line bg-white disabled:opacity-40" aria-label="Previous page"><ChevronLeft className="h-4 w-4" /></button>
            <button type="button" disabled={page >= pages} onClick={() => setPage((value) => Math.min(pages, value + 1))} className="icon-btn border border-line bg-white disabled:opacity-40" aria-label="Next page"><ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>
      )}
    </div>
  );
}
