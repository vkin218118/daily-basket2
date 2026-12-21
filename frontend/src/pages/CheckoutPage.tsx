import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Banknote,
  CheckCircle2,
  CreditCard,
  Landmark,
  LockKeyhole,
  MapPin,
  Plus,
  ShieldCheck,
  ShoppingBasket,
  Smartphone,
  Store,
  Tag,
  Truck,
  UserRound,
} from 'lucide-react';
import { deliverySlots, pickupSlots, productById } from '../data';
import type { Address, PaymentMethod } from '../types';
import { cx, formatPrice, maskPhone } from '../lib/format';
import { AddressForm } from '../components/AddressForm';
import { ProductArt } from '../components/ProductArt';
import { EmptyState } from '../components/EmptyState';
import { useShop } from '../store/ShopContext';

const paymentOptions: { value: PaymentMethod; label: string; note: string; icon: typeof Smartphone }[] = [
  { value: 'upi', label: 'UPI', note: 'Pay by any UPI app', icon: Smartphone },
  { value: 'card', label: 'Card', note: 'Credit or debit card', icon: CreditCard },
  { value: 'netbanking', label: 'Net banking', note: 'All major banks', icon: Landmark },
  { value: 'cod', label: 'Cash on delivery', note: 'Pay when it arrives', icon: Banknote },
];

export function CheckoutPage() {
  const {
    cart,
    totals,
    user,
    mode,
    storeId,
    selectedStore,
    selectedAddress,
    addresses,
    deliveryPincode,
    couponCode,
    setAuthOpen,
    setLocationOpen,
    addAddress,
    setDefaultAddress,
    applyCoupon,
    removeCoupon,
    placeOrder,
    notify,
  } = useShop();
  const navigate = useNavigate();
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [slot, setSlot] = useState(deliverySlots[0]);
  const [payment, setPayment] = useState<PaymentMethod>('upi');
  const [upiId, setUpiId] = useState('demo@daily');
  const [accepted, setAccepted] = useState(false);
  const [code, setCode] = useState('');
  const [couponMessage, setCouponMessage] = useState('');
  const [placing, setPlacing] = useState(false);

  const slots = mode === 'pickup' ? selectedStore?.slots ?? pickupSlots : deliverySlots;

  useEffect(() => {
    setSlot(mode === 'pickup' ? selectedStore?.slots[0] ?? pickupSlots[0] : deliverySlots[0]);
  }, [mode, selectedStore]);

  if (cart.length === 0) {
    return (
      <div className="container-page py-12">
        <EmptyState
          icon={ShoppingBasket}
          title="There is nothing to check out yet"
          body="Add a few useful things to your basket, then come back here to choose a slot and payment method."
          headingLevel="h1"
          action={<Link to="/categories" className="btn-primary">Start shopping</Link>}
        />
      </div>
    );
  }

  const saveAddress = async (address: Omit<Address, 'id'>) => {
    const id = await addAddress({ ...address, isDefault: addresses.length === 0 });
    if (id) setShowAddressForm(false);
  };

  const submitCoupon = async (event: FormEvent) => {
    event.preventDefault();
    const result = await applyCoupon(code);
    setCouponMessage(result.message);
    if (result.ok) {
      setCode('');
      notify(result.message, 'success');
    } else {
      notify(result.message, 'error');
    }
  };

  const placeDemoOrder = async () => {
    if (!user) {
      setAuthOpen(true);
      notify('Sign in to place your order', 'info');
      return;
    }
    if (!mode || !storeId) {
      setLocationOpen(true);
      notify('Choose delivery or pickup first', 'info');
      return;
    }
    if (mode === 'delivery' && !selectedAddress) {
      setShowAddressForm(true);
      notify('Add a delivery address to continue', 'info');
      return;
    }
    if (!accepted) {
      notify('Please accept the terms', 'error');
      return;
    }

    setPlacing(true);
    try {
      const order = await placeOrder({ slot, paymentMethod: payment });
      if (order) {
        navigate(`/order/${order.id}`, { state: { fresh: true } });
      } else {
        notify('Something is missing. Check your details and try again.', 'error');
      }
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="container-page py-7 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Checkout</p>
          <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight">Almost at the door.</h1>
        </div>
        <div className="hidden items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted sm:flex">
          <Link to="/cart" className="text-forest">Basket</Link>
          <span>→</span>
          <span className="text-ink">Details</span>
          <span>→</span>
          <span>Payment</span>
        </div>
      </div>

      <div className={cx('mt-5 flex flex-wrap items-center gap-3 rounded-2xl border px-4 py-3', user ? 'border-line bg-white' : 'border-forest/20 bg-[#f7faef]')}>
        <span className="grid h-8 w-8 place-items-center rounded-full bg-cream text-forest">
          <UserRound className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-muted">Contact</p>
          <p className="truncate text-sm font-medium">
            {user
              ? `${user.phone ? `+91 ${maskPhone(user.phone)}` : user.email || 'Daily Basket account'}${user.name ? ` · ${user.name}` : ''}`
              : 'Sign in to keep your order in one place'}
          </p>
        </div>
        <button type="button" onClick={() => (user ? navigate('/account') : setAuthOpen(true))} className="text-xs font-semibold text-forest">
          {user ? 'Edit' : 'Sign in'}
        </button>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_380px] lg:items-start">
        <div className="space-y-4">
          <section className="rounded-3xl border border-line bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-cream text-forest">
                  {mode === 'pickup' ? <Store className="h-4 w-4" /> : <Truck className="h-4 w-4" />}
                </span>
                <div>
                  <h2 className="font-display text-xl font-semibold">How you will get it</h2>
                  <p className="mt-0.5 text-[11px] text-muted">You can switch until the order is placed.</p>
                </div>
              </div>
              <button type="button" onClick={() => setLocationOpen(true)} className="text-xs font-semibold text-forest">Change</button>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <div className={cx('rounded-2xl border p-4', mode === 'delivery' ? 'border-forest bg-forest/[0.04]' : 'border-line')}>
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-forest" />
                  <p className="text-sm font-semibold">Delivery</p>
                </div>
                <p className="mt-1.5 text-xs leading-5 text-muted">
                  {mode === 'delivery' ? `To ${deliveryPincode} · free over ₹499` : 'Choose a serviceable pincode'}
                </p>
              </div>
              <div className={cx('rounded-2xl border p-4', mode === 'pickup' ? 'border-forest bg-forest/[0.04]' : 'border-line')}>
                <div className="flex items-center gap-2">
                  <Store className="h-4 w-4 text-forest" />
                  <p className="text-sm font-semibold">Pickup</p>
                </div>
                <p className="mt-1.5 text-xs leading-5 text-muted">
                  {mode === 'pickup' && selectedStore ? `${selectedStore.area} · ready in 30 min` : 'Free from a neighbourhood store'}
                </p>
              </div>
            </div>

            {mode === 'pickup' && selectedStore && (
              <div className="mt-3 flex items-start gap-2 rounded-xl bg-cream/60 px-3 py-2.5 text-[11px] leading-5 text-muted">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" />
                {selectedStore.address}
              </div>
            )}
          </section>

          <section className="rounded-3xl border border-line bg-white p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-cream text-forest">
                  <MapPin className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-display text-xl font-semibold">{mode === 'pickup' ? 'Pickup person' : 'Delivery address'}</h2>
                  <p className="mt-0.5 text-[11px] text-muted">{mode === 'pickup' ? 'Optional details for collection' : 'Where we should bring the basket'}</p>
                </div>
              </div>
              {mode === 'delivery' && (
                <button type="button" onClick={() => setShowAddressForm(true)} className="inline-flex items-center gap-1 text-xs font-semibold text-forest">
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              )}
            </div>

            {mode === 'delivery' ? (
              <div className="mt-4 space-y-2">
                {addresses.map((address) => {
                  const active = selectedAddress?.id === address.id;
                  return (
                    <button
                      key={address.id}
                      type="button"
                      onClick={() => setDefaultAddress(address.id)}
                      className={cx('flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition', active ? 'border-forest bg-forest/[0.04]' : 'border-line hover:border-forest/30')}
                    >
                      <span className={cx('mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border', active ? 'border-forest bg-forest text-paper' : 'border-line')}>
                        {active && <CheckCircle2 className="h-3 w-3" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold">{address.label}</span>
                          <span className="text-[10px] text-muted">{address.recipient} · {address.phone}</span>
                          {address.isDefault && <span className="rounded-full bg-lime px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-deep">Default</span>}
                        </span>
                        <span className="mt-1 block text-xs leading-5 text-muted">
                          {address.line1}{address.line2 ? `, ${address.line2}` : ''}, {address.city}, {address.state} {address.pincode}
                        </span>
                      </span>
                    </button>
                  );
                })}

                {showAddressForm ? (
                  <div className="rounded-2xl border border-line bg-cream/30 p-4">
                    <p className="mb-3 text-sm font-semibold">New delivery address</p>
                    <AddressForm
                      defaultName={user?.name}
                      defaultPhone={user?.phone}
                      onSubmit={saveAddress}
                      onCancel={() => setShowAddressForm(false)}
                    />
                  </div>
                ) : addresses.length === 0 ? (
                  <button type="button" onClick={() => setShowAddressForm(true)} className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-forest/30 bg-[#f7faef] px-4 py-5 text-sm font-semibold text-forest">
                    <Plus className="h-4 w-4" />
                    Add your first address
                  </button>
                ) : null}
              </div>
            ) : (
              <div className="mt-4 rounded-2xl bg-cream/60 p-4">
                <p className="text-sm font-semibold">Just bring yourself and your phone.</p>
                <p className="mt-1 text-xs leading-5 text-muted">We hold pickup orders for two hours after the slot begins. Your order number is all you need.</p>
              </div>
            )}
          </section>

          <section className="rounded-3xl border border-line bg-white p-5">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-cream text-forest">
                <Truck className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-display text-xl font-semibold">Choose a slot</h2>
                <p className="mt-0.5 text-[11px] text-muted">{mode === 'pickup' ? 'Collect when it suits you.' : 'Same-day options where available.'}</p>
              </div>
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {slots.map((entry) => (
                <button
                  key={entry}
                  type="button"
                  onClick={() => setSlot(entry)}
                  className={cx('flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-left text-xs font-medium transition', slot === entry ? 'border-forest bg-forest/[0.04] text-forest' : 'border-line text-ink/70 hover:border-forest/30')}
                >
                  <span className={cx('grid h-4 w-4 shrink-0 place-items-center rounded-full border', slot === entry ? 'border-forest bg-forest text-paper' : 'border-line')}>
                    {slot === entry && <span className="h-1 w-1 rounded-full bg-paper" />}
                  </span>
                  {entry}
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-line bg-white p-5">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-cream text-forest">
                <LockKeyhole className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-display text-xl font-semibold">Payment</h2>
                <p className="mt-0.5 text-[11px] text-muted">All payment methods are simulated.</p>
              </div>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {paymentOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setPayment(option.value)}
                  className={cx('flex items-start gap-3 rounded-2xl border p-3.5 text-left transition', payment === option.value ? 'border-forest bg-forest/[0.04]' : 'border-line hover:border-forest/30')}
                >
                  <option.icon className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold">{option.label}</span>
                    <span className="mt-0.5 block text-[11px] text-muted">{option.note}</span>
                  </span>
                  <span className={cx('mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border', payment === option.value ? 'border-forest bg-forest text-paper' : 'border-line')}>
                    {payment === option.value && <CheckCircle2 className="h-2.5 w-2.5" />}
                  </span>
                </button>
              ))}
            </div>

            {payment === 'upi' && (
              <div className="mt-3 rounded-2xl bg-cream/55 p-4">
                <label htmlFor="upi-id" className="field-label">UPI ID (demo)</label>
                <input id="upi-id" value={upiId} onChange={(event) => setUpiId(event.target.value)} className="field" placeholder="name@bank" />
                <p className="mt-1.5 text-[10px] text-muted">No payment request will be sent. Use this field to see the flow.</p>
              </div>
            )}
            {payment === 'card' && (
              <div className="mt-3 flex items-center gap-3 rounded-2xl bg-cream/55 p-4 text-xs leading-5 text-muted">
                <LockKeyhole className="h-5 w-5 shrink-0 text-forest" />
                Card details are intentionally not collected. In a real store, this step would use a secure payment provider.
              </div>
            )}
            {payment === 'netbanking' && (
              <div className="mt-3 rounded-2xl bg-cream/55 p-4 text-xs leading-5 text-muted">
                A bank picker would appear here. In this demo, choosing net banking is enough to continue.
              </div>
            )}
            {payment === 'cod' && (
              <div className="mt-3 rounded-2xl bg-cream/55 p-4 text-xs leading-5 text-muted">
                Pay the rider in cash when your order arrives. In a real store, cash on delivery may have an order-value limit.
              </div>
            )}

            <div className="mt-4 flex items-start gap-2 text-[11px] leading-5 text-muted">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
              Demo checkout — no card, UPI or banking details are transmitted or stored beyond this browser.
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-32">
          <div className="rounded-3xl border border-line bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold">In this basket</h2>
              <Link to="/cart" className="text-[11px] font-semibold text-forest">Edit</Link>
            </div>

            <div className="no-scrollbar mt-4 max-h-[240px] space-y-3 overflow-y-auto pr-1">
              {cart.map((item) => {
                const product = productById(item.productId);
                if (!product) return null;
                return (
                  <div key={item.productId} className="flex items-center gap-3">
                    <ProductArt icon={product.icon} tone={product.tone} size="sm" className="h-11 w-11 shrink-0 rounded-xl" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium">{product.name}</p>
                      <p className="text-[10px] text-muted">{item.qty} × {formatPrice(product.price)}</p>
                    </div>
                    <p className="text-xs font-semibold">{formatPrice(product.price * item.qty)}</p>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 border-t border-line pt-3">
              {couponCode ? (
                <div className="flex items-center justify-between gap-2 rounded-xl bg-[#f5f9ee] px-3 py-2 text-[11px]">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-forest"><Tag className="h-3 w-3" />{couponCode}</span>
                  <button type="button" onClick={() => { removeCoupon(); setCouponMessage(''); }} className="font-semibold text-coral">Remove</button>
                </div>
              ) : (
                <form onSubmit={submitCoupon} className="flex gap-2">
                  <input value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} placeholder="Demo coupon code" aria-label="Coupon code" className="field h-9 min-w-0 flex-1 !text-xs" />
                  <button type="submit" disabled={!code.trim()} className="btn-outline btn-sm shrink-0">Apply</button>
                </form>
              )}
              {couponMessage && !couponCode && <p className="mt-1.5 text-[10px] text-coral">{couponMessage}</p>}
            </div>

            <div className="mt-4 space-y-2 border-t border-line pt-3 text-xs">
              <div className="flex justify-between"><span className="text-muted">Subtotal</span><span className="font-medium">{formatPrice(totals.subtotal)}</span></div>
              {totals.discount > 0 && <div className="flex justify-between text-forest"><span>Coupon</span><span>− {formatPrice(totals.discount)}</span></div>}
              <div className="flex justify-between"><span className="text-muted">{mode === 'pickup' ? 'Pickup' : 'Delivery'}</span><span className="font-medium">{!mode ? 'Select mode' : totals.deliveryFee === 0 ? 'Free' : formatPrice(totals.deliveryFee)}</span></div>
              <div className="flex justify-between"><span className="text-muted">Handling</span><span className="font-medium">{formatPrice(totals.handlingFee)}</span></div>
              <div className="flex items-end justify-between border-t border-line pt-3 text-sm font-semibold">
                <span>Total</span>
                <span className="font-display text-2xl">{formatPrice(totals.total)}</span>
              </div>
            </div>

            <label className="mt-4 flex cursor-pointer items-start gap-2 text-[10px] leading-4 text-muted">
              <input type="checkbox" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#1e5b46]" />
              <span>I understand this is a demo checkout and no real payment will be taken.</span>
            </label>

            <button type="button" onClick={placeDemoOrder} className="btn-primary mt-4 w-full" disabled={!mode || placing}>
              {placing ? 'Placing order…' : user ? 'Place order' : 'Sign in to place order'}
              <ArrowRight className="h-4 w-4" />
            </button>
            {!mode && <p className="mt-2 text-center text-[10px] text-coral">Choose delivery or pickup to continue.</p>}

            <div className="mt-3 flex items-center justify-center gap-3 text-[9px] text-muted">
              <span className="inline-flex items-center gap-1"><ShieldCheck className="h-3 w-3 text-forest" />Secure demo</span>
              <span className="inline-flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-forest" />No real charge</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
