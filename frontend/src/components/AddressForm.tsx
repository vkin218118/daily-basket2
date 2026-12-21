import { useState, type FormEvent } from 'react';
import { Sparkles } from 'lucide-react';
import type { Address } from '../types';
import { isValidPhone, isValidPincode } from '../lib/format';

type AddressDraft = Omit<Address, 'id'>;

const emptyDraft: AddressDraft = {
  label: 'Home',
  recipient: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  pincode: '',
  isDefault: false,
};

export function AddressForm({
  initial,
  defaultName = '',
  defaultPhone = '',
  submitLabel = 'Save address',
  onSubmit,
  onCancel,
}: {
  initial?: Partial<Address>;
  defaultName?: string;
  defaultPhone?: string;
  submitLabel?: string;
  onSubmit: (address: AddressDraft) => void;
  onCancel?: () => void;
}) {
  const [draft, setDraft] = useState<AddressDraft>({
    ...emptyDraft,
    recipient: defaultName,
    phone: defaultPhone,
    ...initial,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = (field: keyof AddressDraft, value: string | boolean) => {
    setDraft((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: '' }));
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (!draft.recipient.trim()) next.recipient = 'Who should we address this to?';
    if (!isValidPhone(draft.phone)) next.phone = 'Enter a valid 10-digit mobile number.';
    if (!draft.line1.trim()) next.line1 = 'Add a street or building.';
    if (!draft.city.trim()) next.city = 'Add a city.';
    if (!draft.state.trim()) next.state = 'Add a state.';
    if (!isValidPincode(draft.pincode)) next.pincode = 'Enter a 6-digit pincode.';
    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }
    onSubmit({
      ...draft,
      recipient: draft.recipient.trim(),
      line1: draft.line1.trim(),
      line2: draft.line2?.trim(),
      city: draft.city.trim(),
      state: draft.state.trim(),
    });
  };

  const fillDemo = () => {
    setDraft((current) => ({
      ...current,
      recipient: current.recipient || defaultName || 'Aarav Shah',
      phone: current.phone || defaultPhone || '9876543210',
      line1: '12, Palm Grove Apartments',
      line2: '100 Feet Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560038',
    }));
    setErrors({});
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <button type="button" onClick={fillDemo} className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-forest">
        <Sparkles className="h-3.5 w-3.5" />
        Fill a demo address
      </button>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="address-recipient" className="field-label">Full name</label>
          <input id="address-recipient" value={draft.recipient} onChange={(event) => set('recipient', event.target.value)} className="field" autoComplete="name" placeholder="Name at the door" />
          {errors.recipient && <p className="field-error">{errors.recipient}</p>}
        </div>
        <div>
          <label htmlFor="address-phone" className="field-label">Phone</label>
          <input id="address-phone" value={draft.phone} onChange={(event) => set('phone', event.target.value.replace(/\D/g, '').slice(0, 10))} className="field" inputMode="numeric" autoComplete="tel" placeholder="98765 43210" />
          {errors.phone && <p className="field-error">{errors.phone}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="address-line1" className="field-label">Address line</label>
        <input id="address-line1" value={draft.line1} onChange={(event) => set('line1', event.target.value)} className="field" autoComplete="address-line1" placeholder="Flat, house, building" />
        {errors.line1 && <p className="field-error">{errors.line1}</p>}
      </div>

      <div>
        <label htmlFor="address-line2" className="field-label">Area <span className="normal-case tracking-normal text-muted/70">(optional)</span></label>
        <input id="address-line2" value={draft.line2 ?? ''} onChange={(event) => set('line2', event.target.value)} className="field" autoComplete="address-line2" placeholder="Street, area, landmark" />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor="address-city" className="field-label">City</label>
          <input id="address-city" value={draft.city} onChange={(event) => set('city', event.target.value)} className="field" autoComplete="address-level2" placeholder="City" />
          {errors.city && <p className="field-error">{errors.city}</p>}
        </div>
        <div>
          <label htmlFor="address-state" className="field-label">State</label>
          <input id="address-state" value={draft.state} onChange={(event) => set('state', event.target.value)} className="field" autoComplete="address-level1" placeholder="State" />
          {errors.state && <p className="field-error">{errors.state}</p>}
        </div>
        <div>
          <label htmlFor="address-pincode" className="field-label">Pincode</label>
          <input id="address-pincode" value={draft.pincode} onChange={(event) => set('pincode', event.target.value.replace(/\D/g, '').slice(0, 6))} className="field" inputMode="numeric" autoComplete="postal-code" placeholder="560038" />
          {errors.pincode && <p className="field-error">{errors.pincode}</p>}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <label className="flex cursor-pointer items-center gap-2 text-xs text-muted">
          <input type="checkbox" checked={Boolean(draft.isDefault)} onChange={(event) => set('isDefault', event.target.checked)} className="h-4 w-4 accent-[#1e5b46]" />
          Make this my default address
        </label>
        <div className="flex items-center gap-2">
          {onCancel && (
            <button type="button" onClick={onCancel} className="btn-ghost btn-sm">
              Cancel
            </button>
          )}
          <button type="submit" className="btn-primary btn-sm">{submitLabel}</button>
        </div>
      </div>
    </form>
  );
}
