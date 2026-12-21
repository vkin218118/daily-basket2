import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import { categories, departments, productsByCategory } from '../data';
import { ProductArt } from '../components/ProductArt';
import { Breadcrumbs } from '../components/Breadcrumbs';

export function CategoriesPage() {
  const [query, setQuery] = useState('');
  const term = query.trim().toLowerCase();
  const filtered = useMemo(
    () =>
      term
        ? categories.filter((category) =>
            `${category.name} ${category.blurb}`.toLowerCase().includes(term),
          )
        : categories,
    [term],
  );

  return (
    <div className="container-page py-7 sm:py-10">
      <Breadcrumbs items={[{ label: 'Categories' }]} />

      <div className="relative overflow-hidden rounded-[2rem] bg-deep px-6 py-10 text-paper sm:px-10 sm:py-12">
        <div className="paper-grain absolute inset-0 opacity-10" />
        <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full border-[44px] border-lime/10" />
        <div className="relative max-w-2xl">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-lime">The whole shop</p>
          <h1 className="mt-3 font-display text-4xl font-semibold leading-[1.02] tracking-tight sm:text-5xl">
            Eight corners. One manageable week.
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-paper/60">
            Browse {categories.length} aisles across produce, pantry, home and care. Everything here is original demo catalogue content.
          </p>
          <div className="relative mt-6 max-w-md">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-paper/40" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Filter categories"
              placeholder="Filter categories…"
              className="h-12 w-full rounded-full border border-paper/20 bg-paper/10 pl-11 pr-10 text-sm text-paper placeholder:text-paper/40 focus:border-lime/50 focus:outline-none"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label="Clear filter" className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-paper/50 hover:bg-paper/10">
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1">
        {departments.map((department) => (
          <a key={department.slug} href={`#${department.slug}`} className="chip shrink-0">
            {department.name}
          </a>
        ))}
      </div>

      {term ? (
        <div className="mt-10">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Filtered</p>
              <h2 className="mt-1 font-display text-2xl font-semibold">{filtered.length} categories for “{query}”</h2>
            </div>
            <button type="button" onClick={() => setQuery('')} className="text-xs font-semibold text-forest">
              Clear
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((category) => (
              <CategoryTile key={category.slug} category={category} />
            ))}
          </div>
          {filtered.length === 0 && (
            <div className="surface px-6 py-12 text-center">
              <p className="font-display text-xl font-semibold">No aisle matches that.</p>
              <p className="mt-1 text-sm text-muted">Try “fruit”, “millet”, “care” or browse all departments.</p>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-12 pt-9">
          {departments.map((department) => {
            const departmentCategories = categories.filter((category) => category.departmentSlug === department.slug);
            return (
              <section key={department.slug} id={department.slug} className="scroll-mt-40">
                <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <ProductArt icon={department.icon} tone={department.tone} size="md" className="h-12 w-12 rounded-2xl" />
                    <div>
                      <h2 className="font-display text-2xl font-semibold leading-tight">{department.name}</h2>
                      <p className="mt-0.5 text-xs text-muted">{department.tagline} · {departmentCategories.length} categories</p>
                    </div>
                  </div>
                  <Link to={`/search?q=${encodeURIComponent(department.name)}`} className="inline-flex items-center gap-1 text-xs font-semibold text-forest">
                    Shop this department
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {departmentCategories.map((category) => (
                    <CategoryTile key={category.slug} category={category} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

function CategoryTile({ category }: { category: (typeof categories)[number] }) {
  return (
    <Link
      to={`/category/${category.slug}`}
      className="group flex items-center gap-4 rounded-2xl border border-line/80 bg-white p-3.5 transition hover:-translate-y-0.5 hover:border-forest/20 hover:shadow-lift"
    >
      <ProductArt icon={category.icon} tone={category.tone} size="md" className="h-16 w-16 shrink-0 rounded-2xl" />
      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-semibold leading-5 transition group-hover:text-forest">{category.name}</h3>
        <p className="mt-0.5 line-clamp-1 text-[11px] text-muted">{category.blurb}</p>
        <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-forest/70">{productsByCategory(category.slug).length} products</p>
      </div>
      <ArrowRight className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-1 group-hover:text-forest" />
    </Link>
  );
}
