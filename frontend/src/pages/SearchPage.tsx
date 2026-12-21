import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Search, Sparkles, TrendingUp } from 'lucide-react';
import {
  categories,
  categoryBySlug,
  dealProducts,
  departmentBySlug,
  featuredProducts,
  products,
} from '../data';
import { ProductCard } from '../components/ProductCard';
import { SearchBar } from '../components/SearchBar';
import { EmptyState } from '../components/EmptyState';
import { useShop } from '../store/ShopContext';

type Sort = 'relevance' | 'price-asc' | 'price-desc' | 'rating';

const popularTerms = ['milk', 'millet', 'coffee', 'tomatoes', 'baby', 'cleaning', 'chocolate', 'oats'];

export function SearchPage() {
  const [params] = useSearchParams();
  const query = params.get('q')?.trim() ?? '';
  const { recentSearches, addRecentSearch } = useShop();
  const [sort, setSort] = useState<Sort>('relevance');

  useEffect(() => {
    if (query) addRecentSearch(query);
  }, [addRecentSearch, query]);

  const isOffers = query.toLowerCase() === 'offers';
  const isFeatured = query.toLowerCase() === 'featured';

  const results = useMemo(() => {
    if (isOffers) return dealProducts;
    if (isFeatured) return featuredProducts;
    if (!query) return [];
    const term = query.toLowerCase();
    const matches = products.filter((product) => {
      const category = categoryBySlug(product.categorySlug);
      const department = departmentBySlug(product.departmentSlug);
      return `${product.name} ${product.brand} ${product.tags.join(' ')} ${category?.name ?? ''} ${category?.blurb ?? ''} ${department?.name ?? ''}`
        .toLowerCase()
        .includes(term);
    });
    return matches.sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price;
      if (sort === 'price-desc') return b.price - a.price;
      if (sort === 'rating') return b.rating - a.rating;
      return Number(b.name.toLowerCase().startsWith(term)) - Number(a.name.toLowerCase().startsWith(term));
    });
  }, [isFeatured, isOffers, query, sort]);

  const heading = isOffers ? 'This week’s offers' : isFeatured ? 'Fresh picks' : query ? `Results for “${query}”` : 'What are you looking for?';
  const subheading = isOffers
    ? 'Useful things at a friendlier price. Demo offers, real discount logic.'
    : isFeatured
      ? 'A short list from the shelf, chosen for the week ahead.'
      : query
        ? `${results.length} ${results.length === 1 ? 'match' : 'matches'} across the whole shop.`
        : 'Search by product, brand, aisle or a vague dinner idea.';

  if (!query) {
    return (
      <div className="container-page py-7 sm:py-10">
        <div className="mx-auto max-w-3xl text-center">
          <span className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-lime text-deep">
            <Search className="h-6 w-6" />
          </span>
          <p className="eyebrow">The whole shop, one search</p>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">What are you looking for?</h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-muted">
            Try a product, a brand, an aisle, or a half-formed plan. We will meet you somewhere useful.
          </p>
          <SearchBar className="mx-auto mt-6 max-w-xl" />
        </div>

        {recentSearches.length > 0 && (
          <section className="mx-auto mt-10 max-w-2xl">
            <p className="mb-3 text-center text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">Recent searches</p>
            <div className="flex flex-wrap justify-center gap-2">
              {recentSearches.map((term) => (
                <Link key={term} to={`/search?q=${encodeURIComponent(term)}`} className="chip">
                  {term}
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="mx-auto mt-10 max-w-2xl">
          <p className="mb-3 text-center text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">Popular right now</p>
          <div className="flex flex-wrap justify-center gap-2">
            {popularTerms.map((term) => (
              <Link key={term} to={`/search?q=${term}`} className="chip capitalize">
                <TrendingUp className="h-3 w-3" />
                {term}
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-14">
          <div className="mb-5 flex items-end justify-between">
            <div>
              <p className="eyebrow">Browse instead</p>
              <h2 className="mt-1 font-display text-2xl font-semibold">A few useful aisles</h2>
            </div>
            <Link to="/categories" className="text-xs font-semibold text-forest">All categories →</Link>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {categories.slice(0, 8).map((category) => (
              <Link key={category.slug} to={`/category/${category.slug}`} className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3 text-sm font-medium transition hover:border-forest/30 hover:text-forest">
                {category.name}
                <ArrowRight className="h-3.5 w-3.5 text-muted" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="container-page py-7 sm:py-10">
      <div className="rounded-[2rem] border border-line bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow inline-flex items-center gap-1.5">
              {isOffers || isFeatured ? <Sparkles className="h-3 w-3" /> : <Search className="h-3 w-3" />}
              {isOffers ? 'Offers' : isFeatured ? 'Curated' : 'Search'}
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">{heading}</h1>
            <p className="mt-2 text-sm text-muted">{subheading}</p>
          </div>
          <SearchBar className="w-full sm:max-w-xs" />
        </div>
      </div>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div className="flex flex-wrap gap-2">
          {!isOffers && !isFeatured && (
            <>
              <Link to="/search?q=offers" className="chip">Offers</Link>
              <Link to="/search?q=featured" className="chip">Fresh picks</Link>
            </>
          )}
          <Link to="/categories" className="chip">All categories</Link>
        </div>
        <label className="flex items-center gap-2 text-xs text-muted">
          Sort
          <select value={sort} onChange={(event) => setSort(event.target.value as Sort)} className="field h-9 !w-auto !rounded-full !px-3 !text-xs">
            <option value="relevance">Relevance</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="rating">Top rated</option>
          </select>
        </label>
      </div>

      {results.length > 0 ? (
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
          {results.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="mt-6">
          <EmptyState
            icon={Search}
            title="No exact match — but dinner is still possible"
            body={`We could not find “${query}”. Try a broader term, check the spelling, or start from a department.`}
            action={
              <div className="flex flex-wrap justify-center gap-2">
                {['milk', 'millet', 'tomato', 'coffee'].map((term) => (
                  <Link key={term} to={`/search?q=${term}`} className="chip">{term}</Link>
                ))}
              </div>
            }
          />
        </div>
      )}
    </div>
  );
}
