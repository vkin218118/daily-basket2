import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  Box,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  Package,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { api, ApiError } from '../../lib/api';
import { cx, formatPrice, orderStatusTone } from '../../lib/format';
import { useSeller } from '../../store/SellerContext';
import type { SellerDashboard } from '../../types';

const labelFor = (status: string) => (status === 'placed' ? 'New' : status.replace(/_/g, ' '));

function Metric({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'forest',
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: typeof ShoppingBag;
  tone?: 'forest' | 'coral' | 'marigold';
}) {
  return (
    <div className="rounded-2xl border border-line/80 bg-white p-4 shadow-[0_1px_0_rgba(21,35,30,0.02)]">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-muted">{label}</p>
        <span className={cx(
          'grid h-8 w-8 place-items-center rounded-xl',
          tone === 'coral' ? 'bg-coral/10 text-coral' : tone === 'marigold' ? 'bg-marigold/15 text-[#9a610b]' : 'bg-forest/10 text-forest',
        )}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-2 text-2xl font-bold tracking-tight text-ink">{value}</p>
      {hint && <p className="mt-1 text-[10px] leading-4 text-muted">{hint}</p>}
    </div>
  );
}

export function SellerDashboardPage() {
  const { shopId } = useSeller();
  const [data, setData] = useState<SellerDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [granularity, setGranularity] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  const load = useCallback(async () => {
    if (!shopId) return;
    setLoading(true);
    try {
      const result = await api.seller.dashboard({ storeId: shopId, granularity });
      setData(result);
      setError(null);
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Could not load your dashboard');
    } finally {
      setLoading(false);
    }
  }, [granularity, shopId]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading && !data) {
    return <div className="flex min-h-[320px] items-center justify-center gap-2 text-sm text-muted"><LoaderCircle className="h-4 w-4 animate-spin" /> Loading your shop…</div>;
  }

  if (error && !data) {
    return (
      <div className="rounded-2xl border border-coral/20 bg-coral/5 p-6 text-center">
        <AlertTriangle className="mx-auto h-6 w-6 text-coral" />
        <p className="mt-3 text-sm font-semibold text-coral">{error}</p>
        <button type="button" onClick={() => void load()} className="btn-outline btn-sm mt-4">Try again</button>
      </div>
    );
  }

  if (!data) return null;

  const metrics = data.metrics;
  const maxSales = Math.max(1, ...data.salesChart.map((point) => point.sales));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Overview</p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight">Your shop at a glance</h1>
          <p className="mt-1 text-xs text-muted">Live figures from {data.shops.map((shop) => shop.name).join(', ')}.</p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-[10px] font-semibold uppercase tracking-wide text-muted" htmlFor="chart-period">Sales chart</label>
          <select
            id="chart-period"
            value={granularity}
            onChange={(event) => setGranularity(event.target.value as typeof granularity)}
            className="h-9 rounded-full border border-line bg-white px-3 text-xs font-semibold"
          >
            <option value="daily">Daily · 14 days</option>
            <option value="weekly">Weekly · 8 weeks</option>
            <option value="monthly">Monthly · 6 months</option>
          </select>
          <button type="button" onClick={() => void load()} className="icon-btn border border-line bg-white" aria-label="Refresh dashboard"><RefreshCw className={cx('h-4 w-4', loading && 'animate-spin')} /></button>
        </div>
      </div>

      {metrics.pendingOrders > 0 && (
        <Link to="/seller/orders?status=placed" className="flex items-center justify-between gap-3 rounded-2xl border border-marigold/30 bg-[#fff8e9] px-4 py-3 text-xs text-[#7a4b00] transition hover:border-marigold/60">
          <span className="flex items-center gap-2 font-semibold"><Clock3 className="h-4 w-4" /> {metrics.pendingOrders} order{metrics.pendingOrders === 1 ? '' : 's'} still need attention.</span>
          <span className="inline-flex items-center gap-1 font-semibold">Open orders <ArrowUpRight className="h-3.5 w-3.5" /></span>
        </Link>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Today's orders" value={metrics.todayOrders} hint="Orders placed since midnight" icon={ShoppingBag} />
        <Metric label="Today's sales" value={formatPrice(metrics.todaySales)} hint="Delivered items only" icon={TrendingUp} />
        <Metric label="Total orders" value={metrics.totalOrders} hint={`${metrics.completedOrders} completed`} icon={CheckCircle2} />
        <Metric label="Pending" value={metrics.pendingOrders} hint="New, packed or out for delivery" icon={Clock3} tone="marigold" />
        <Metric label="Products listed" value={metrics.products.listed} hint={`${metrics.products.active} active`} icon={Package} />
        <Metric label="Low stock" value={metrics.products.lowStock} hint="5 units or fewer" icon={Box} tone="marigold" />
        <Metric label="Out of stock" value={metrics.products.outOfStock} hint="Needs a restock" icon={AlertTriangle} tone="coral" />
        <Metric
          label="30-day net sales"
          value={formatPrice(metrics.grossSales30d)}
          hint={metrics.costDataComplete30d ? `Profit ${formatPrice(metrics.estimatedGrossProfit30d ?? 0)}` : 'Cost data missing'}
          icon={Wallet}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <section className="rounded-2xl border border-line/80 bg-white p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold">Sales chart</h2>
              <p className="mt-1 text-[11px] text-muted">Delivered sales, grouped by {granularity.replace('ly', '')}.</p>
            </div>
            <p className="text-right text-[10px] text-muted">Excludes cancelled<br />and returned items</p>
          </div>
          <div className="mt-6 flex h-[210px] items-end gap-1.5 sm:gap-2">
            {data.salesChart.map((point) => (
              <div key={point.key} className="flex min-w-0 flex-1 flex-col items-center gap-2">
                <div className="flex h-[170px] w-full items-end">
                  <div
                    className="w-full rounded-t-lg bg-forest/80 transition hover:bg-forest"
                    style={{ height: `${Math.max(point.sales > 0 ? 8 : 1, (point.sales / maxSales) * 100)}%` }}
                    title={`${point.label}: ${formatPrice(point.sales)} · ${point.orders} order${point.orders === 1 ? '' : 's'}`}
                  />
                </div>
                <span className="max-w-full truncate text-[9px] text-muted">{point.label}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-line/70 pt-3 text-[11px]">
            <span className="text-muted">Showing {data.salesChart.length} buckets</span>
            <span className="font-semibold text-forest">{formatPrice(data.salesChart.reduce((sum, point) => sum + point.sales, 0))} charted</span>
          </div>
        </section>

        <section className="rounded-2xl border border-line/80 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Profit health</h2>
            <Wallet className="h-4 w-4 text-forest" />
          </div>
          <div className="mt-4 rounded-2xl bg-cream/60 p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-muted">30-day net sales</p>
            <p className="mt-1 text-2xl font-bold text-ink">{formatPrice(metrics.grossSales30d)}</p>
            {metrics.costDataComplete30d ? (
              <p className="mt-2 text-xs text-forest">Estimated gross profit {formatPrice(metrics.estimatedGrossProfit30d ?? 0)}</p>
            ) : (
              <p className="mt-2 flex items-start gap-1.5 text-xs text-[#9a610b]"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Cost data missing for {metrics.missingCostItems30d} delivered line{metrics.missingCostItems30d === 1 ? '' : 's'}. Profit is not estimated.</p>
            )}
          </div>
          <p className="mt-3 text-[11px] leading-5 text-muted">{data.calculationNote}</p>
          <Link to="/seller/finance" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-forest">Open finance <ArrowUpRight className="h-3.5 w-3.5" /></Link>
        </section>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.35fr_1fr]">
        <section className="rounded-2xl border border-line/80 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Recent orders</h2>
            <Link to="/seller/orders" className="text-[11px] font-semibold text-forest">View all</Link>
          </div>
          <div className="mt-3 divide-y divide-line/60">
            {data.recentOrders.length === 0 ? (
              <p className="py-8 text-center text-xs text-muted">No orders yet. Share your shop to get the first one.</p>
            ) : data.recentOrders.map((order) => (
              <Link key={order.id} to={`/seller/orders/${order.orderNumber}`} className="flex items-center gap-3 py-3 transition hover:bg-cream/20">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-cream text-forest"><ShoppingBag className="h-4 w-4" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-semibold">{order.orderNumber} · {order.customerName}</span>
                  <span className="mt-0.5 block text-[10px] text-muted">{order.itemCount} item{order.itemCount === 1 ? '' : 's'} · {new Date(order.placedAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</span>
                </span>
                <span className="text-right">
                  <span className="block text-xs font-bold">{formatPrice(order.subtotal)}</span>
                  <span className={cx('mt-0.5 inline-block rounded-full px-2 py-0.5 text-[9px] font-semibold capitalize', orderStatusTone[order.status])}>{labelFor(order.status)}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        <div className="space-y-4">
          <section className="rounded-2xl border border-line/80 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Low stock</h2>
              <Link to="/seller/products?status=low_stock" className="text-[11px] font-semibold text-forest">Manage</Link>
            </div>
            <div className="mt-3 space-y-2">
              {data.lowStock.length === 0 ? (
                <p className="py-4 text-center text-xs text-muted">Everything is comfortably stocked.</p>
              ) : data.lowStock.map((product) => (
                <div key={product.id} className="flex items-center justify-between gap-2 rounded-xl bg-cream/40 px-3 py-2">
                  <span className="min-w-0">
                    <span className="block truncate text-[11px] font-semibold">{product.name}</span>
                    <span className="text-[10px] text-muted">{product.unit}</span>
                  </span>
                  <span className={cx('shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold', product.stock === 0 ? 'bg-coral/10 text-coral' : 'bg-marigold/20 text-[#8a5600]')}>
                    {product.stock === 0 ? 'Out' : `${product.stock} left`}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-line/80 bg-white p-5">
            <h2 className="text-sm font-semibold">Top products</h2>
            <div className="mt-3 space-y-2">
              {data.topProducts.length === 0 ? (
                <p className="py-4 text-center text-xs text-muted">Product performance appears after delivered sales.</p>
              ) : data.topProducts.map((product, index) => (
                <div key={product.productId} className="flex items-center gap-2.5">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-cream text-[10px] font-bold text-forest">{index + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[11px] font-semibold">{product.name}</span>
                    <span className="text-[10px] text-muted">{product.qty} sold</span>
                  </span>
                  <span className="text-[11px] font-bold text-forest">{formatPrice(product.revenue)}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
