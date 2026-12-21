import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Heart,
  LayoutGrid,
  MapPin,
  Menu,
  ShoppingBasket,
  UserRound,
  X,
} from 'lucide-react';
import { departments } from '../data';
import { useShop } from '../store/ShopContext';
import { Logo } from './Logo';
import { SearchBar } from './SearchBar';

const navLinks = [
  { to: '/categories', label: 'All categories', icon: true },
  { to: '/recipes', label: 'Recipes' },
  { to: '/stores', label: 'Stores' },
  { to: '/help', label: 'Help' },
];

export function Header() {
  const {
    mode,
    deliveryPincode,
    selectedStore,
    user,
    cartCount,
    favorites,
    setAuthOpen,
    setLocationOpen,
  } = useShop();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  const locationLabel =
    mode === 'delivery'
      ? `Delivery · ${deliveryPincode || 'set area'}`
      : mode === 'pickup' && selectedStore
        ? `Pickup · ${selectedStore.area}`
        : 'Choose delivery or pickup';

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-paper/95 backdrop-blur-xl">
      <div className="bg-deep text-paper">
        <div className="container-page flex h-8 items-center justify-between gap-4 text-[10px] font-medium tracking-wide sm:text-[11px]">
          <p className="flex items-center gap-2">
            <span className="h-1 w-1 rounded-full bg-lime" />
            Free delivery over ₹499
            <span className="hidden text-paper/40 sm:inline">·</span>
            <span className="hidden sm:inline">Pickup ready in 30 minutes</span>
          </p>
          <p className="hidden items-center gap-2 text-paper/70 md:flex">
            <span>Original demo store</span>
            <span className="text-paper/30">·</span>
            <span>No real payments</span>
          </p>
        </div>
      </div>

      <div className="container-page">
        <div className="flex items-center gap-3 py-3 lg:gap-5">
          <Logo />

          <button
            type="button"
            onClick={() => setLocationOpen(true)}
            className="hidden min-w-0 items-center gap-2 rounded-full border border-line bg-white px-3.5 py-2 text-left transition hover:border-forest/30 md:flex"
          >
            <MapPin className="h-4 w-4 shrink-0 text-forest" strokeWidth={1.8} />
            <span className="min-w-0">
              <span className="block text-[9px] font-semibold uppercase tracking-[0.14em] text-muted">Your store</span>
              <span className="block max-w-[170px] truncate text-xs font-semibold text-ink">{locationLabel}</span>
            </span>
            <ChevronDown className="ml-1 h-3.5 w-3.5 shrink-0 text-muted" />
          </button>

          <SearchBar className="hidden flex-1 md:block" />

          <div className="ml-auto flex items-center gap-0.5 sm:gap-1">
            <Link
              to="/account/favourites"
              className="icon-btn relative hidden lg:grid"
              aria-label="Favourites"
            >
              <Heart className="h-[18px] w-[18px]" />
              {favorites.length > 0 && (
                <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-coral px-1 text-[9px] font-bold text-white">
                  {favorites.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => (user ? navigate('/account') : setAuthOpen(true))}
              className="hidden items-center gap-2 rounded-full py-1 pl-1 pr-3 transition hover:bg-ink/5 lg:flex"
            >
              <span className="grid h-8 w-8 place-items-center rounded-full bg-cream text-xs font-bold uppercase text-forest">
                {user?.name?.trim() ? user.name.trim().charAt(0) : <UserRound className="h-4 w-4" />}
              </span>
              <span className="text-left">
                <span className="block text-[9px] font-semibold uppercase tracking-[0.14em] text-muted">Account</span>
                <span className="block max-w-[90px] truncate text-xs font-semibold text-ink">
                  {user ? user.name || 'My account' : 'Sign in'}
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => setLocationOpen(true)}
              className="icon-btn md:hidden"
              aria-label="Choose delivery area or pickup store"
            >
              <MapPin className="h-[19px] w-[19px]" />
            </button>

            <Link to="/cart" className="relative inline-flex h-10 items-center gap-2 rounded-full bg-forest px-3 text-paper transition hover:bg-deep sm:px-4" aria-label={`Basket with ${cartCount} items`}>
              <ShoppingBasket className="h-[18px] w-[18px]" />
              <span className="hidden text-xs font-semibold sm:inline">Basket</span>
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-lime px-1 text-[10px] font-bold text-deep">
                {cartCount}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              className="icon-btn lg:hidden"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <div className="pb-3 md:hidden">
          <SearchBar />
        </div>
      </div>

      <div className="hidden border-t border-line/70 lg:block">
        <div className="container-page flex h-11 items-center gap-6 text-[13px]">
          <Link to="/categories" className="inline-flex items-center gap-1.5 font-semibold text-forest">
            <LayoutGrid className="h-3.5 w-3.5" />
            Shop all
          </Link>
          {departments.slice(0, 6).map((department) => (
            <Link
              key={department.slug}
              to={`/categories#${department.slug}`}
              className="text-ink/65 transition hover:text-forest"
            >
              {department.name}
            </Link>
          ))}
          <div className="ml-auto flex items-center gap-5">
            <Link to="/search?q=offers" className="font-medium text-coral transition hover:text-deep">
              This week&apos;s offers
            </Link>
            <Link to="/recipes" className="text-ink/65 transition hover:text-forest">
              Recipes
            </Link>
            <Link to="/stores" className="text-ink/65 transition hover:text-forest">
              Store locator
            </Link>
          </div>
        </div>
      </div>

      {menuOpen && (
        <div className="absolute inset-x-0 top-full max-h-[calc(100vh-96px)] overflow-y-auto border-b border-line bg-paper p-4 shadow-soft lg:hidden">
          <div className="container-page">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setLocationOpen(true);
              }}
              className="mb-4 flex w-full items-center gap-3 rounded-2xl border border-line bg-white p-3 text-left"
            >
              <span className="grid h-9 w-9 place-items-center rounded-full bg-lime text-deep">
                <MapPin className="h-4 w-4" />
              </span>
              <span className="flex-1">
                <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">Your store</span>
                <span className="block text-sm font-semibold text-ink">{locationLabel}</span>
              </span>
              <ChevronDown className="h-4 w-4 -rotate-90 text-muted" />
            </button>

            <p className="eyebrow mb-2">Departments</p>
            <div className="grid grid-cols-2 gap-2">
              {departments.map((department) => (
                <Link
                  key={department.slug}
                  to={`/categories#${department.slug}`}
                  className="rounded-xl border border-line/80 bg-white px-3 py-2.5 text-xs font-medium text-ink/75"
                >
                  {department.name}
                </Link>
              ))}
            </div>

            <p className="eyebrow mb-2 mt-5">More to explore</p>
            <div className="grid grid-cols-2 gap-2">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className="rounded-xl bg-cream/60 px-3 py-3 text-sm font-semibold text-forest"
                >
                  {link.label}
                </NavLink>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  if (user) navigate('/account');
                  else setAuthOpen(true);
                }}
                className="btn-outline btn-sm"
              >
                {user ? 'My account' : 'Sign in'}
              </button>
              <Link to="/account/favourites" className="btn-outline btn-sm">
                Favourites {favorites.length > 0 ? `(${favorites.length})` : ''}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
