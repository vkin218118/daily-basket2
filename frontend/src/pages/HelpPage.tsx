import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  Clock3,
  HelpCircle,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  RotateCcw,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useCms } from '../store/CmsContext';
import { cx } from '../lib/format';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { useShop } from '../store/ShopContext';

export function HelpPage() {
  const { notify, setAuthOpen } = useShop();
  const { faqs, faqCategories } = useCms();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return faqs.filter((faq) => {
      if (category !== 'All' && faq.category !== category) return false;
      if (!term) return true;
      return `${faq.question} ${faq.answer} ${faq.category}`.toLowerCase().includes(term);
    });
  }, [category, query, faqs]);

  return (
    <div className="container-page py-7 sm:py-10">
      <Breadcrumbs items={[{ label: 'Help' }]} />

      <div className="relative overflow-hidden rounded-[2rem] bg-deep px-6 py-10 text-paper sm:px-10 sm:py-12">
        <div className="paper-grain absolute inset-0 opacity-10" />
        <div className="relative max-w-2xl">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-lime">Help centre</p>
          <h1 className="mt-3 font-display text-4xl font-semibold leading-[1.02] tracking-tight sm:text-5xl">
            A real question deserves a clear answer.
          </h1>
          <p className="mt-3 max-w-lg text-sm leading-6 text-paper/60">
            Everything you need to know about this demo store, from slots and pickup to returns and the limits of the simulation.
          </p>
          <div className="relative mt-6 max-w-lg">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-paper/40" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Search help"
              placeholder="Search help…"
              className="h-12 w-full rounded-full border border-paper/20 bg-paper/10 pl-11 pr-4 text-sm text-paper placeholder:text-paper/40 focus:border-lime/50 focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {[
          { icon: Clock3, title: 'Delivery & pickup', body: 'Slots, fees and collection.', to: '/help#delivery' },
          { icon: RotateCcw, title: 'Returns & refunds', body: 'What can go back, and when.', to: '/returns' },
          { icon: Package, title: 'Order help', body: 'Changes, cancellations and updates.', to: '/account/orders' },
        ].map((item) => (
          <Link key={item.title} to={item.to} className="group flex items-start gap-3 rounded-2xl border border-line bg-white p-4 transition hover:border-forest/30">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-cream text-forest">
              <item.icon className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-semibold">{item.title}</span>
              <span className="mt-0.5 block text-[11px] leading-5 text-muted">{item.body}</span>
            </span>
            <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-forest" />
          </Link>
        ))}
      </div>

      <div id="delivery" className="mt-10 grid scroll-mt-28 gap-7 lg:grid-cols-[1fr_300px] lg:items-start">
        <div>
          <div className="flex flex-wrap gap-1.5">
            {['All', ...faqCategories].map((entry) => (
              <button key={entry} type="button" onClick={() => setCategory(entry)} className={cx('chip', category === entry && 'chip-active')}>
                {entry}
              </button>
            ))}
          </div>

          <div className="mt-4 divide-y divide-line/70 rounded-3xl border border-line bg-white px-5">
            {filtered.map((faq) => (
              <details key={faq.question} className="group py-4">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-sm font-semibold leading-6">
                  <span>{faq.question}</span>
                  <ChevronDown className="mt-1 h-4 w-4 shrink-0 text-muted transition group-open:rotate-180" />
                </summary>
                <p className="mt-2 pr-8 text-xs leading-6 text-muted">{faq.answer}</p>
              </details>
            ))}
            {filtered.length === 0 && (
              <div className="py-10 text-center">
                <HelpCircle className="mx-auto h-7 w-7 text-muted/50" />
                <p className="mt-3 font-display text-xl font-semibold">No answer for that phrase</p>
                <p className="mt-1 text-xs text-muted">Try “pickup”, “refund”, “coupon” or browse a category.</p>
              </div>
            )}
          </div>
        </div>

        <aside className="space-y-3">
          <div className="rounded-3xl border border-line bg-white p-5">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-lime text-deep">
              <MessageCircle className="h-4 w-4" />
            </span>
            <h2 className="mt-4 font-display text-xl font-semibold">Still need a hand?</h2>
            <p className="mt-1.5 text-xs leading-5 text-muted">Support is simulated in this demo, but the shapes of help are here.</p>
            <button
              type="button"
              onClick={() => notify('Demo chat is not connected. In a real store, a person would reply here.', 'info')}
              className="btn-primary btn-sm mt-4 w-full"
            >
              Start a demo chat
            </button>
            <button
              type="button"
              onClick={() => notify('No support inbox is connected in this demo.', 'info')}
              className="btn-outline btn-sm mt-2 w-full"
            >
              <Mail className="h-3.5 w-3.5" />
              Email support
            </button>
          </div>

          <div className="rounded-3xl bg-cream/60 p-5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-forest" />
              <p className="text-xs font-semibold">A quick reminder</p>
            </div>
            <p className="mt-2 text-[11px] leading-5 text-muted">
              Daily Basket is an original portfolio demo. Payments and deliveries are simulated; accounts and order records are stored by the Daily Basket API.
            </p>
            <button type="button" onClick={() => setAuthOpen(true)} className="mt-3 text-[11px] font-semibold text-forest underline underline-offset-2">
              Sign in to view account help
            </button>
          </div>

          <div className="rounded-3xl border border-line bg-white p-5">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-forest" />
              <p className="text-xs font-semibold">Prefer a store?</p>
            </div>
            <p className="mt-1.5 text-[11px] leading-5 text-muted">Six demo shops across Bengaluru, Chennai and Hyderabad.</p>
            <Link to="/stores" className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-forest">
              Find a store
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
