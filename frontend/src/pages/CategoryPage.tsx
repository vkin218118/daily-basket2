import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { LayoutGrid, SlidersHorizontal, X } from 'lucide-react';
import { categories, categoryBySlug, departmentBySlug, productsByCategory } from '../data';
import { cx } from '../lib/format';
import { ProductArt } from '../components/ProductArt';
import { ProductCard } from '../components/ProductCard';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { EmptyState } from '../components/EmptyState';

type Sort = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'discount';
type PriceBand = 'all' | 'under-100' | '100-299' | '300-599' | '600';

const priceBands: { value: PriceBand; label: string }[] = [
  { value: 'all', label: 'Any price' },
  { value: 'under-100', label: 'Under ₹100' },
  { value: '100-299', label: '₹100 – ₹299' },
  { value: '300-599', label: '₹300 – ₹599' },
  { value: '600', label: '₹600 and above' },
];

export function CategoryPage() {
  const { slug = '' } = useParams();
  const category = categoryBySlug(slug);
  const [sort, setSort] = useState<Sort>('featured');
  const [price, setPrice] = useState<PriceBand>('all');
  const [tag, setTag] = useState('all');
  const [inStock, setInStock] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const products = useMemo(() => (category ? productsByCategory(category.slug) : []), [category]);
  const tags = useMemo(() => Array.from(new Set(products.flatMap((product) => product.tags))).sort(), [products]);

  const filtered = useMemo(() => {
    const result = products.filter((product) => {
      if (inStock && product.stock === 0) return false;
      if (tag !== 'all' && !product.tags.includes(tag)) return false;
      if (price === 'under-100' && product.price >= 100) return false;
      if (price === '100-299' && (product.price < 100 || product.price > 299)) return false;
      if (price === '300-599' && (product.price < 300 || product.price > 599)) return false;
      if (price === '600' && product.price < 600) return false;
      return true;
    });
    return [...result].sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price;
      if (sort === 'price-desc') return b.price - a.price;
      if (sort === 'rating') return b.rating - a.rating;
      if (sort === 'discount') return (b.mrp - b.price) / b.mrp - (a.mrp - a.price) / a.mrp;
      return Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || b.rating - a.rating;
    });
  }, [inStock, price, products, sort, tag]);

  if (!category) {
    return (
      <div className="container-page py-12">
        <EmptyState
          icon={LayoutGrid}
          title="That aisle is not here"
          body="The category may have moved or the link is incomplete. Browse all departments to find your way."
          headingLevel="h1"
          action={<Link to="/categories" className="btn-primary">Browse categories</Link>}
        />
      </div>
    );
  }

  const department = departmentBySlug(category.departmentSlug);
  const siblings = categories.filter((entry) => entry.departmentSlug === category.departmentSlug);
  const activeFilters = Number(price !== 'all') + Number(tag !== 'all') + Number(inStock);

  const reset = () => {
    setPrice('all');
    setTag('all');
    setInStock(false);
    setSort('featured');
  };

  const filterPanel = (
    <div className="space-y-6">
      <div>
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">Price</p>
        <div className="space-y-1.5">
          {priceBands.map((band) => (
            <label key={band.value} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-1 py-1 text-sm text-ink/75">
              <input
                type="radio"
                name="price"
                checked={price === band.value}
                onChange={() => setPrice(band.value)}
                className="h-3.5 w-3.5 accent-[#1e5b46]"
              />
              {band.label}
            </label>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">Good for</p>
        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={() => setTag('all')} className={cx('chip !px-2.5 !py-1 text-[11px]', tag === 'all' && 'chip-active')}>
            Everything
          </button>
          {tags.map((entry) => (
            <button key={entry} type="button" onClick={() => setTag(entry)} className={cx('chip !px-2.5 !py-1 text-[11px] capitalize', tag === entry && 'chip-active')}>
              {entry.replace('-', ' ')}
            </button>
          ))}
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-2.5 rounded-xl bg-cream/60 px-3 py-2.5 text-sm">
        <input type="checkbox" checked={inStock} onChange={(event) => setInStock(event.target.checked)} className="h-4 w-4 accent-[#1e5b46]" />
        In stock only
      </label>

      {activeFilters > 0 && (
        <button type="button" onClick={reset} className="text-xs font-semibold text-coral">
          Clear filters
        </button>
      )}
    </div>
  );

  return (
    <div className="container-page py-7 sm:py-10">
      <Breadcrumbs items={[{ label: 'Categories', href: '/categories' }, { label: category.name }]} />

      <div className="relative overflow-hidden rounded-[2rem] bg-[#f3ede2] px-6 py-9 sm:px-10 sm:py-11">
        <div className="paper-grain absolute inset-0 opacity-60" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl">
            <p className="eyebrow">
              {department?.name} · {products.length} products
            </p>
            <h1 className="mt-2 font-display text-4xl font-semibold leading-none tracking-tight sm:text-5xl">{category.name}</h1>
            <p className="mt-3 max-w-lg text-sm leading-6 text-ink/60">{category.blurb} Packed simply, priced clearly, ready for delivery or pickup.</p>
          </div>
          <ProductArt icon={category.icon} tone={category.tone} size="xl" className="h-32 w-32 shrink-0 rounded-[2rem] shadow-soft sm:h-40 sm:w-40" />
        </div>
      </div>

      <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
        {siblings.map((sibling) => (
          <Link key={sibling.slug} to={`/category/${sibling.slug}`} className={cx('chip shrink-0', sibling.slug === category.slug && 'chip-active')}>
            {sibling.name}
          </Link>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <p className="text-xs text-muted">
          <span className="font-semibold text-ink">{filtered.length}</span> of {products.length} products
        </p>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setFiltersOpen((open) => !open)} className="btn-outline btn-sm lg:hidden">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters{activeFilters ? ` (${activeFilters})` : ''}
          </button>
          <label className="flex items-center gap-2 text-xs text-muted">
            <span className="hidden sm:inline">Sort</span>
            <select value={sort} onChange={(event) => setSort(event.target.value as Sort)} className="field h-9 !w-auto !rounded-full !px-3 !text-xs">
              <option value="featured">Recommended</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="rating">Top rated</option>
              <option value="discount">Biggest saving</option>
            </select>
          </label>
        </div>
      </div>

      {filtersOpen && (
        <div className="mt-4 rounded-3xl border border-line bg-white p-5 lg:hidden">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm font-semibold">Filter the aisle</p>
            <button type="button" onClick={() => setFiltersOpen(false)} className="icon-btn h-8 w-8" aria-label="Close filters">
              <X className="h-4 w-4" />
            </button>
          </div>
          {filterPanel}
        </div>
      )}

      <div className="mt-6 grid gap-7 lg:grid-cols-[210px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-32 rounded-2xl border border-line/80 bg-white p-5">
            <div className="mb-5 flex items-center justify-between">
              <p className="font-semibold">Filters</p>
              {activeFilters > 0 && (
                <span className="rounded-full bg-lime px-2 py-0.5 text-[10px] font-bold text-deep">{activeFilters}</span>
              )}
            </div>
            {filterPanel}
          </div>
        </aside>

        <div>
          {filtered.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={SlidersHorizontal}
              title="Nothing matches those filters"
              body="Try a wider price band, another tag, or clear the filters to see the whole aisle."
              action={<button type="button" onClick={reset} className="btn-primary">Clear filters</button>}
            />
          )}

          <div className="mt-8 flex items-start gap-3 rounded-2xl border border-line/70 bg-cream/45 p-4 text-xs leading-5 text-muted">
            <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white text-forest">i</span>
            <p>Availability and prices come from the Daily Basket store. Choosing delivery or pickup at checkout sets the fee and slots.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
