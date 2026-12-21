import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Archive,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  ImageOff,
  LoaderCircle,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
} from 'lucide-react';
import { api, ApiError, resolveMediaUrl } from '../../lib/api';
import { cx, formatPrice } from '../../lib/format';
import { useSeller } from '../../store/SellerContext';
import { useShop } from '../../store/ShopContext';
import type { SellerProduct } from '../../types';

const filters = [
  { label: 'Active', value: 'active' },
  { label: 'Low stock', value: 'low_stock' },
  { label: 'Out of stock', value: 'out_of_stock' },
  { label: 'Hidden', value: 'inactive' },
  { label: 'Archived', value: 'archived' },
  { label: 'All', value: 'all' },
];

export function SellerProductsPage() {
  const { shopId } = useSeller();
  const { notify } = useShop();
  const [params, setParams] = useSearchParams();
  const status = params.get('status') || 'active';
  const [searchInput, setSearchInput] = useState(params.get('search') || '');
  const [products, setProducts] = useState<SellerProduct[]>([]);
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
      const result = await api.seller.products.list({
        storeId: shopId,
        status,
        search: params.get('search') || undefined,
        page,
        limit: 16,
      });
      setProducts(result.items);
      setTotal(result.total);
      setPages(result.pages);
      setError(null);
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Could not load products');
    } finally {
      setLoading(false);
    }
  }, [page, params, shopId, status]);

  useEffect(() => {
    void load();
  }, [load]);

  const changeFilter = (value: string) => {
    const next = new URLSearchParams(params);
    if (value && value !== 'active') next.set('status', value);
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

  const toggleActive = async (product: SellerProduct) => {
    setWorking(product.id);
    try {
      const result = await api.seller.products.update(product.id, { active: product.active === false }, shopId || undefined);
      setProducts((current) => current.map((item) => (item.id === product.id ? result.product : item)));
      notify(result.product.active === false ? `${product.name} is hidden from customers` : `${product.name} is live`, 'success');
    } catch (cause) {
      notify(cause instanceof ApiError ? cause.message : 'Could not update that product', 'error');
    } finally {
      setWorking(null);
    }
  };

  const archive = async (product: SellerProduct) => {
    if (!window.confirm(`Archive ${product.name}? It will disappear from your product list and the storefront. Existing orders are unchanged.`)) return;
    setWorking(product.id);
    try {
      await api.seller.products.archive(product.id, shopId || undefined);
      notify(`${product.name} archived`, 'success');
      await load();
    } catch (cause) {
      notify(cause instanceof ApiError ? cause.message : 'Could not archive that product', 'error');
    } finally {
      setWorking(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Catalogue</p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight">Products</h1>
          <p className="mt-1 text-xs text-muted">Photos, prices, stock and private cost — all managed per shop.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => void load()} className="btn-outline btn-sm"><RefreshCw className={cx('h-4 w-4', loading && 'animate-spin')} /> Refresh</button>
          <Link to="/seller/products/new" className="btn-primary btn-sm"><Plus className="h-4 w-4" /> Add product</Link>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-line/80 bg-white p-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar flex gap-1 overflow-x-auto">
          {filters.map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => changeFilter(filter.value)}
              className={cx('shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold transition', status === filter.value ? 'bg-forest text-paper' : 'text-muted hover:bg-cream')}
            >
              {filter.label}
            </button>
          ))}
        </div>
        <form onSubmit={runSearch} className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
            <input value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="Search products" className="field h-9 w-[190px] pl-9 text-xs" />
          </div>
          <button type="submit" className="btn-outline btn-sm">Search</button>
        </form>
      </div>

      {error && <p className="rounded-xl border border-coral/20 bg-coral/5 px-4 py-3 text-xs text-coral">{error}</p>}

      {loading && products.length === 0 ? (
        <div className="flex min-h-[260px] items-center justify-center gap-2 text-sm text-muted"><LoaderCircle className="h-4 w-4 animate-spin" /> Loading products…</div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-16 text-center">
          <Package className="mx-auto h-7 w-7 text-forest/50" />
          <p className="mt-3 text-sm font-semibold">{params.get('search') ? 'No products match that search' : 'Your shelf is empty'}</p>
          <p className="mt-1 text-xs text-muted">Add your first product with a photo, price and stock count.</p>
          <Link to="/seller/products/new" className="btn-primary btn-sm mt-4"><Plus className="h-4 w-4" /> Add your first product</Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line/80 bg-white">
          <div className="hidden grid-cols-[minmax(0,2.2fr)_0.8fr_0.7fr_0.8fr_120px] gap-3 border-b border-line/70 bg-cream/30 px-4 py-2.5 text-[9px] font-bold uppercase tracking-[0.12em] text-muted lg:grid">
            <span>Product</span><span>Price</span><span>Stock</span><span>Status</span><span className="text-right">Actions</span>
          </div>
          <div className="divide-y divide-line/60">
            {products.map((product) => {
              const image = resolveMediaUrl(product.imageUrl || product.images?.[0]);
              const archived = product.archived === true;
              const active = product.active !== false && !archived;
              return (
                <div key={product.id} className="grid gap-3 px-4 py-3 lg:grid-cols-[minmax(0,2.2fr)_0.8fr_0.7fr_0.8fr_120px] lg:items-center">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-cream">
                      {image ? <img src={image} alt="" className="h-full w-full object-cover" /> : <ImageOff className="h-4 w-4 text-muted" />}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-semibold">{product.name}</span>
                      <span className="text-[10px] text-muted">{product.brand || 'Own brand'} · {product.unit} · {product.categorySlug}</span>
                    </span>
                  </div>
                  <div className="flex justify-between text-[11px] lg:block">
                    <span className="text-muted lg:hidden">Price</span>
                    <span className="font-semibold">{formatPrice(product.price)} {product.mrp > product.price && <span className="ml-1 text-[9px] font-normal text-muted line-through">{formatPrice(product.mrp)}</span>}</span>
                  </div>
                  <div className="flex justify-between text-[11px] lg:block">
                    <span className="text-muted lg:hidden">Stock</span>
                    <span className={cx('font-semibold', product.stock <= 0 ? 'text-coral' : product.stock <= 5 ? 'text-[#9a610b]' : 'text-ink')}>{product.stock <= 0 ? 'Out of stock' : `${product.stock} in stock`}</span>
                  </div>
                  <div className="flex justify-between lg:block">
                    <span className="text-[11px] text-muted lg:hidden">Status</span>
                    <span className={cx('inline-flex rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide', archived ? 'bg-ink/10 text-muted' : active ? 'bg-forest/10 text-forest' : 'bg-marigold/20 text-[#8a5600]')}>
                      {archived ? 'Archived' : active ? 'Live' : 'Hidden'}
                    </span>
                  </div>
                  <div className="flex justify-end gap-1">
                    {!archived && (
                      <>
                        <button type="button" disabled={working === product.id} onClick={() => void toggleActive(product)} className="icon-btn h-8 w-8 border border-line" title={active ? 'Hide from customers' : 'Show to customers'} aria-label={active ? 'Hide product' : 'Show product'}>
                          {working === product.id ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : active ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        </button>
                        <Link to={`/seller/products/${product.id}/edit`} className="icon-btn h-8 w-8 border border-line" aria-label={`Edit ${product.name}`}><Pencil className="h-3.5 w-3.5" /></Link>
                        <button type="button" disabled={working === product.id} onClick={() => void archive(product)} className="icon-btn h-8 w-8 border border-line text-coral/80" aria-label={`Archive ${product.name}`}><Archive className="h-3.5 w-3.5" /></button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {pages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-[11px] text-muted">{total} products · page {page} of {pages}</p>
          <div className="flex gap-1">
            <button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="icon-btn border border-line bg-white disabled:opacity-40" aria-label="Previous page"><ChevronLeft className="h-4 w-4" /></button>
            <button type="button" disabled={page >= pages} onClick={() => setPage((value) => value + 1)} className="icon-btn border border-line bg-white disabled:opacity-40" aria-label="Next page"><ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>
      )}

      <p className="flex items-center gap-1.5 text-[10px] text-muted"><ArrowUpDown className="h-3 w-3" /> Cost is private and never shown to customers.</p>
    </div>
  );
}
