import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  ChevronRight,
  Gift,
  Heart,
  LogOut,
  MapPin,
  Package,
  ShieldCheck,
  Sparkles,
  Store,
  UserRound,
} from 'lucide-react';
import { cx, maskPhone } from '../../lib/format';
import { useShop } from '../../store/ShopContext';

const nav = [
  { to: '/account', label: 'Personal details', icon: UserRound, end: true },
  { to: '/account/orders', label: 'Orders', icon: Package },
  { to: '/account/addresses', label: 'Addresses', icon: MapPin },
  { to: '/account/favourites', label: 'Favourites', icon: Heart },
  { to: '/account/rewards', label: 'Basket Points', icon: Gift },
];

export function AccountLayout() {
  const { user, authLoading, points, favorites, orders, setAuthOpen, signOut } = useShop();
  const location = useLocation();
  const favouritesRoute = location.pathname.endsWith('/favourites');

  if (authLoading && !user) {
    return (
      <div className="container-page py-16">
        <div className="mx-auto max-w-md rounded-3xl border border-line bg-white px-6 py-10 text-center">
          <p className="eyebrow">Your account</p>
          <p className="mt-2 text-sm text-muted">Checking your sign-in…</p>
        </div>
      </div>
    );
  }

  if (!user && !favouritesRoute) {
    return (
      <div className="container-page py-10">
        <div className="relative overflow-hidden rounded-[2rem] bg-deep px-6 py-12 text-paper sm:px-10 lg:px-14">
          <div className="paper-grain absolute inset-0 opacity-10" />
          <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full border-[36px] border-lime/10" />
          <div className="relative grid gap-8 lg:grid-cols-[1fr_0.8fr] lg:items-center">
            <div>
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-lime text-deep">
                <UserRound className="h-5 w-5" />
              </span>
              <h1 className="mt-5 max-w-lg font-display text-4xl font-semibold leading-tight">A small account for the everyday.</h1>
              <p className="mt-3 max-w-lg text-sm leading-6 text-paper/60">
                Sign in to keep addresses, favourites and order history in one place.
              </p>
              <button type="button" onClick={() => setAuthOpen(true)} className="btn-secondary mt-6">
                Sign in or create an account
              </button>
            </div>
            <div className="grid gap-2">
              {[
                { icon: Package, label: 'Orders and returns', body: 'See what is on its way and what came home.' },
                { icon: MapPin, label: 'Saved addresses', body: 'Keep delivery details ready for next time.' },
                { icon: Gift, label: 'Basket Points', body: 'A demo balance that grows with every basket.' },
              ].map((item) => (
                <div key={item.label} className="flex items-start gap-3 rounded-2xl border border-paper/10 bg-paper/5 p-4">
                  <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-lime" />
                  <div>
                    <p className="text-xs font-semibold">{item.label}</p>
                    <p className="mt-0.5 text-[11px] leading-4 text-paper/45">{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-5 flex items-center justify-center gap-2 text-[11px] text-muted">
          <ShieldCheck className="h-3.5 w-3.5 text-forest" />
          Secure sign-in with email or mobile. Passwords are hashed on the server.
        </div>
      </div>
    );
  }

  const displayName = user?.name?.trim() || (user ? 'Your account' : 'Guest favourites');
  const initial = user?.name?.trim()?.charAt(0).toUpperCase();

  return (
    <div className="container-page py-7 sm:py-10">
      <div className="relative overflow-hidden rounded-[2rem] bg-cream px-5 py-6 sm:px-8 sm:py-8">
        <div className="paper-grain absolute inset-0 opacity-60" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-deep font-display text-2xl font-semibold text-lime">
              {initial || <UserRound className="h-6 w-6" />}
            </span>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-fern">Your Daily Basket</p>
              <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight sm:text-3xl">{displayName}</h1>
              <p className="mt-1 text-xs text-muted">
                {user
                  ? user.phone ? `+91 ${maskPhone(user.phone)}` : user.email || 'Daily Basket account'
                  : 'Saved on this device · sign in to keep it together'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/account/rewards" className="rounded-2xl border border-white/60 bg-white/65 px-4 py-2.5 text-left backdrop-blur">
              <span className="block text-[9px] font-semibold uppercase tracking-[0.13em] text-muted">Basket points</span>
              <span className="block text-lg font-bold text-forest">{user ? points : '—'}</span>
            </Link>
            <Link to="/account/favourites" className="rounded-2xl border border-white/60 bg-white/65 px-4 py-2.5 text-left backdrop-blur">
              <span className="block text-[9px] font-semibold uppercase tracking-[0.13em] text-muted">Favourites</span>
              <span className="block text-lg font-bold text-forest">{favorites.length}</span>
            </Link>
            <Link to="/account/orders" className="rounded-2xl border border-white/60 bg-white/65 px-4 py-2.5 text-left backdrop-blur">
              <span className="block text-[9px] font-semibold uppercase tracking-[0.13em] text-muted">Orders</span>
              <span className="block text-lg font-bold text-forest">{user ? orders.filter((order) => order.userId === user.id).length : '—'}</span>
            </Link>
          </div>
        </div>
      </div>

      {!user && favouritesRoute && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-forest/15 bg-[#f7faef] px-4 py-3 text-xs">
          <p className="flex items-center gap-2 text-forest">
            <Sparkles className="h-4 w-4" />
            Favourites are saved on this device. Sign in for the rest of your account.
          </p>
          <button type="button" onClick={() => setAuthOpen(true)} className="font-semibold text-forest underline underline-offset-2">
            Sign in
          </button>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[230px_1fr] lg:items-start">
        <aside className="hidden lg:block">
          <nav className="sticky top-32 space-y-1 rounded-2xl border border-line bg-white p-2" aria-label="Account">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cx(
                    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium transition',
                    isActive ? 'bg-cream text-forest' : 'text-ink/60 hover:bg-cream/50 hover:text-ink',
                  )
                }
              >
                <item.icon className="h-4 w-4" />
                {item.label}
                <ChevronRight className="ml-auto h-3 w-3 opacity-40" />
              </NavLink>
            ))}
            <Link to="/seller" className="mt-1 flex items-center gap-3 rounded-xl bg-lime/20 px-3 py-2.5 text-xs font-semibold text-forest transition hover:bg-lime/30">
              <Store className="h-4 w-4" />
              {user?.role === 'seller' ? 'Your shop' : 'Sell on Daily Basket'}
              <ChevronRight className="ml-auto h-3 w-3" />
            </Link>
            {user && (
              <button
                type="button"
                onClick={signOut}
                className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium text-coral transition hover:bg-coral/5"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            )}
          </nav>
        </aside>

        <div className="min-w-0">
          <div className="no-scrollbar mb-5 flex gap-1.5 overflow-x-auto lg:hidden">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cx(
                    'shrink-0 rounded-full border px-3.5 py-2 text-[11px] font-semibold transition',
                    isActive ? 'border-forest bg-forest text-paper' : 'border-line bg-white text-muted',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link to="/seller" className="shrink-0 rounded-full border border-forest/20 bg-lime/20 px-3.5 py-2 text-[11px] font-semibold text-forest">
              {user?.role === 'seller' ? 'Your shop' : 'Sell on Daily Basket'}
            </Link>
            {user && (
              <button type="button" onClick={signOut} className="shrink-0 rounded-full border border-coral/20 px-3.5 py-2 text-[11px] font-semibold text-coral">
                Sign out
              </button>
            )}
          </div>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
