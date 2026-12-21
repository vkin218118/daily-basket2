import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { LockKeyhole, ShieldCheck, ShoppingBasket } from 'lucide-react';
import { ApiError } from '../lib/api';
import { isValidPhone } from '../lib/format';
import { useShop } from '../store/ShopContext';
import { Modal } from './Modal';

type Mode = 'login' | 'register';

export function AuthModal() {
  const { authOpen, setAuthOpen, login, register } = useShop();
  const [mode, setMode] = useState<Mode>('login');
  const [identifier, setIdentifier] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [agreed, setAgreed] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!authOpen) {
      setMode('login');
      setIdentifier('');
      setName('');
      setEmail('');
      setPhone('');
      setPassword('');
      setError('');
      setBusy(false);
    }
  }, [authOpen]);

  const switchMode = (next: Mode) => {
    setMode(next);
    setError('');
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!agreed) {
      setError('Please accept the terms to continue.');
      return;
    }

    if (mode === 'login') {
      if (!identifier.trim() || !password) {
        setError('Enter your email or mobile number and password.');
        return;
      }
    } else {
      if (name.trim().length < 2) {
        setError('Enter your full name.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
        setError('Enter a valid email address.');
        return;
      }
      if (phone && !isValidPhone(phone)) {
        setError('Enter a valid 10-digit Indian mobile number.');
        return;
      }
      if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
        setError('Use at least 8 characters with one letter and one number.');
        return;
      }
    }

    setError('');
    setBusy(true);
    try {
      if (mode === 'login') {
        await login(identifier.trim(), password);
      } else {
        await register({
          name: name.trim(),
          email: email.trim(),
          phone: phone || undefined,
          password,
        });
      }
      setAuthOpen(false);
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={authOpen} onClose={() => setAuthOpen(false)} label="Sign in to Daily Basket" className="sm:max-w-[430px]">
      <div className="bg-deep px-6 pb-7 pt-8 text-paper">
        <span className="mb-5 inline-grid h-11 w-11 place-items-center rounded-2xl bg-lime text-deep">
          <ShoppingBasket className="h-5 w-5" />
        </span>
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-lime">Daily Basket account</p>
        <h2 className="mt-2 font-display text-[1.7rem] font-semibold leading-tight">
          {mode === 'login' ? 'Save your basket, save your time.' : 'A small account for the everyday.'}
        </h2>
        <p className="mt-2 text-sm leading-6 text-paper/65">
          {mode === 'login'
            ? 'Sign in with your email or mobile number to keep addresses, favourites and order history in one place.'
            : 'Create an account to keep your basket, addresses and order history together.'}
        </p>
      </div>

      <div className="p-6">
        <form onSubmit={submit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label htmlFor="auth-name" className="field-label">
                Full name
              </label>
              <input
                id="auth-name"
                type="text"
                autoComplete="name"
                autoFocus
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setError('');
                }}
                placeholder="Name at the door"
                className="field"
              />
            </div>
          )}

          {mode === 'login' ? (
            <div>
              <label htmlFor="auth-identifier" className="field-label">
                Email or mobile number
              </label>
              <input
                id="auth-identifier"
                type="text"
                autoComplete="username"
                autoFocus
                value={identifier}
                onChange={(event) => {
                  setIdentifier(event.target.value);
                  setError('');
                }}
                placeholder="you@example.com or 98765 43210"
                className="field"
              />
            </div>
          ) : (
            <div>
              <label htmlFor="auth-email" className="field-label">
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError('');
                }}
                placeholder="you@example.com"
                className="field"
              />
            </div>
          )}

          {mode === 'register' && (
            <div>
              <label htmlFor="auth-phone" className="field-label">
                Mobile number <span className="normal-case tracking-normal text-muted/70">(optional)</span>
              </label>
              <div className="flex h-12 items-center overflow-hidden rounded-xl border border-line bg-white focus-within:border-forest/50 focus-within:ring-2 focus-within:ring-forest/10">
                <span className="grid h-full place-items-center border-r border-line px-3.5 text-sm font-semibold text-muted">+91</span>
                <input
                  id="auth-phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  value={phone}
                  onChange={(event) => {
                    setPhone(event.target.value.replace(/\D/g, '').slice(0, 10));
                    setError('');
                  }}
                  placeholder="98765 43210"
                  className="h-full min-w-0 flex-1 bg-transparent px-3.5 text-sm font-medium tracking-wide placeholder:text-muted/50 focus:outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="auth-password" className="field-label">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setError('');
              }}
              placeholder={mode === 'login' ? 'Your password' : 'At least 8 characters'}
              className="field"
            />
            {mode === 'register' && (
              <p className="mt-1.5 text-[10px] text-muted">Use at least 8 characters with one letter and one number.</p>
            )}
          </div>

          <label className="flex items-start gap-2.5 text-[11px] leading-5 text-muted">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(event) => setAgreed(event.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-[#1e5b46]"
            />
            <span>
              I agree to the{' '}
              <Link to="/terms" onClick={() => setAuthOpen(false)} className="font-semibold text-forest underline underline-offset-2">
                Terms
              </Link>{' '}
              and{' '}
              <Link to="/privacy" onClick={() => setAuthOpen(false)} className="font-semibold text-forest underline underline-offset-2">
                Privacy Policy
              </Link>
              .
            </span>
          </label>

          {error && <p className="field-error" role="alert">{error}</p>}

          <button type="submit" className="btn-primary w-full" disabled={busy}>
            {busy
              ? mode === 'login' ? 'Signing in…' : 'Creating account…'
              : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>

          <div className="flex items-start gap-2 rounded-xl bg-cream/60 p-3 text-[11px] leading-5 text-muted">
            <LockKeyhole className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" />
            Passwords are hashed and stored securely on the Daily Basket server.
          </div>

          <div className="flex items-center justify-between gap-3 pt-1 text-[11px] text-muted">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-forest" />
              Secure sign-in
            </span>
            <button
              type="button"
              onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
              className="font-semibold text-forest underline underline-offset-2"
            >
              {mode === 'login' ? 'New here? Create an account' : 'Already have an account? Sign in'}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
