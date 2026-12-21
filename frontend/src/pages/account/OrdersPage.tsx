import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Package } from 'lucide-react';
import { storeById } from '../../data';
import type { OrderStatus } from '../../types';
import { cx, formatDate, formatPrice, orderStatusLabel, orderStatusTone } from '../../lib/format';
import { EmptyState } from '../../components/EmptyState';
import { ProductArt } from '../../components/ProductArt';
import { useShop } from '../../store/ShopContext';

type Filter = 'all' | 'active' | 'delivered' | 'cancelled';

const filters: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'In progress' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

export function OrdersPage() {
  const { user, orders, ordersLoading } = useShop();
  const [filter, setFilter] = useState<Filter>('all');
  if (!user) return null;

  if (ordersLoading) {
    return (
      <div className="rounded-3xl border border-line bg-white px-6 py-12 text-center">
        <p className="eyebrow">Order history</p>
        <p className="mt-2 text-sm text-muted">Loading your orders…</p>
      </div>
    );
  }

  const mine = orders.filter((order) => order.userId === user.id);
  const filtered = mine.filter((order) => {
    if (filter === 'all') return true;
    if (filter === 'delivered') return order.status === 'delivered';
    if (filter === 'cancelled') return order.status === 'cancelled';
    return ['placed', 'packed', 'out_for_delivery', 'return_requested'].includes(order.status);
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Order history</p>
          <h2 className="mt-1 font-display text-2xl font-semibold">What has come home.</h2>
        </div>
        <span className="text-[11px] text-muted">{mine.length} {mine.length === 1 ? 'order' : 'orders'}</span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {filters.map((entry) => (
          <button
            key={entry.value}
            type="button"
            onClick={() => setFilter(entry.value)}
            className={cx('chip', filter === entry.value && 'chip-active')}
          >
            {entry.label}
          </button>
        ))}
      </div>

      {mine.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No orders in this basket’s story yet"
          body="Place an order and it will appear here with its status, receipt and return options."
          action={<Link to="/categories" className="btn-primary">Start shopping</Link>}
        />
      ) : filtered.length === 0 ? (
        <div className="surface px-6 py-10 text-center">
          <p className="font-display text-xl font-semibold">Nothing in this filter</p>
          <p className="mt-1 text-sm text-muted">Try “All” to see every order.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => {
            const store = storeById(order.storeId);
            return (
              <Link
                key={order.id}
                to={`/order/${order.id}`}
                className="group block rounded-3xl border border-line bg-white p-4 transition hover:border-forest/25 hover:shadow-lift sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">{order.id} · {formatDate(order.placedAt)}</p>
                    <p className="mt-1 text-sm font-semibold">{order.mode === 'pickup' ? `Pickup · ${store?.area ?? 'store'}` : `Delivery · ${order.address?.city ?? 'address'}`}</p>
                  </div>
                  <span className={cx('rounded-full px-2.5 py-1 text-[10px] font-semibold', orderStatusTone[order.status as OrderStatus])}>
                    {orderStatusLabel[order.status as OrderStatus]}
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-4">
                  <div className="flex -space-x-2">
                    {order.items.slice(0, 4).map((item) => (
                      <ProductArt key={item.productId} icon={item.icon} tone={item.tone} size="sm" className="h-10 w-10 rounded-xl ring-2 ring-white" />
                    ))}
                    {order.items.length > 4 && (
                      <span className="grid h-10 w-10 place-items-center rounded-xl bg-cream text-[10px] font-bold text-forest ring-2 ring-white">+{order.items.length - 4}</span>
                    )}
                  </div>
                  <p className="min-w-0 flex-1 truncate text-xs text-muted">
                    {order.items.map((item) => item.name).join(', ')}
                  </p>
                  <div className="text-right">
                    <p className="text-sm font-semibold">{formatPrice(order.total)}</p>
                    <p className="text-[10px] text-muted">{order.items.reduce((sum, item) => sum + item.qty, 0)} items</p>
                  </div>
                  <ArrowRight className="hidden h-4 w-4 text-muted transition-transform group-hover:translate-x-1 group-hover:text-forest sm:block" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
