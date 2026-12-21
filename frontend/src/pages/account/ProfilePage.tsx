import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Mail, ShieldCheck, UserRound } from 'lucide-react';
import { useShop } from '../../store/ShopContext';

export function ProfilePage() {
  const { user, points, updateProfile } = useShop();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [dob, setDob] = useState(user?.dob ?? '');
  const [gender, setGender] = useState(user?.gender ?? '');
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      await updateProfile({ name: name.trim(), email: email.trim(), dob, gender });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-line bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="eyebrow">Personal details</p>
            <h2 className="mt-1 font-display text-2xl font-semibold">The name at the door.</h2>
            <p className="mt-1 text-xs text-muted">Sign in with your email or mobile number. Your phone number stays fixed.</p>
          </div>
          <span className="rounded-full bg-[#f5f9ee] px-3 py-1.5 text-[10px] font-semibold text-forest">{points} basket points</span>
        </div>

        <form onSubmit={submit} className="mt-5 grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="profile-name" className="field-label">Full name</label>
            <div className="relative">
              <UserRound className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/60" />
              <input id="profile-name" value={name} onChange={(event) => setName(event.target.value)} className="field pl-10" placeholder="Name at the door" />
            </div>
          </div>
          <div>
            <label htmlFor="profile-phone" className="field-label">Mobile number</label>
            <input id="profile-phone" value={user.phone ? `+91 ${user.phone}` : 'Not added'} readOnly className="field bg-cream/40 text-muted" />
          </div>
          <div>
            <label htmlFor="profile-email" className="field-label">Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/60" />
              <input id="profile-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="field pl-10" placeholder="you@example.com" />
            </div>
          </div>
          <div>
            <label htmlFor="profile-dob" className="field-label">Birthday <span className="normal-case tracking-normal text-muted/60">(optional)</span></label>
            <div className="relative">
              <CalendarDays className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/60" />
              <input id="profile-dob" type="date" value={dob} onChange={(event) => setDob(event.target.value)} className="field pl-10" />
            </div>
          </div>
          <div>
            <label htmlFor="profile-gender" className="field-label">How should we address you? <span className="normal-case tracking-normal text-muted/60">(optional)</span></label>
            <select id="profile-gender" value={gender} onChange={(event) => setGender(event.target.value)} className="field">
              <option value="">Prefer not to say</option>
              <option value="she">She / her</option>
              <option value="he">He / him</option>
              <option value="they">They / them</option>
            </select>
          </div>
          <div className="flex items-end">
            <button type="submit" className="btn-primary w-full sm:w-auto" disabled={saving}>
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Link to="/account/addresses" className="rounded-2xl border border-line bg-white p-4 transition hover:border-forest/30">
          <p className="text-xs font-semibold">Addresses</p>
          <p className="mt-1 text-[11px] leading-5 text-muted">Keep home, work and a friend’s place ready for checkout.</p>
        </Link>
        <Link to="/account/rewards" className="rounded-2xl border border-line bg-white p-4 transition hover:border-forest/30">
          <p className="text-xs font-semibold">Basket Points</p>
          <p className="mt-1 text-[11px] leading-5 text-muted">See how the demo loyalty balance works and which codes are live.</p>
        </Link>
      </div>

      <div className="flex items-start gap-2 rounded-2xl bg-cream/60 px-4 py-3 text-[11px] leading-5 text-muted">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
        Your details are stored securely on the Daily Basket server and used only for your account and orders.
      </div>
    </div>
  );
}
