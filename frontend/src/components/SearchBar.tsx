import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { products } from '../data';
import { cx, formatPrice } from '../lib/format';
import { useShop } from '../store/ShopContext';

export function SearchBar({ className }: { className?: string }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { addRecentSearch } = useShop();
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);

  const activeQuery = location.pathname === '/search' ? new URLSearchParams(location.search).get('q') ?? '' : '';

  useEffect(() => {
    if (location.pathname === '/search') setQuery(activeQuery);
  }, [activeQuery, location.pathname]);

  const matches = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (term.length < 2) return [];
    return products
      .filter((product) =>
        [product.name, product.brand, ...product.tags].some((value) => value.toLowerCase().includes(term)),
      )
      .slice(0, 5);
  }, [query]);

  const submit = () => {
    addRecentSearch(query);
    setFocused(false);
    navigate(query.trim() ? `/search?q=${encodeURIComponent(query.trim())}` : '/search');
  };

  return (
    <div className={cx('relative', className)}>
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        className="relative flex h-11 items-center rounded-full border border-line bg-white pl-4 pr-1.5 transition focus-within:border-forest/35 focus-within:ring-2 focus-within:ring-forest/10"
      >
        <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => window.setTimeout(() => setFocused(false), 140)}
          placeholder="Search milk, mangoes, masala…"
          aria-label="Search products"
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm text-ink placeholder:text-muted/70 focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-muted transition hover:bg-ink/5"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
        <button type="submit" className="ml-1 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-forest text-paper transition hover:bg-deep" aria-label="Search">
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </form>

      {focused && matches.length > 0 && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-40 overflow-hidden rounded-2xl border border-line bg-white p-2 shadow-soft">
          <p className="px-3 pb-2 pt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">Suggestions</p>
          {matches.map((product) => (
            <Link
              key={product.id}
              to={`/product/${product.slug}`}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => setFocused(false)}
              className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm transition hover:bg-cream/60"
            >
              <span className="min-w-0">
                <span className="block truncate font-medium text-ink">{product.name}</span>
                <span className="block truncate text-xs text-muted">
                  {product.brand} · {product.unit}
                </span>
              </span>
              <span className="shrink-0 text-xs font-semibold text-forest">{formatPrice(product.price)}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
