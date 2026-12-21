import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Leaf, MapPin, ShieldCheck } from 'lucide-react';
import { useShop } from '../store/ShopContext';
import { Logo } from './Logo';

const columns = [
  {
    title: 'Shop',
    links: [
      { label: 'All categories', to: '/categories' },
      { label: 'Fresh vegetables', to: '/category/fresh-vegetables' },
      { label: 'Pantry staples', to: '/category/rice' },
      { label: 'This week’s offers', to: '/search?q=offers' },
      { label: 'Recipes', to: '/recipes' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Help centre', to: '/help' },
      { label: 'Delivery & pickup', to: '/help' },
      { label: 'Returns & refunds', to: '/returns' },
      { label: 'Frequently asked', to: '/faq' },
      { label: 'Store locator', to: '/stores' },
    ],
  },
  {
    title: 'Daily Basket',
    links: [
      { label: 'Our approach', to: '/about' },
      { label: 'Account', to: '/account' },
      { label: 'Sell on Daily Basket', to: '/seller' },
      { label: 'Order history', to: '/account/orders' },
      { label: 'Terms of use', to: '/terms' },
      { label: 'Privacy', to: '/privacy' },
    ],
  },
];

export function Footer() {
  const { notify } = useShop();
  const [email, setEmail] = useState('');

  const subscribe = (event: FormEvent) => {
    event.preventDefault();
    if (!email.includes('@') || !email.includes('.')) {
      notify('Enter a valid email address', 'error');
      return;
    }
    notify('You are on the demo list. No emails will be sent.', 'success');
    setEmail('');
  };

  return (
    <footer className="mt-16 bg-deep pb-20 text-paper lg:pb-0">
      <div className="container-page">
        <div className="grid gap-10 border-b border-paper/10 py-12 lg:grid-cols-[1.1fr_1.4fr] lg:gap-16">
          <div>
            <Logo light />
            <p className="mt-4 max-w-sm font-display text-2xl font-medium leading-snug text-paper/90">
              A neighbourhood shop for the everyday, made a little more thoughtful.
            </p>
            <form onSubmit={subscribe} className="mt-6 flex max-w-sm overflow-hidden rounded-full border border-paper/20 bg-paper/5 p-1">
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Email for the weekly note"
                aria-label="Email address"
                className="min-w-0 flex-1 bg-transparent px-4 text-sm text-paper placeholder:text-paper/40 focus:outline-none"
              />
              <button type="submit" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-lime text-deep transition hover:bg-[#cbe0a5]" aria-label="Subscribe">
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
            <p className="mt-2 text-[10px] text-paper/40">Demo newsletter. Nothing is stored or sent.</p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map((column) => (
              <div key={column.title}>
                <h3 className="mb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-lime">{column.title}</h3>
                <ul className="space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link to={link.to} className="text-[13px] text-paper/60 transition hover:text-paper">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-4 border-b border-paper/10 py-6 text-[11px] text-paper/55 sm:grid-cols-3">
          <p className="flex items-center gap-2">
            <Leaf className="h-3.5 w-3.5 text-lime" />
            Fresh picks, sensible packaging
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 text-lime" />
            Delivery or neighbourhood pickup
          </p>
          <p className="flex items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 text-lime" />
            Clear pricing, no surprises
          </p>
        </div>

        <div className="flex flex-col gap-4 py-6 text-[10px] leading-5 text-paper/40 md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} Daily Basket. An original portfolio demo — not affiliated with any retailer.
          </p>
          <p className="max-w-xl md:text-right">
            No real payments, deliveries or SMS messages are processed. Product names, brands and copy in this store are fictional.
          </p>
        </div>
      </div>
    </footer>
  );
}
