import { Copy, Gift, Sparkles, TrendingUp } from 'lucide-react';
import { coupons } from '../../data';
import { formatPrice } from '../../lib/format';
import { useShop } from '../../store/ShopContext';

export function RewardsPage() {
  const { user, points, orders, notify } = useShop();
  if (!user) return null;

  const tiers = [
    { name: 'Neighbour', at: 0 },
    { name: 'Regular', at: 500 },
    { name: 'Local', at: 1000 },
  ];
  const currentTier = [...tiers].reverse().find((tier) => points >= tier.at) ?? tiers[0];
  const nextTier = tiers.find((tier) => tier.at > points);
  const progress = nextTier ? Math.min(100, Math.round(((points - currentTier.at) / (nextTier.at - currentTier.at)) * 100)) : 100;
  const couponSavings = orders.filter((order) => order.userId === user.id).reduce((sum, order) => sum + order.discount, 0);

  const copy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      notify(`${code} copied`, 'success');
    } catch {
      notify(`Use ${code} at checkout`, 'info');
    }
  };

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-3xl bg-deep p-6 text-paper sm:p-8">
        <div className="absolute -right-12 -top-16 h-48 w-48 rounded-full border-[26px] border-lime/10" />
        <div className="relative">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-lime">Basket points</p>
              <p className="mt-2 font-display text-5xl font-semibold">{points}</p>
              <p className="mt-1 text-xs text-paper/55">2 points for every ₹100 spent · demo balance</p>
            </div>
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-lime text-deep">
              <Gift className="h-5 w-5" />
            </span>
          </div>

          <div className="mt-6 max-w-md">
            <div className="flex justify-between text-[10px] text-paper/55">
              <span>{currentTier.name}</span>
              <span>{nextTier ? `${nextTier.at - points} points to ${nextTier.name}` : 'Top tier reached'}</span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-paper/15">
              <div className="h-full rounded-full bg-lime transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-white p-4">
          <TrendingUp className="h-4 w-4 text-forest" />
          <p className="mt-3 text-2xl font-bold">{orders.filter((order) => order.userId === user.id).length}</p>
          <p className="text-[11px] text-muted">Demo orders placed</p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-4">
          <Sparkles className="h-4 w-4 text-forest" />
          <p className="mt-3 text-2xl font-bold">{formatPrice(couponSavings)}</p>
          <p className="text-[11px] text-muted">Saved with coupons</p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-4">
          <Gift className="h-4 w-4 text-forest" />
          <p className="mt-3 text-2xl font-bold">{currentTier.name}</p>
          <p className="text-[11px] text-muted">Current demo tier</p>
        </div>
      </div>

      <div className="rounded-3xl border border-line bg-white p-5">
        <h2 className="font-display text-xl font-semibold">Live demo codes</h2>
        <p className="mt-1 text-xs text-muted">Use one code per order. Tap a code to copy it.</p>
        <div className="mt-4 space-y-2">
          {coupons.map((coupon) => (
            <button
              key={coupon.code}
              type="button"
              onClick={() => copy(coupon.code)}
              className="flex w-full items-center gap-3 rounded-2xl border border-dashed border-forest/25 bg-[#f7faef] p-3.5 text-left transition hover:border-forest/45"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-forest">
                <Gift className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="text-sm font-bold tracking-wide text-forest">{coupon.code}</span>
                <span className="mt-0.5 block text-[11px] text-muted">{coupon.label} · min. {formatPrice(coupon.minOrder)}</span>
              </span>
              <Copy className="h-3.5 w-3.5 text-forest/60" />
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-cream/60 px-4 py-3 text-[11px] leading-5 text-muted">
        Basket Points are a presentation device, not a real loyalty scheme. They cannot be redeemed, transferred or exchanged for money.
      </div>
    </div>
  );
}
