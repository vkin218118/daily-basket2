import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Clock3, MapPin, Store, Truck } from 'lucide-react';
import { stores } from '../data';
import { cx } from '../lib/format';
import { useShop } from '../store/ShopContext';
import { Modal } from './Modal';

export function LocationModal() {
  const {
    locationOpen,
    setLocationOpen,
    mode,
    storeId,
    deliveryPincode,
    chooseDelivery,
    choosePickup,
  } = useShop();
  const [tab, setTab] = useState<'delivery' | 'pickup'>('delivery');
  const [pincode, setPincode] = useState(deliveryPincode);
  const [pickupId, setPickupId] = useState(storeId ?? stores[0].id);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!locationOpen) return;
    setTab(mode ?? 'delivery');
    setPincode(deliveryPincode);
    setPickupId(storeId ?? stores[0].id);
    setError('');
  }, [deliveryPincode, locationOpen, mode, storeId]);

  const checkDelivery = (event: FormEvent) => {
    event.preventDefault();
    if (!/^\d{6}$/.test(pincode)) {
      setError('Enter a valid 6-digit pincode.');
      return;
    }
    if (!chooseDelivery(pincode)) {
      setError('We do not deliver to that pincode yet. Try pickup instead.');
      return;
    }
    setError('');
  };

  return (
    <Modal open={locationOpen} onClose={() => setLocationOpen(false)} label="Choose delivery area or pickup store" className="sm:max-w-2xl">
      <div className="border-b border-line bg-cream/55 px-6 pb-5 pt-7">
        <p className="eyebrow">Your store</p>
        <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight">How would you like to shop?</h2>
        <p className="mt-1 text-sm leading-6 text-muted">Prices and stock are shared across the demo; the fee and slots change with your mode.</p>
      </div>

      <div className="p-5 sm:p-6">
        <div className="mb-5 grid grid-cols-2 gap-2 rounded-2xl bg-cream/60 p-1.5">
          <button
            type="button"
            onClick={() => {
              setTab('delivery');
              setError('');
            }}
            className={cx(
              'flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition',
              tab === 'delivery' ? 'bg-white text-forest shadow-lift' : 'text-muted hover:text-ink',
            )}
          >
            <Truck className="h-4 w-4" />
            Delivery
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('pickup');
              setError('');
            }}
            className={cx(
              'flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition',
              tab === 'pickup' ? 'bg-white text-forest shadow-lift' : 'text-muted hover:text-ink',
            )}
          >
            <Store className="h-4 w-4" />
            Pickup
          </button>
        </div>

        {tab === 'delivery' ? (
          <div>
            <form onSubmit={checkDelivery}>
              <label htmlFor="pincode" className="field-label">
                Delivery pincode
              </label>
              <div className="flex gap-2">
                <input
                  id="pincode"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  value={pincode}
                  onChange={(event) => {
                    setPincode(event.target.value.replace(/\D/g, '').slice(0, 6));
                    setError('');
                  }}
                  placeholder="e.g. 560038"
                  className="field flex-1"
                />
                <button type="submit" className="btn-primary shrink-0">
                  Check
                </button>
              </div>
              {error && <p className="field-error" role="alert">{error}</p>}
            </form>

            <p className="mb-2 mt-5 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">Try a demo neighbourhood</p>
            <div className="flex flex-wrap gap-2">
              {stores.map((store) => (
                <button
                  key={store.id}
                  type="button"
                  onClick={() => {
                    setPincode(store.pincode);
                    setError('');
                    chooseDelivery(store.pincode);
                  }}
                  className="chip"
                >
                  <MapPin className="h-3 w-3" />
                  {store.area} · {store.pincode}
                </button>
              ))}
            </div>

            <div className="mt-6 flex gap-3 rounded-2xl border border-line/80 bg-white p-4">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-lime text-deep">
                <Clock3 className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">Same-day slots, seven days a week</p>
                <p className="mt-1 text-xs leading-5 text-muted">Free delivery over ₹499. Below that, a ₹39 fee applies. Pickup is always free.</p>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <div className="max-h-[330px] space-y-2 overflow-y-auto pr-1">
              {stores.map((store) => {
                const active = pickupId === store.id;
                return (
                  <button
                    key={store.id}
                    type="button"
                    onClick={() => setPickupId(store.id)}
                    className={cx(
                      'flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition',
                      active ? 'border-forest bg-forest/[0.045]' : 'border-line bg-white hover:border-forest/30',
                    )}
                  >
                    <span className={cx('mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full', active ? 'bg-forest text-paper' : 'bg-cream text-forest')}>
                      {active ? <CheckCircle2 className="h-4 w-4" /> : <Store className="h-4 w-4" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="text-sm font-semibold text-ink">{store.name}</span>
                        <span className="text-[10px] font-medium text-muted">{store.distanceKm} km away</span>
                      </span>
                      <span className="mt-1 block text-xs leading-5 text-muted">
                        {store.address} · {store.pincode}
                      </span>
                      <span className="mt-1.5 block text-[11px] font-medium text-forest">{store.slots[0]} · Free pickup</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <button type="button" onClick={() => choosePickup(pickupId)} className="btn-primary mt-4 w-full">
              Set pickup store
            </button>
            <p className="mt-2 text-center text-[11px] text-muted">Bring your order number and phone. We hold pickup orders for 2 hours.</p>
          </div>
        )}
      </div>
    </Modal>
  );
}
