import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  MapPin,
  Navigation,
  Store as StoreIcon,
  Truck,
} from 'lucide-react';
import { serviceablePincodes, stores } from '../data';
import { cx } from '../lib/format';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { useShop } from '../store/ShopContext';

const cities = ['All cities', 'Bengaluru', 'Chennai', 'Hyderabad'];

export function StoresPage() {
  const { choosePickup, chooseDelivery, selectedStore, mode, setLocationOpen, notify } = useShop();
  const [city, setCity] = useState('All cities');
  const [pincode, setPincode] = useState('');
  const [checkResult, setCheckResult] = useState<'available' | 'unavailable' | null>(null);

  const filtered = useMemo(
    () => stores.filter((store) => city === 'All cities' || store.city === city),
    [city],
  );
  const matchedStore = stores.find((store) => store.pincode === pincode);

  const check = (event: FormEvent) => {
    event.preventDefault();
    if (!/^\d{6}$/.test(pincode)) {
      notify('Enter a valid 6-digit pincode', 'error');
      setCheckResult(null);
      return;
    }
    setCheckResult(serviceablePincodes.includes(pincode) ? 'available' : 'unavailable');
  };

  return (
    <div className="container-page py-7 sm:py-10">
      <Breadcrumbs items={[{ label: 'Stores' }]} />

      <div className="relative overflow-hidden rounded-[2rem] bg-cream px-6 py-9 sm:px-10 sm:py-12">
        <div className="paper-grain absolute inset-0 opacity-60" />
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full border-[38px] border-forest/[0.04]" />
        <div className="relative grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="eyebrow">Store locator</p>
            <h1 className="mt-2 max-w-xl font-display text-4xl font-semibold leading-[1.02] tracking-tight sm:text-5xl">
              Six stores. A short walk or a short drive.
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-6 text-muted">
              Pick up for free, usually in 30 minutes. Or check whether we deliver around a store. All locations and distances are fictional demo data.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <button type="button" onClick={() => setLocationOpen(true)} className="btn-primary">
                <Navigation className="h-4 w-4" />
                Use my area
              </button>
              <Link to="/help" className="btn-outline bg-white/50">Pickup questions</Link>
            </div>
          </div>

          <form onSubmit={check} className="rounded-3xl border border-white/70 bg-white/75 p-5 backdrop-blur">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">Delivery checker</p>
            <p className="mt-1 font-display text-xl font-semibold">Is my pincode covered?</p>
            <div className="mt-3 flex gap-2">
              <input
                value={pincode}
                onChange={(event) => {
                  setPincode(event.target.value.replace(/\D/g, '').slice(0, 6));
                  setCheckResult(null);
                }}
                inputMode="numeric"
                placeholder="560038"
                aria-label="Delivery pincode"
                className="field min-w-0 flex-1 bg-white"
              />
              <button type="submit" className="btn-primary shrink-0">Check</button>
            </div>
            {checkResult === 'available' && matchedStore && (
              <div className="mt-3 rounded-2xl bg-[#eef6df] p-3">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-forest">
                  <CheckCircle2 className="h-4 w-4" />
                  Yes — {matchedStore.area} covers this pincode.
                </p>
                <p className="mt-1 text-[11px] text-muted">Free over ₹499 · same-day slots.</p>
                <button type="button" onClick={() => chooseDelivery(pincode)} className="mt-2 text-[11px] font-semibold text-forest underline underline-offset-2">
                  Use delivery to {pincode}
                </button>
              </div>
            )}
            {checkResult === 'unavailable' && (
              <div className="mt-3 rounded-2xl bg-coral/5 p-3">
                <p className="text-xs font-semibold text-coral">Not yet in this demo.</p>
                <p className="mt-1 text-[11px] leading-5 text-muted">Try one of the sample pincodes below, or choose pickup from any store.</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {stores.slice(0, 3).map((store) => (
                    <button key={store.id} type="button" onClick={() => setPincode(store.pincode)} className="chip !px-2 !py-1 text-[10px]">
                      {store.pincode}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </form>
        </div>
      </div>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {cities.map((entry) => (
            <button key={entry} type="button" onClick={() => setCity(entry)} className={cx('chip', city === entry && 'chip-active')}>
              {entry}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-muted">{filtered.length} stores</p>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-2">
        {filtered.map((store) => {
          const active = mode === 'pickup' && selectedStore?.id === store.id;
          return (
            <article key={store.id} className={cx('rounded-3xl border bg-white p-5 transition', active ? 'border-forest shadow-lift' : 'border-line hover:border-forest/25')}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className={cx('grid h-11 w-11 shrink-0 place-items-center rounded-2xl', active ? 'bg-forest text-paper' : 'bg-cream text-forest')}>
                    <StoreIcon className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="font-display text-xl font-semibold leading-tight">{store.area}</h2>
                    <p className="mt-0.5 text-[11px] text-muted">{store.city} · {store.distanceKm} km away</p>
                  </div>
                </div>
                {active && <span className="rounded-full bg-lime px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-deep">Your pickup</span>}
              </div>

              <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-muted">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" />
                {store.address} · {store.pincode}
              </p>
              <p className="mt-2 flex items-center gap-2 text-xs text-muted">
                <Clock3 className="h-3.5 w-3.5 text-forest" />
                Open until 10 pm · pickup in 30 min
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {store.slots.map((slot) => (
                  <span key={slot} className="rounded-full bg-cream/70 px-2.5 py-1 text-[10px] font-medium text-ink/60">{slot}</span>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line/70 pt-4">
                <button type="button" onClick={() => choosePickup(store.id)} className={cx('btn-sm', active ? 'btn-secondary' : 'btn-primary')}>
                  {active ? 'Pickup selected' : 'Pick up here'}
                </button>
                <button type="button" onClick={() => chooseDelivery(store.pincode)} className="btn-outline btn-sm">
                  <Truck className="h-3.5 w-3.5" />
                  Deliver to {store.pincode}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-10 grid gap-3 rounded-3xl bg-deep p-6 text-paper sm:grid-cols-[1fr_auto] sm:items-center sm:p-8">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-lime">A useful default</p>
          <h2 className="mt-2 font-display text-2xl font-semibold">Pickup is free, and your basket stays put.</h2>
          <p className="mt-1.5 max-w-xl text-xs leading-5 text-paper/55">Switch between delivery and pickup in the header at any time. Slots and fees update; the items you chose do not move.</p>
        </div>
        <Link to="/categories" className="btn-secondary shrink-0">
          Start a basket
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
