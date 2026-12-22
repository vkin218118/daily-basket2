import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgePercent,
  ChevronRight,
  Clock3,
  Leaf,
  MapPin,
  ShoppingBasket,
  Sparkles,
  Store,
  Truck,
} from 'lucide-react';
import {
  brands,
  dealProducts,
  departments,
  productBySlug,
  productsByDepartment,
} from '../data';
import { useCms } from '../store/CmsContext';
import { formatPrice } from '../lib/format';
import { tonePair } from '../lib/tones';
import { ProductCard } from '../components/ProductCard';
import { ProductArt } from '../components/ProductArt';
import { SectionHeader } from '../components/SectionHeader';
import { useShop } from '../store/ShopContext';

const heroProducts = [
  { slug: 'alphonso-mangoes', className: 'left-0 top-10 -rotate-6' },
  { slug: 'farm-fresh-milk', className: 'right-0 top-2 rotate-3' },
  { slug: 'artisan-sourdough', className: 'bottom-8 left-2 rotate-2' },
  { slug: 'baby-spinach', className: 'bottom-0 right-2 -rotate-3' },
];

function HeroProduct({ slug, className }: { slug: string; className: string }) {
  const product = productBySlug(slug);
  if (!product) return null;
  return (
    <div className={`absolute z-20 w-[142px] rounded-2xl border border-white/80 bg-white/95 p-2 shadow-soft backdrop-blur sm:w-[158px] ${className}`}>
      <ProductArt icon={product.icon} tone={product.tone} size="md" rounded="rounded-xl" className="h-16 w-full" />
      <div className="px-1 pb-1 pt-2">
        <p className="truncate text-[10px] font-semibold text-ink">{product.name}</p>
        <p className="mt-0.5 text-[10px] text-muted">
          {formatPrice(product.price)} · {product.unit}
        </p>
      </div>
    </div>
  );
}

export function HomePage() {
  const { mode, selectedStore, setLocationOpen } = useShop();
  const { heroSlides, recipes } = useCms();
  const [slide, setSlide] = useState(0);
  const active = heroSlides[slide % heroSlides.length];
  const featured = departments.flatMap((department) => productsByDepartment(department.slug).filter((product) => product.featured)).slice(0, 8);

  useEffect(() => {
    const timer = window.setInterval(() => setSlide((current) => (current + 1) % heroSlides.length), 7000);
    return () => window.clearInterval(timer);
  }, [heroSlides.length]);

  return (
    <div>
      <section className="container-page pt-5 sm:pt-7">
        <div className="relative overflow-hidden rounded-[2rem] bg-cream sm:rounded-[2.6rem]">
          <div className="paper-grain absolute inset-0 opacity-70" />
          <div className="absolute -right-24 -top-32 h-[430px] w-[430px] rounded-full bg-lime/55 blur-2xl" />
          <div className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-marigold/10 blur-3xl" />

          <div className="relative grid min-h-[500px] gap-8 px-5 py-8 sm:px-8 sm:py-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:px-14 lg:py-14">
            <div key={slide} className="animate-rise">
              <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-forest/15 bg-white/55 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-forest backdrop-blur">
                <Sparkles className="h-3 w-3" />
                {active.kicker}
              </p>
              <h1 className="max-w-xl font-display text-[2.8rem] font-semibold leading-[0.96] tracking-[-0.03em] text-ink sm:text-[4.1rem] lg:text-[4.5rem]">
                {active.title}
              </h1>
              <p className="mt-5 max-w-md text-[15px] leading-7 text-ink/65 sm:text-base">{active.body}</p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link to={active.href} className="btn-primary">
                  {active.cta}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/categories" className="btn-outline bg-white/40">
                  Browse departments
                </Link>
              </div>
              <div className="mt-8 flex items-center gap-4 text-[11px] font-medium text-ink/55">
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="h-3.5 w-3.5 text-forest" />
                  {active.aside}
                </span>
                <span className="hidden h-1 w-1 rounded-full bg-ink/20 sm:block" />
                <span className="hidden sm:inline">No minimum order</span>
              </div>

              <div className="mt-9 flex items-center gap-2">
                {heroSlides.map((entry, index) => (
                  <button
                    key={entry.title}
                    type="button"
                    onClick={() => setSlide(index)}
                    className={`h-1.5 rounded-full transition-all ${index === slide ? 'w-8 bg-forest' : 'w-3 bg-forest/25 hover:bg-forest/40'}`}
                    aria-label={`Show slide ${index + 1}`}
                    aria-current={index === slide}
                  />
                ))}
              </div>
            </div>

            <div className="relative mx-auto h-[330px] w-full max-w-[430px] sm:h-[390px] lg:h-[430px]">
              <div className="absolute left-1/2 top-1/2 h-[235px] w-[235px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-forest/10 bg-white/50 p-4 shadow-soft backdrop-blur sm:h-[280px] sm:w-[280px]">
                <div className="grid h-full w-full place-items-center rounded-full bg-deep text-paper">
                  <div className="text-center">
                    <ShoppingBasket className="mx-auto h-16 w-16 text-lime sm:h-20 sm:w-20" strokeWidth={1.2} />
                    <p className="mt-2 font-display text-xl font-medium sm:text-2xl">Daily Basket</p>
                    <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.25em] text-paper/50">The everyday shop</p>
                  </div>
                </div>
              </div>
              <span className="absolute left-4 top-2 z-10 inline-flex rotate-[-8deg] items-center gap-1.5 rounded-full bg-marigold px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-deep shadow-lift sm:left-8">
                <Leaf className="h-3 w-3" />
                Picked this week
              </span>
              {heroProducts.map((entry) => (
                <HeroProduct key={entry.slug} slug={entry.slug} className={`${entry.className} hidden sm:block`} />
              ))}
              <div className="absolute bottom-6 right-0 z-30 rounded-2xl bg-forest px-4 py-3 text-paper shadow-soft sm:bottom-10 sm:right-4">
                <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-lime">Basket points</p>
                <p className="mt-0.5 text-sm font-semibold">2 for every ₹100</p>
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setLocationOpen(true)}
          className="mt-3 flex w-full items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3 text-left transition hover:border-forest/30 sm:px-5"
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-lime text-deep">
            <MapPin className="h-4 w-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[10px] font-semibold uppercase tracking-[0.15em] text-muted">Your shopping mode</span>
            <span className="block truncate text-sm font-semibold text-ink">
              {mode === 'delivery'
                ? 'Delivery selected — add your pincode at checkout'
                : mode === 'pickup' && selectedStore
                  ? `Pickup from ${selectedStore.name}`
                  : 'Choose delivery or pickup to see slots and fees'}
            </span>
          </span>
          <span className="shrink-0 text-xs font-semibold text-forest">{mode ? 'Change' : 'Choose'}</span>
          <ChevronRight className="h-4 w-4 shrink-0 text-muted" />
        </button>
      </section>

      <section className="container-page mt-12">
        <SectionHeader
          eyebrow="Start here"
          title="Shop the departments"
          body="Eight useful corners of the shop, from the crisper drawer to the cleaning cupboard."
          to="/categories"
          linkLabel="All departments"
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {departments.map((department) => (
            <Link
              key={department.slug}
              to={`/categories#${department.slug}`}
              className="group relative overflow-hidden rounded-3xl border border-line/70 bg-white p-4 transition duration-300 hover:-translate-y-1 hover:shadow-lift"
            >
              <ProductArt icon={department.icon} tone={department.tone} size="md" className="mb-4 h-[74px] w-[74px] rounded-2xl" />
              <h3 className="text-sm font-semibold leading-5 text-ink transition group-hover:text-forest">{department.name}</h3>
              <p className="mt-1 text-[11px] leading-4 text-muted">{department.tagline}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-forest">
                {productsByDepartment(department.slug).length} items
                <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-page mt-14">
        <SectionHeader eyebrow="Good things, picked" title="This week’s fresh picks" body="Favourites from the shelf, chosen for the days ahead." to="/search?q=featured" linkLabel="More picks" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="container-page mt-14">
        <div className="relative overflow-hidden rounded-[2rem] bg-deep px-6 py-10 text-paper sm:px-10 lg:px-14">
          <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full border-[36px] border-lime/10" />
          <div className="absolute -bottom-24 left-1/4 h-52 w-52 rounded-full bg-marigold/10 blur-2xl" />
          <div className="relative grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-lime">A little breathing room</p>
              <h2 className="mt-3 max-w-xl font-display text-3xl font-semibold leading-tight sm:text-[2.6rem]">
                The weeknight pantry, already sorted.
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-6 text-paper/60">
                Millets, dals, oats and cold-pressed oils from small brands — the useful bits for a dinner you can pull together without a second trip.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/category/breakfast" className="btn-secondary">
                  Shop breakfast
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/category/dals" className="btn border border-paper/20 text-paper hover:bg-paper/5">
                  Fill the pantry
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {['wheat', 'package', 'droplets', 'coffee', 'cooking-pot', 'leaf'].map((icon, index) => {
                const tones = ['butter', 'sand', 'sage', 'peach', 'mint', 'sky'] as const;
                return (
                  <div key={icon} className={`rounded-2xl ${tonePair[tones[index]]} grid aspect-square place-items-center`}>
                    <ProductArt icon={icon} tone={tones[index]} size="md" className="h-12 w-12 bg-white/20" />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="container-page mt-14">
        <SectionHeader eyebrow="A little less" title="Reduced this week" body="Sensible prices on useful things. While the shelf lasts." to="/search?q=offers" linkLabel="All offers" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
          {dealProducts.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="container-page mt-14">
        <div className="grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="surface flex flex-col justify-between p-7 sm:p-9">
            <div>
              <p className="eyebrow">Open late, close by</p>
              <h2 className="mt-2 max-w-sm font-display text-3xl font-semibold leading-tight">Pickup that fits around your day.</h2>
              <p className="mt-3 max-w-md text-sm leading-6 text-muted">
                Order before 4 pm and collect the same evening. Your basket is packed and waiting — no queue, no delivery fee.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/stores" className="btn-primary">
                <Store className="h-4 w-4" />
                Find a store
              </Link>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-[11px] font-medium text-muted">
                <Clock3 className="h-3.5 w-3.5 text-forest" />
                Ready in 30 minutes
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { icon: Leaf, title: 'Picked with care', body: 'Fresh produce chosen for the week ahead, packed simply.' },
              { icon: Truck, title: 'Two ways to shop', body: 'Choose a delivery window or collect from your neighbourhood store.' },
              { icon: BadgePercent, title: 'Honest offers', body: 'Clear prices, useful bundles and no membership hoops.' },
            ].map((item) => (
              <div key={item.title} className="card p-5">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-lime text-deep">
                  <item.icon className="h-[18px] w-[18px]" />
                </span>
                <h3 className="mt-4 text-sm font-semibold">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-5 text-muted">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page mt-14">
        <SectionHeader eyebrow="From the kitchen" title="Small recipes, useful shortcuts" body="Three ideas for the things already in your basket." to="/recipes" linkLabel="All recipes" />
        <div className="grid gap-3 md:grid-cols-3">
          {recipes.map((recipe) => (
            <Link key={recipe.slug} to={`/recipes/${recipe.slug}`} className="group card overflow-hidden p-2.5 transition hover:-translate-y-1 hover:shadow-lift">
              <ProductArt icon={recipe.icon} tone={recipe.tone} size="xl" rounded="rounded-2xl" className="h-44 w-full" />
              <div className="p-3">
                <div className="flex items-center gap-2 text-[10px] font-medium text-muted">
                  <span>{recipe.time}</span>
                  <span className="h-1 w-1 rounded-full bg-line" />
                  <span>{recipe.serves}</span>
                </div>
                <h3 className="mt-2 font-display text-xl font-semibold leading-tight transition group-hover:text-forest">{recipe.title}</h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-muted">{recipe.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-page mt-14">
        <div className="rounded-[2rem] border border-line bg-white px-6 py-9 sm:px-9">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">In the pantry</p>
              <h2 className="mt-2 font-display text-2xl font-semibold">Brands we keep coming back to</h2>
            </div>
            <Link to="/about" className="text-xs font-semibold text-forest">
              Our sourcing approach →
            </Link>
          </div>
          <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {brands.map((brand) => (
              <div key={brand.name} className="flex items-start gap-3 border-l-2 border-lime pl-4">
                <div>
                  <p className="font-display text-lg font-semibold">{brand.name}</p>
                  <p className="mt-0.5 text-xs leading-5 text-muted">{brand.note}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
