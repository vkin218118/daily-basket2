import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Package,
  PanelLeft,
  Settings,
  ShoppingBag,
  Store,
  Wallet,
  X,
} from 'lucide-react';
import { PageLoader } from '../../components/PageLoader';
import { Logo } from '../../components/Logo';
import { ToastStack } from '../../components/ToastStack';
import { cx } from '../../lib/format';
import { useSeller } from '../../store/SellerContext';
import { useShop } from '../../store/ShopContext';
import { SellerAccessPage } from './SellerAccessPage';

const nav = [
  { to: '/seller', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/seller/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/seller/products', label: 'Products', icon: Package },
  { to: '/seller/finance', label: 'Finance', icon: Wallet },
  { to: '/seller/settings', label: 'Shop settings', icon: Settings },
];

function relativeTime(value: string) {
  const diff = Date.now() - new Date(value).getTime();
  const minutes = Math.max(1, Math.round(diff / 60000));
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  return `${Math.round(hours / 24)} d ago`;
}

export function SellerLayout() {
  const { user, authLoading, signOut } = useShop();
  const {
    loading,
    error,
    activeShops,
    shopId,
    setShopId,
    notifications,
    unreadCount,
    markRead,
    markAllRead,
    refresh,
  } = useSeller();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const alertsRef = useRef<HTMLDivElement | null>(null);
  const currentShop = activeShops.find((shop) => shop.id === shopId) || activeShops[0] || null;

  useEffect(() => {
    setMenuOpen(false);
    setAlertsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (alertsRef.current && !alertsRef.current.contains(event.target as Node)) setAlertsOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  if (authLoading || (loading && !user)) {
    return (
      <div className="grid min-h-screen place-items-center bg-paper">
        <div className="flex items-center gap-2 text-sm text-muted"><Store className="h-4 w-4 animate-pulse text-forest" /> Opening your shop…</div>
      </div>
    );
  }

  if (!user || !activeShops.length) return <SellerAccessPage />;

  return (
    <div className="min-h-screen bg-[#f7f3eb]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col border-r border-line/80 bg-deep text-paper lg:flex">
        <div className="px-5 pb-5 pt-5">
          <Logo light />
          <p className="mt-4 pl-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-lime/80">Shop owner</p>
        </div>
        <nav className="flex-1 space-y-1 px-3" aria-label="Shop owner">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => cx(
                'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-medium transition',
                isActive ? 'bg-lime text-deep' : 'text-paper/60 hover:bg-paper/5 hover:text-paper',
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="m-3 rounded-2xl border border-paper/10 bg-paper/5 p-3.5">
          <p className="flex items-center gap-2 text-[11px] font-semibold text-paper">Alerts stay on this device</p>
          <p className="mt-1.5 text-[10px] leading-4 text-paper/45">New orders are checked every 15 seconds while this portal is open. Browsers may block sound until you interact with the page.</p>
        </div>
        <div className="border-t border-paper/10 p-3">
          <Link to="/" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs text-paper/55 transition hover:bg-paper/5 hover:text-paper">
            <ExternalLink className="h-4 w-4" /> View storefront
          </Link>
          <button type="button" onClick={() => void signOut()} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs text-paper/55 transition hover:bg-coral/10 hover:text-coral">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-30 border-b border-line/80 bg-paper/95 backdrop-blur-xl">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button type="button" onClick={() => setMenuOpen(true)} className="icon-btn lg:hidden" aria-label="Open shop menu"><PanelLeft className="h-5 w-5" /></button>
            <div className="min-w-0 lg:hidden"><Logo compact /></div>

            <div className="hidden items-center gap-2 text-xs text-muted lg:flex">
              <Store className="h-4 w-4 text-forest" />
              {activeShops.length > 1 ? (
                <label className="inline-flex items-center gap-1.5">
                  <span className="sr-only">Choose shop</span>
                  <select
                    className="h-9 rounded-full border border-line bg-white px-3 pr-8 text-xs font-semibold text-ink"
                    value={currentShop?.id || ''}
                    onChange={(event) => setShopId(event.target.value)}
                  >
                    {activeShops.map((shop) => <option key={shop.id} value={shop.id}>{shop.name}</option>)}
                  </select>
                </label>
              ) : (
                <span className="font-semibold text-ink">{currentShop?.name}</span>
              )}
              {currentShop?.area && <span className="hidden text-muted xl:inline">· {currentShop.area}</span>}
            </div>

            <div className="ml-auto flex items-center gap-1.5">
              <div className="relative" ref={alertsRef}>
                <button
                  type="button"
                  onClick={() => setAlertsOpen((open) => !open)}
                  className="relative grid h-10 w-10 place-items-center rounded-full text-ink/65 transition hover:bg-ink/5"
                  aria-label={`Alerts, ${unreadCount} unread`}
                  aria-expanded={alertsOpen}
                >
                  <Bell className="h-[19px] w-[19px]" />
                  {unreadCount > 0 && (
                    <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-coral px-1 text-[9px] font-bold text-white">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>
                {alertsOpen && (
                  <div className="absolute right-0 top-12 w-[340px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
                    <div className="flex items-center justify-between border-b border-line/70 px-4 py-3">
                      <p className="text-xs font-semibold">Order alerts</p>
                      {unreadCount > 0 && (
                        <button type="button" onClick={() => void markAllRead()} className="inline-flex items-center gap-1 text-[10px] font-semibold text-forest hover:underline">
                          <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-[380px] overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="px-4 py-10 text-center text-xs text-muted">New orders will appear here.</p>
                      ) : notifications.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            if (!item.readAt) void markRead(item.id);
                            setAlertsOpen(false);
                            navigate(`/seller/orders/${item.orderNumber}`);
                          }}
                          className={cx(
                            'block w-full border-b border-line/50 px-4 py-3 text-left transition hover:bg-cream/40',
                            !item.readAt && 'bg-[#f7faef]',
                          )}
                        >
                          <div className="flex items-start gap-2.5">
                            <span className={cx('mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full', item.readAt ? 'bg-line' : 'bg-coral')} />
                            <span className="min-w-0">
                              <span className="block text-[11px] font-semibold text-ink">{item.title}</span>
                              <span className="mt-0.5 block truncate text-[11px] text-muted">{item.message}</span>
                              <span className="mt-1 block text-[10px] text-muted/70">{relativeTime(item.createdAt)}</span>
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                    <Link to="/seller/orders" className="block border-t border-line/70 px-4 py-2.5 text-center text-[11px] font-semibold text-forest">Open all orders</Link>
                  </div>
                )}
              </div>

              <div className="hidden h-7 w-px bg-line sm:block" />
              <div className="hidden items-center gap-2 sm:flex">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-cream text-[11px] font-bold uppercase text-forest">
                  {user.name?.trim()?.charAt(0) || 'S'}
                </span>
                <span className="max-w-[120px] truncate text-xs font-semibold">{user.name}</span>
              </div>
            </div>
          </div>

          <div className="no-scrollbar flex gap-1 overflow-x-auto border-t border-line/60 px-3 py-2 lg:hidden">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => cx(
                  'shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold transition',
                  isActive ? 'bg-forest text-paper' : 'text-muted hover:bg-cream',
                )}
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {error && activeShops.length === 0 ? (
            <div className="rounded-2xl border border-coral/20 bg-coral/5 px-4 py-3 text-xs text-coral">
              {error} <button type="button" onClick={() => void refresh()} className="font-semibold underline">Retry</button>
            </div>
          ) : (
            <PageLoader key={location.pathname}><Outlet /></PageLoader>
          )}
        </main>
      </div>

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-deep/45 backdrop-blur-sm" onClick={() => setMenuOpen(false)} />
          <div className="relative h-full w-[280px] bg-deep p-4 text-paper shadow-soft">
            <div className="flex items-center justify-between">
              <Logo light />
              <button type="button" onClick={() => setMenuOpen(false)} className="icon-btn text-paper/70" aria-label="Close"><X className="h-5 w-5" /></button>
            </div>
            <p className="mt-5 px-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-lime/80">Shop owner</p>
            <nav className="mt-2 space-y-1">
              {nav.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => cx('flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium', isActive ? 'bg-lime text-deep' : 'text-paper/65')}>
                  <item.icon className="h-4 w-4" /> {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-6 border-t border-paper/10 pt-3">
              <Link to="/" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs text-paper/60"><ExternalLink className="h-4 w-4" /> View storefront</Link>
              <button type="button" onClick={() => void signOut()} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs text-paper/60"><LogOut className="h-4 w-4" /> Sign out</button>
            </div>
          </div>
        </div>
      )}
      <ToastStack />
    </div>
  );
}
