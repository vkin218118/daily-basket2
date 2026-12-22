import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Clock3, ShoppingBasket, Users } from 'lucide-react';
import { products } from '../data';
import { useCms } from '../store/CmsContext';
import { ProductArt } from '../components/ProductArt';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { EmptyState } from '../components/EmptyState';
import { ProductCard } from '../components/ProductCard';

export function RecipesPage() {
  const { recipes } = useCms();
  return (
    <div className="container-page py-7 sm:py-10">
      <Breadcrumbs items={[{ label: 'Recipes' }]} />

      <div className="relative overflow-hidden rounded-[2rem] bg-[#f5e6cf] px-6 py-10 sm:px-10 sm:py-14">
        <div className="paper-grain absolute inset-0 opacity-50" />
        <div className="absolute -right-10 -top-10 h-52 w-52 rounded-full border-[30px] border-forest/[0.05]" />
        <div className="relative max-w-2xl">
          <p className="eyebrow">From the Daily Basket kitchen</p>
          <h1 className="mt-3 font-display text-4xl font-semibold leading-[1.02] tracking-tight sm:text-6xl">
            A few good things to make.
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-ink/60">
            Simple, pantry-led recipes written for a weeknight. No impossible ingredients, no six-pan performance.
          </p>
          <Link to="/categories" className="btn-primary mt-6">
            Shop the pantry
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {recipes.map((recipe, index) => (
          <Link key={recipe.slug} to={`/recipes/${recipe.slug}`} className={`group overflow-hidden rounded-3xl border border-line bg-white p-2.5 transition hover:-translate-y-1 hover:shadow-lift ${index === 0 ? 'md:-rotate-1' : ''}`}>
            <ProductArt icon={recipe.icon} tone={recipe.tone} size="xl" rounded="rounded-2xl" className="h-52 w-full" />
            <div className="p-4">
              <div className="flex flex-wrap items-center gap-2 text-[10px] font-medium text-muted">
                <span className="inline-flex items-center gap-1"><Clock3 className="h-3 w-3" />{recipe.time}</span>
                <span className="h-1 w-1 rounded-full bg-line" />
                <span className="inline-flex items-center gap-1"><Users className="h-3 w-3" />{recipe.serves}</span>
              </div>
              <h2 className="mt-2 font-display text-2xl font-semibold leading-tight transition group-hover:text-forest">{recipe.title}</h2>
              <p className="mt-2 text-xs leading-5 text-muted">{recipe.subtitle}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {recipe.tags.map((tag) => (
                  <span key={tag} className="rounded-full bg-cream/70 px-2 py-1 text-[9px] font-semibold uppercase tracking-wide text-ink/55">{tag}</span>
                ))}
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-[11px] font-semibold text-forest">
                Read the recipe
                <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>

      <section className="mt-14">
        <div className="mb-5 flex items-end justify-between gap-3">
          <div>
            <p className="eyebrow">The supporting cast</p>
            <h2 className="mt-1 font-display text-2xl font-semibold">Useful things for the kitchen</h2>
          </div>
          <Link to="/search?q=featured" className="text-xs font-semibold text-forest">More picks →</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {products.filter((product) => product.featured && ['staples', 'produce', 'dairy'].includes(product.departmentSlug)).slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}

export function RecipeDetailPage() {
  const { slug = '' } = useParams();
  const { recipes, ready } = useCms();
  const recipe = recipes.find((entry) => entry.slug === slug);

  if (!recipe && !ready) return <div className="container-page py-12" role="status">Loading…</div>;

  if (!recipe) {
    return (
      <div className="container-page py-12">
        <EmptyState
          icon={ShoppingBasket}
          title="This recipe is not in the book"
          body="It may have moved or the link is incomplete. The kitchen index has everything we have written so far."
          headingLevel="h1"
          action={<Link to="/recipes" className="btn-primary">Browse recipes</Link>}
        />
      </div>
    );
  }

  const pantry = products.filter((product) => product.featured).slice(0, 4);

  return (
    <div className="container-page py-7 sm:py-10">
      <Breadcrumbs items={[{ label: 'Recipes', href: '/recipes' }, { label: recipe.title }]} />

      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
        <div>
          <ProductArt icon={recipe.icon} tone={recipe.tone} size="xl" rounded="rounded-[2rem]" className="aspect-square w-full" />
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="rounded-2xl bg-cream/60 px-4 py-3">
              <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-muted">Time</p>
              <p className="mt-1 text-sm font-semibold">{recipe.time}</p>
            </div>
            <div className="rounded-2xl bg-cream/60 px-4 py-3">
              <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-muted">Serves</p>
              <p className="mt-1 text-sm font-semibold">{recipe.serves}</p>
            </div>
          </div>
        </div>

        <div className="lg:pt-3">
          <p className="eyebrow">Recipe</p>
          <h1 className="mt-2 font-display text-4xl font-semibold leading-[1.02] tracking-tight sm:text-5xl">{recipe.title}</h1>
          <p className="mt-3 max-w-lg text-base leading-7 text-ink/60">{recipe.subtitle}</p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {recipe.tags.map((tag) => (
              <span key={tag} className="chip capitalize">{tag.replace('-', ' ')}</span>
            ))}
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div>
              <h2 className="font-display text-xl font-semibold">What you need</h2>
              <ul className="mt-3 space-y-2.5">
                {recipe.ingredients.map((ingredient) => (
                  <li key={ingredient} className="flex items-start gap-2.5 text-xs leading-5 text-ink/70">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-forest" />
                    {ingredient}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="font-display text-xl font-semibold">How to make it</h2>
              <ol className="mt-3 space-y-3">
                {recipe.steps.map((step, index) => (
                  <li key={step} className="flex gap-3 text-xs leading-5 text-ink/70">
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-forest text-[9px] font-bold text-paper">{index + 1}</span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/categories" className="btn-primary">Shop ingredients</Link>
            <Link to="/recipes" className="btn-outline">
              <ArrowLeft className="h-4 w-4" />
              All recipes
            </Link>
          </div>

          <p className="mt-6 rounded-2xl bg-cream/50 px-4 py-3 text-[11px] leading-5 text-muted">
            Recipe copy is original demo content. Adjust seasoning and cooking times to your own kitchen.
          </p>
        </div>
      </div>

      <section className="mt-14">
        <div className="mb-5 flex items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Pantry picks</p>
            <h2 className="mt-1 font-display text-2xl font-semibold">A useful starting point</h2>
          </div>
          <Link to="/search?q=featured" className="text-xs font-semibold text-forest">More →</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {pantry.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
