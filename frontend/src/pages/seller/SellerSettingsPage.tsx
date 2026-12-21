import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Bell,
  BellRing,
  Camera,
  Check,
  ImagePlus,
  LoaderCircle,
  MapPin,
  Play,
  Save,
  ShieldCheck,
  Store,
  Volume2,
} from 'lucide-react';
import { api, ApiError, resolveMediaUrl } from '../../lib/api';
import { cx } from '../../lib/format';
import { useSeller } from '../../store/SellerContext';
import { useShop } from '../../store/ShopContext';
import type { AlertSound, SellerShop } from '../../types';

const soundOptions: Array<{ value: AlertSound; label: string; hint: string }> = [
  { value: 'chime', label: 'Chime', hint: 'Soft two-note rise' },
  { value: 'bell', label: 'Bell', hint: 'Clear single ring' },
  { value: 'pop', label: 'Pop', hint: 'Short, subtle blip' },
  { value: 'alert', label: 'Alert', hint: 'Urgent triple tone' },
];

const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

export function SellerSettingsPage() {
  const {
    shopId,
    activeShops,
    preferences,
    permission,
    audioReady,
    updatePreferences,
    previewSound,
    requestNotificationPermission,
    refresh,
  } = useSeller();
  const { notify } = useShop();
  const shop: SellerShop | undefined = activeShops.find((entry) => entry.id === shopId) || activeShops[0];
  const logoRef = useRef<HTMLInputElement | null>(null);
  const coverRef = useRef<HTMLInputElement | null>(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    phone: '',
    email: '',
    area: '',
    city: '',
    address: '',
    pincode: '',
    openingHours: '',
    logoUrl: '',
    coverUrl: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState<'logo' | 'cover' | null>(null);

  useEffect(() => {
    if (!shop) return;
    setForm({
      name: shop.name || '',
      description: shop.description || '',
      phone: shop.phone || '',
      email: shop.email || '',
      area: shop.area || '',
      city: shop.city || '',
      address: shop.address || '',
      pincode: shop.pincode || '',
      openingHours: shop.openingHours || '',
      logoUrl: shop.logoUrl || '',
      coverUrl: shop.coverUrl || '',
    });
  }, [shop]);

  const saveShop = async (event: FormEvent) => {
    event.preventDefault();
    if (!shop) return;
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      await api.seller.updateShop(shop.id, {
        name: form.name.trim(),
        description: form.description.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        area: form.area.trim(),
        city: form.city.trim(),
        address: form.address.trim(),
        pincode: form.pincode.trim(),
        openingHours: form.openingHours.trim(),
        logoUrl: form.logoUrl,
        coverUrl: form.coverUrl,
      });
      setSaved(true);
      notify('Shop details saved', 'success');
      await refresh();
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Could not save shop details');
    } finally {
      setSaving(false);
    }
  };

  const upload = async (kind: 'logo' | 'cover', file: File | undefined) => {
    if (!file) return;
    if (!allowedTypes.includes(file.type)) {
      notify('Choose a JPEG, PNG or WebP image.', 'error');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      notify('That image is larger than 3 MB.', 'error');
      return;
    }
    setUploading(kind);
    try {
      const result = await api.seller.uploadImage(file);
      setForm((current) => ({ ...current, [kind === 'logo' ? 'logoUrl' : 'coverUrl']: result.url }));
      notify(`${kind === 'logo' ? 'Logo' : 'Cover'} uploaded. Save shop details to apply it.`, 'success');
    } catch (cause) {
      notify(cause instanceof ApiError ? cause.message : 'Could not upload that image', 'error');
    } finally {
      setUploading(null);
      if (logoRef.current) logoRef.current.value = '';
      if (coverRef.current) coverRef.current.value = '';
    }
  };

  const toggleBrowser = async () => {
    if (preferences.browserNotifications) {
      await updatePreferences({ browserNotifications: false });
      return;
    }
    const result = permission === 'granted' ? 'granted' : await requestNotificationPermission();
    if (result === 'granted') {
      await updatePreferences({ browserNotifications: true });
      notify('Browser notifications enabled', 'success');
    } else if (result === 'denied') {
      notify('Notifications are blocked in this browser’s site settings.', 'error');
    } else if (result === 'unsupported') {
      notify('This browser does not support desktop notifications.', 'error');
    }
  };

  if (!shop) return null;

  const logo = resolveMediaUrl(form.logoUrl);
  const cover = resolveMediaUrl(form.coverUrl);
  const permissionLabel = permission === 'granted' ? 'Allowed' : permission === 'denied' ? 'Blocked in browser settings' : permission === 'unsupported' ? 'Not supported by this browser' : 'Not requested yet';

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div>
        <p className="eyebrow">Settings</p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight">Shop & alerts</h1>
        <p className="mt-1 text-xs text-muted">Keep your storefront details and new-order alerts exactly how you like them.</p>
      </div>

      <form onSubmit={saveShop} className="overflow-hidden rounded-2xl border border-line/80 bg-white">
        <div className="relative h-32 bg-cream">
          {cover ? <img src={cover} alt="" className="h-full w-full object-cover" /> : <div className="paper-grain h-full w-full opacity-40" />}
          <button type="button" onClick={() => coverRef.current?.click()} disabled={uploading === 'cover'} className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-semibold shadow-sm">
            {uploading === 'cover' ? <LoaderCircle className="h-3 w-3 animate-spin" /> : <Camera className="h-3 w-3" />} Cover photo
          </button>
          <input ref={coverRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(event) => void upload('cover', event.target.files?.[0])} />
        </div>
        <div className="relative px-5 pb-5">
          <div className="flex items-end gap-3">
            <div className="relative -mt-8 grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-2xl border-4 border-white bg-cream shadow-sm">
              {logo ? <img src={logo} alt="" className="h-full w-full object-cover" /> : <Store className="h-7 w-7 text-forest/50" />}
            </div>
            <button type="button" onClick={() => logoRef.current?.click()} disabled={uploading === 'logo'} className="mb-1 inline-flex items-center gap-1.5 text-[10px] font-semibold text-forest">
              {uploading === 'logo' ? <LoaderCircle className="h-3 w-3 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />} Change logo
            </button>
            <input ref={logoRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(event) => void upload('logo', event.target.files?.[0])} />
            <span className={cx('mb-1 ml-auto rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide', shop.status === 'active' ? 'bg-forest/10 text-forest' : 'bg-marigold/20 text-[#8a5600]')}>{shop.status}</span>
          </div>

          <h2 className="mt-5 text-sm font-semibold">Storefront details</h2>
          <p className="mt-1 text-[10px] text-muted">Customers see this information on product pages and at pickup.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="field-label">Shop name</span>
              <input required minLength={2} maxLength={120} className="field" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            </label>
            <label className="block sm:col-span-2">
              <span className="field-label">About your shop</span>
              <textarea rows={3} maxLength={1000} className="field h-auto py-2.5" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="What you sell, what makes it special." />
            </label>
            <label className="block">
              <span className="field-label">Contact mobile</span>
              <input className="field" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value.replace(/[^\d+ ]/g, '') })} placeholder="98765 43210" />
            </label>
            <label className="block">
              <span className="field-label">Contact email</span>
              <input type="email" className="field" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
            </label>
            <label className="block">
              <span className="field-label">Area</span>
              <input required className="field" value={form.area} onChange={(event) => setForm({ ...form, area: event.target.value })} />
            </label>
            <label className="block">
              <span className="field-label">City</span>
              <input required className="field" value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} />
            </label>
            <label className="block sm:col-span-2">
              <span className="field-label">Shop address</span>
              <input required minLength={5} className="field" value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} />
            </label>
            <label className="block">
              <span className="field-label">Pincode</span>
              <input required inputMode="numeric" maxLength={6} className="field" value={form.pincode} onChange={(event) => setForm({ ...form, pincode: event.target.value.replace(/\D/g, '').slice(0, 6) })} />
            </label>
            <label className="block">
              <span className="field-label">Opening hours</span>
              <input className="field" value={form.openingHours} onChange={(event) => setForm({ ...form, openingHours: event.target.value })} placeholder="8 am - 9 pm" />
            </label>
          </div>
          <p className="mt-3 flex items-start gap-1.5 text-[10px] leading-4 text-muted"><MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Address changes also update where customers collect pickup orders. Delivery zones are managed by Daily Basket.</p>
          {error && <p className="mt-3 rounded-xl bg-coral/10 px-3 py-2 text-xs text-coral">{error}</p>}
          <div className="mt-4 flex items-center justify-end gap-2 border-t border-line/60 pt-4">
            {saved && <span className="mr-auto inline-flex items-center gap-1 text-[10px] font-semibold text-forest"><Check className="h-3.5 w-3.5" /> Saved</span>}
            <button type="submit" disabled={saving || Boolean(uploading)} className="btn-primary btn-sm">{saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save shop details</button>
          </div>
        </div>
      </form>

      <section className="rounded-2xl border border-line/80 bg-white p-5">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-forest/10 text-forest"><BellRing className="h-4 w-4" /></span>
          <div>
            <h2 className="text-sm font-semibold">New-order alerts</h2>
            <p className="text-[10px] text-muted">Saved to your account. Alerts are only checked while the portal is open.</p>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-line px-3.5 py-3">
            <div>
              <p className="text-xs font-semibold">Alert sound</p>
              <p className="mt-0.5 text-[10px] text-muted">Play a sound when a new order arrives.</p>
            </div>
            <button
              type="button"
              aria-pressed={preferences.soundEnabled}
              onClick={() => void updatePreferences({ soundEnabled: !preferences.soundEnabled })}
              className={cx('relative h-6 w-11 shrink-0 rounded-full transition', preferences.soundEnabled ? 'bg-forest' : 'bg-line')}
            >
              <span className={cx('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition', preferences.soundEnabled ? 'left-[22px]' : 'left-0.5')} />
            </button>
          </div>

          <div className={cx('rounded-xl border border-line p-3.5 transition', !preferences.soundEnabled && 'opacity-50')}>
            <p className="text-xs font-semibold">Choose a tone</p>
            <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
              {soundOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  disabled={!preferences.soundEnabled}
                  onClick={() => { void updatePreferences({ sound: option.value }); void previewSound(option.value, preferences.volume); }}
                  className={cx('flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition', preferences.sound === option.value ? 'border-forest bg-forest/5' : 'border-line hover:border-forest/30')}
                >
                  <span>
                    <span className="block text-[11px] font-semibold">{option.label}</span>
                    <span className="block text-[9px] text-muted">{option.hint}</span>
                  </span>
                  <Play className={cx('h-3.5 w-3.5 shrink-0', preferences.sound === option.value ? 'text-forest' : 'text-muted')} />
                </button>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-3">
              <Volume2 className="h-4 w-4 shrink-0 text-muted" />
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                disabled={!preferences.soundEnabled}
                value={preferences.volume}
                onChange={(event) => void updatePreferences({ volume: Number(event.target.value) })}
                onMouseUp={() => void previewSound(preferences.sound, preferences.volume)}
                onTouchEnd={() => void previewSound(preferences.sound, preferences.volume)}
                className="h-1.5 flex-1 accent-forest"
                aria-label="Alert volume"
              />
              <span className="w-9 text-right text-[10px] font-semibold">{Math.round(preferences.volume * 100)}%</span>
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <button type="button" disabled={!preferences.soundEnabled} onClick={() => void previewSound()} className="btn-outline btn-sm"><Play className="h-3.5 w-3.5" /> Preview sound</button>
              <span className={cx('text-[9px]', audioReady ? 'text-forest' : 'text-muted')}>{audioReady ? 'Audio unlocked on this device' : 'First preview unlocks audio in this browser'}</span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-line px-3.5 py-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold">Desktop notifications</p>
              <p className="mt-0.5 text-[10px] leading-4 text-muted">Show an operating-system notification for new orders. Permission: {permissionLabel}.</p>
              {permission === 'granted' && preferences.browserNotifications && <p className="mt-1 flex items-center gap-1 text-[9px] text-forest"><ShieldCheck className="h-3 w-3" /> Enabled for this browser</p>}
            </div>
            <button
              type="button"
              aria-pressed={preferences.browserNotifications}
              onClick={() => void toggleBrowser()}
              className={cx('relative h-6 w-11 shrink-0 rounded-full transition', preferences.browserNotifications && permission === 'granted' ? 'bg-forest' : 'bg-line')}
            >
              <span className={cx('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition', preferences.browserNotifications && permission === 'granted' ? 'left-[22px]' : 'left-0.5')} />
            </button>
          </div>
        </div>

        <div className="mt-4 rounded-xl bg-cream/50 p-3 text-[10px] leading-4 text-muted">
          <p className="flex items-center gap-1.5 font-semibold text-ink"><Bell className="h-3.5 w-3.5" /> Browser limits to know</p>
          <p className="mt-1">Browsers may block sound until you interact with the page, and desktop notifications require permission for this site. The portal checks for new orders every 15 seconds while open; it cannot alert you when the tab is fully closed.</p>
        </div>
      </section>
    </div>
  );
}
