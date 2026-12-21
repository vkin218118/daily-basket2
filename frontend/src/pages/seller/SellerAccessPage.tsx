import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Clock3,
  LoaderCircle,
  LogOut,
  ShieldCheck,
  ShoppingBag,
  Store,
} from 'lucide-react';
import { Logo } from '../../components/Logo';
import { api, ApiError } from '../../lib/api';
import { cx } from '../../lib/format';
import { useSeller } from '../../store/SellerContext';
import { useShop } from '../../store/ShopContext';

type Mode = 'login' | 'register' | 'apply';

export function SellerAccessPage() {
  const { user, authLoading, login, register, signOut, refreshUser, notify } = useShop();
  const { shops, loading, error, refresh } = useSeller();
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>(user ? 'apply' : 'login');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [loginForm, setLoginForm] = useState({ identifier: '', password: '' });
  const [registerForm, setRegisterForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [shopForm, setShopForm] = useState({
    name: '',
    description: '',
    phone: '',
    email: '',
    area: '',
    city: 'Bengaluru',
    address: '',
    pincode: '',
    openingHours: '8 am - 9 pm',
  });

  useEffect(() => {
    if (user) {
      setMode('apply');
      setShopForm((current) => ({
        ...current,
        phone: current.phone || user.phone || '',
        email: current.email || user.email || '',
      }));
    } else {
      setMode((current) => (current === 'apply' ? 'login' : current));
    }
  }, [user]);

  const suspended = shops.filter((shop) => shop.status === 'suspended');
  const hasBlockedShops = !shops.some((shop) => !shop.status || shop.status === 'active') && shops.length > 0;

  const submitLogin = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);
    setBusy(true);
    try {
      await login(loginForm.identifier, loginForm.password);
    } catch (cause) {
      setFormError(cause instanceof Error ? cause.message : 'Could not sign in');
    } finally {
      setBusy(false);
    }
  };

  const submitRegister = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);
    setBusy(true);
    try {
      await register({
        name: registerForm.name,
        email: registerForm.email,
        phone: registerForm.phone || undefined,
        password: registerForm.password,
      });
    } catch (cause) {
      setFormError(cause instanceof Error ? cause.message : 'Could not create your account');
    } finally {
      setBusy(false);
    }
  };

  const submitShop = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);
    setBusy(true);
    try {
      await api.seller.apply({
        ...shopForm,
        phone: shopForm.phone || undefined,
        email: shopForm.email || undefined,
      });
      await refresh();
      await refreshUser();
      notify('Your shop is ready. Add your first product.', 'success');
      navigate('/seller');
    } catch (cause) {
      setFormError(cause instanceof ApiError ? cause.message : 'Could not create your shop');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper">
      <div className="border-b border-line/70 bg-deep text-paper">
        <div className="container-page flex h-10 items-center justify-between text-[11px]">
          <span className="flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-lime" /> Shop owner portal</span>
          <Link to="/" className="text-paper/70 transition hover:text-paper">Back to storefront</Link>
        </div>
      </div>

      <div className="container-page py-8 sm:py-12">
        <Logo />
        <div className="mt-8 grid overflow-hidden rounded-[2rem] border border-line bg-white shadow-soft lg:grid-cols-[0.9fr_1.1fr]">
          <div className="relative hidden overflow-hidden bg-deep p-9 text-paper lg:block">
            <div className="paper-grain absolute inset-0 opacity-10" />
            <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full border-[34px] border-lime/10" />
            <div className="relative">
              <span className="inline-flex items-center gap-2 rounded-full border border-paper/15 bg-paper/5 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-lime">
                <Store className="h-3.5 w-3.5" /> Independent shops
              </span>
              <h1 className="mt-6 max-w-md font-display text-4xl font-semibold leading-[1.05]">Run your shop, without the busywork.</h1>
              <p className="mt-4 max-w-sm text-sm leading-6 text-paper/60">
                Live orders, stock control, product photos and an honest view of sales and costs — all in one place.
              </p>
              <div className="mt-8 space-y-3">
                {[
                  'New-order alerts with your own sound',
                  'Product photos and private cost tracking',
                  'Revenue, expenses and profit clarity',
                ].map((item) => (
                  <p key={item} className="flex items-center gap-3 text-xs text-paper/75">
                    <span className="grid h-6 w-6 place-items-center rounded-full bg-lime/15 text-lime"><Check className="h-3.5 w-3.5" /></span>
                    {item}
                  </p>
                ))}
              </div>
              <div className="mt-10 rounded-2xl border border-paper/10 bg-paper/5 p-4 text-[11px] leading-5 text-paper/50">
                <ShieldCheck className="mb-2 h-4 w-4 text-lime" />
                Owner access is checked on the server for every product, order, cost and payout figure.
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-8 lg:p-10">
            {authLoading || (loading && !user) ? (
              <div className="flex min-h-[280px] items-center justify-center gap-2 text-sm text-muted">
                <LoaderCircle className="h-4 w-4 animate-spin" /> Checking your account…
              </div>
            ) : !user ? (
              <>
                <div className="flex gap-1 rounded-full border border-line bg-cream/40 p-1">
                  {(['login', 'register'] as const).map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => { setMode(item); setFormError(null); }}
                      className={cx(
                        'flex-1 rounded-full px-4 py-2 text-xs font-semibold capitalize transition',
                        mode === item ? 'bg-white text-forest shadow-sm' : 'text-muted hover:text-ink',
                      )}
                    >
                      {item === 'login' ? 'Sign in' : 'Create account'}
                    </button>
                  ))}
                </div>

                {mode === 'login' ? (
                  <form onSubmit={submitLogin} className="mt-6 space-y-4">
                    <div>
                      <h2 className="font-display text-2xl font-semibold">Welcome back</h2>
                      <p className="mt-1 text-xs text-muted">Use the email or mobile number on your Daily Basket account.</p>
                    </div>
                    <label className="block">
                      <span className="field-label">Email or mobile</span>
                      <input
                        required
                        autoComplete="username"
                        className="field"
                        value={loginForm.identifier}
                        onChange={(event) => setLoginForm({ ...loginForm, identifier: event.target.value })}
                        placeholder="you@shop.com"
                      />
                    </label>
                    <label className="block">
                      <span className="field-label">Password</span>
                      <input
                        required
                        type="password"
                        autoComplete="current-password"
                        className="field"
                        value={loginForm.password}
                        onChange={(event) => setLoginForm({ ...loginForm, password: event.target.value })}
                      />
                    </label>
                    {formError && <p className="rounded-xl bg-coral/10 px-3 py-2 text-xs text-coral">{formError}</p>}
                    <button type="submit" disabled={busy} className="btn-primary w-full">
                      {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                      Sign in to your shop
                    </button>
                  </form>
                ) : (
                  <form onSubmit={submitRegister} className="mt-6 space-y-4">
                    <div>
                      <h2 className="font-display text-2xl font-semibold">Create a shop owner account</h2>
                      <p className="mt-1 text-xs text-muted">Your customer account keeps working. This simply adds a shop.</p>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block sm:col-span-2">
                        <span className="field-label">Your name</span>
                        <input required className="field" value={registerForm.name} onChange={(event) => setRegisterForm({ ...registerForm, name: event.target.value })} placeholder="Asha Rao" />
                      </label>
                      <label className="block">
                        <span className="field-label">Email</span>
                        <input required type="email" className="field" value={registerForm.email} onChange={(event) => setRegisterForm({ ...registerForm, email: event.target.value })} placeholder="asha@shop.com" />
                      </label>
                      <label className="block">
                        <span className="field-label">Mobile (optional)</span>
                        <input className="field" value={registerForm.phone} onChange={(event) => setRegisterForm({ ...registerForm, phone: event.target.value })} placeholder="98765 43210" />
                      </label>
                      <label className="block sm:col-span-2">
                        <span className="field-label">Password</span>
                        <input required type="password" autoComplete="new-password" className="field" value={registerForm.password} onChange={(event) => setRegisterForm({ ...registerForm, password: event.target.value })} placeholder="At least 8 characters, with a number" />
                      </label>
                    </div>
                    {formError && <p className="rounded-xl bg-coral/10 px-3 py-2 text-xs text-coral">{formError}</p>}
                    <button type="submit" disabled={busy} className="btn-primary w-full">
                      {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <ShoppingBag className="h-4 w-4" />}
                      Create account and continue
                    </button>
                  </form>
                )}
              </>
            ) : hasBlockedShops ? (
              <div>
                <span className={cx('inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em]', suspended.length ? 'bg-coral/10 text-coral' : 'bg-amber-50 text-amber-700')}>
                  <Clock3 className="h-3.5 w-3.5" /> Shop access paused
                </span>
                <h2 className="mt-4 font-display text-2xl font-semibold">Your shop is not active yet</h2>
                <p className="mt-2 text-sm leading-6 text-muted">
                  Daily Basket has paused or is still reviewing this shop. Your product and order data is safe. Contact support if you need help restoring access.
                </p>
                <div className="mt-5 space-y-2">
                  {shops.map((shop) => (
                    <div key={shop.id} className="flex items-center justify-between rounded-xl border border-line bg-cream/30 px-3 py-2.5 text-xs">
                      <span className="font-semibold">{shop.name}</span>
                      <span className="uppercase tracking-wide text-muted">{shop.status}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-6 flex flex-wrap gap-2">
                  <button type="button" onClick={() => void refresh()} className="btn-outline btn-sm">Check again</button>
                  <button type="button" onClick={() => void signOut()} className="btn-ghost btn-sm"><LogOut className="h-4 w-4" /> Sign out</button>
                </div>
              </div>
            ) : (
              <form onSubmit={submitShop} className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="eyebrow">One last step</p>
                    <h2 className="mt-1 font-display text-2xl font-semibold">Open your shop</h2>
                    <p className="mt-1 text-xs leading-5 text-muted">This creates a new shop owned by {user.name || user.email}. You can edit it later.</p>
                  </div>
                  <button type="button" onClick={() => void signOut()} className="icon-btn shrink-0" aria-label="Sign out"><LogOut className="h-4 w-4" /></button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block sm:col-span-2">
                    <span className="field-label">Shop name</span>
                    <input required className="field" value={shopForm.name} onChange={(event) => setShopForm({ ...shopForm, name: event.target.value })} placeholder="Green Corner" />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="field-label">What do you sell?</span>
                    <textarea rows={2} className="field h-auto py-2.5" value={shopForm.description} onChange={(event) => setShopForm({ ...shopForm, description: event.target.value })} placeholder="A short introduction for customers." />
                  </label>
                  <label className="block">
                    <span className="field-label">Contact mobile</span>
                    <input className="field" value={shopForm.phone} onChange={(event) => setShopForm({ ...shopForm, phone: event.target.value })} placeholder="98765 43210" />
                  </label>
                  <label className="block">
                    <span className="field-label">Contact email</span>
                    <input type="email" className="field" value={shopForm.email} onChange={(event) => setShopForm({ ...shopForm, email: event.target.value })} placeholder="hello@shop.com" />
                  </label>
                  <label className="block">
                    <span className="field-label">Area</span>
                    <input required className="field" value={shopForm.area} onChange={(event) => setShopForm({ ...shopForm, area: event.target.value })} placeholder="Indiranagar" />
                  </label>
                  <label className="block">
                    <span className="field-label">City</span>
                    <input required className="field" value={shopForm.city} onChange={(event) => setShopForm({ ...shopForm, city: event.target.value })} placeholder="Bengaluru" />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="field-label">Shop address</span>
                    <input required className="field" value={shopForm.address} onChange={(event) => setShopForm({ ...shopForm, address: event.target.value })} placeholder="Street, landmark, building" />
                  </label>
                  <label className="block">
                    <span className="field-label">Pincode</span>
                    <input required inputMode="numeric" maxLength={6} className="field" value={shopForm.pincode} onChange={(event) => setShopForm({ ...shopForm, pincode: event.target.value.replace(/\D/g, '').slice(0, 6) })} placeholder="560038" />
                  </label>
                  <label className="block">
                    <span className="field-label">Opening hours</span>
                    <input className="field" value={shopForm.openingHours} onChange={(event) => setShopForm({ ...shopForm, openingHours: event.target.value })} placeholder="8 am - 9 pm" />
                  </label>
                </div>

                {formError && <p className="rounded-xl bg-coral/10 px-3 py-2 text-xs text-coral">{formError}</p>}
                {error && !formError && <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-700">{error}</p>}
                <button type="submit" disabled={busy} className="btn-primary w-full">
                  {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Store className="h-4 w-4" />}
                  Create my shop
                </button>
                <p className="text-center text-[10px] text-muted">You can switch back to shopping at any time.</p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
