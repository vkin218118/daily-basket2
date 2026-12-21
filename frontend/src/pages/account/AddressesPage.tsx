import { useState } from 'react';
import { MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import type { Address } from '../../types';
import { AddressForm } from '../../components/AddressForm';
import { EmptyState } from '../../components/EmptyState';
import { useShop } from '../../store/ShopContext';

export function AddressesPage() {
  const { user, addresses, addAddress, updateAddress, removeAddress, setDefaultAddress, selectedAddress } = useShop();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Address | null>(null);
  if (!user) return null;

  const saveNew = async (draft: Omit<Address, 'id'>) => {
    const id = await addAddress({ ...draft, isDefault: draft.isDefault || addresses.length === 0 });
    if (id) setShowForm(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Address book</p>
          <h2 className="mt-1 font-display text-2xl font-semibold">Where the basket goes.</h2>
        </div>
        <button type="button" onClick={() => { setShowForm(true); setEditing(null); }} className="btn-outline btn-sm">
          <Plus className="h-3.5 w-3.5" />
          Add address
        </button>
      </div>

      {showForm && (
        <div className="rounded-3xl border border-forest/20 bg-white p-5">
          <h3 className="mb-4 font-display text-xl font-semibold">A new address</h3>
          <AddressForm
            defaultName={user.name}
            defaultPhone={user.phone}
            onSubmit={saveNew}
            onCancel={() => setShowForm(false)}
          />
        </div>
      )}

      {addresses.length === 0 && !showForm ? (
        <EmptyState
          icon={MapPin}
          title="No addresses saved"
          body="Add home, work or wherever the week takes you. You can choose one at checkout."
          action={<button type="button" onClick={() => setShowForm(true)} className="btn-primary">Add your first address</button>}
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {addresses.map((address) => {
            const isSelected = selectedAddress?.id === address.id;
            const isEditing = editing?.id === address.id;
            return (
              <div key={address.id} className="rounded-2xl border border-line bg-white p-4">
                {isEditing ? (
                  <AddressForm
                    initial={address}
                    defaultName={user.name}
                    defaultPhone={user.phone}
                    submitLabel="Update address"
                    onSubmit={async (draft) => {
                      const updated = await updateAddress(address.id, draft);
                      if (updated) setEditing(null);
                    }}
                    onCancel={() => setEditing(null)}
                  />
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold">{address.label}</span>
                          {address.isDefault && <span className="rounded-full bg-lime px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-deep">Default</span>}
                          {isSelected && !address.isDefault && <span className="rounded-full bg-cream px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-forest">Selected</span>}
                        </div>
                        <p className="mt-2 text-xs font-medium">{address.recipient} · {address.phone}</p>
                      </div>
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-cream text-forest">
                        <MapPin className="h-3.5 w-3.5" />
                      </span>
                    </div>
                    <p className="mt-2 min-h-10 text-[11px] leading-5 text-muted">
                      {address.line1}{address.line2 ? `, ${address.line2}` : ''}, {address.city}, {address.state} {address.pincode}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-line/70 pt-3 text-[11px] font-semibold">
                      {!address.isDefault && (
                        <button type="button" onClick={() => setDefaultAddress(address.id)} className="text-forest">
                          Set default
                        </button>
                      )}
                      <button type="button" onClick={() => setEditing(address)} className="inline-flex items-center gap-1 text-ink/60 hover:text-forest">
                        <Pencil className="h-3 w-3" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm('Remove this address from your account?')) void removeAddress(address.id);
                        }}
                        className="ml-auto inline-flex items-center gap-1 text-coral/75 hover:text-coral"
                      >
                        <Trash2 className="h-3 w-3" />
                        Remove
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}

      <p className="rounded-2xl bg-cream/60 px-4 py-3 text-[11px] leading-5 text-muted">
        Addresses are saved to your Daily Basket account. They are not validated against a real postal database.
      </p>
    </div>
  );
}
