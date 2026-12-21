import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  Info,
  LoaderCircle,
  Plus,
  ReceiptText,
  RefreshCw,
  Trash2,
  TrendingDown,
  Wallet,
} from 'lucide-react';
import { api, ApiError } from '../../lib/api';
import { cx, formatDate, formatPrice } from '../../lib/format';
import { useSeller } from '../../store/SellerContext';
import { useShop } from '../../store/ShopContext';
import type { SellerFinance } from '../../types';

const periods = [
  { value: 'today', label: 'Today' },
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
  { value: '90d', label: '90 days' },
  { value: 'month', label: 'This month' },
  { value: 'all', label: 'All time' },
];

const expenseCategories = ['Stock', 'Packaging', 'Transport', 'Rent', 'Utilities', 'Staff', 'Other'];

const calculationLabels: Record<string, string> = {
  revenue: 'Revenue',
  refunds: 'Refunds',
  cogs: 'Cost of goods',
  profit: 'Profit',
  missingCost: 'Missing cost',
};

export function SellerFinancePage() {
  const { shopId } = useSeller();
  const { notify } = useShop();
  const [period, setPeriod] = useState('30d');
  const [data, setData] = useState<SellerFinance | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCalculation, setShowCalculation] = useState(false);
  const [expenseOpen, setExpenseOpen] = useState(false);
  const [expenseBusy, setExpenseBusy] = useState(false);
  const [expenseError, setExpenseError] = useState<string | null>(null);
  const [workingExpense, setWorkingExpense] = useState<string | null>(null);
  const [expenseForm, setExpenseForm] = useState({
    title: '',
    category: 'Stock',
    amount: '',
    note: '',
    spentAt: new Date().toISOString().slice(0, 10),
  });

  const load = useCallback(async () => {
    if (!shopId) return;
    setLoading(true);
    try {
      const result = await api.seller.finance({ storeId: shopId, period });
      setData(result);
      setError(null);
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Could not load finance');
    } finally {
      setLoading(false);
    }
  }, [period, shopId]);

  useEffect(() => {
    void load();
  }, [load]);

  const addExpense = async (event: FormEvent) => {
    event.preventDefault();
    if (!shopId) return;
    const amount = Number(expenseForm.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setExpenseError('Enter an expense amount greater than zero.');
      return;
    }
    setExpenseBusy(true);
    setExpenseError(null);
    try {
      await api.seller.expenses.create({
        storeId: shopId,
        title: expenseForm.title.trim(),
        category: expenseForm.category,
        amount,
        note: expenseForm.note.trim() || undefined,
        spentAt: new Date(`${expenseForm.spentAt}T12:00:00`).toISOString(),
      });
      setExpenseForm({ title: '', category: 'Stock', amount: '', note: '', spentAt: new Date().toISOString().slice(0, 10) });
      setExpenseOpen(false);
      notify('Expense recorded', 'success');
      await load();
    } catch (cause) {
      setExpenseError(cause instanceof ApiError ? cause.message : 'Could not save expense');
    } finally {
      setExpenseBusy(false);
    }
  };

  const removeExpense = async (id: string, title: string) => {
    if (!window.confirm(`Remove the expense “${title}”? This only removes the accounting entry.`)) return;
    setWorkingExpense(id);
    try {
      await api.seller.expenses.remove(id, shopId || undefined);
      notify('Expense removed', 'success');
      await load();
    } catch (cause) {
      notify(cause instanceof ApiError ? cause.message : 'Could not remove expense', 'error');
    } finally {
      setWorkingExpense(null);
    }
  };

  if (loading && !data) {
    return <div className="flex min-h-[300px] items-center justify-center gap-2 text-sm text-muted"><LoaderCircle className="h-4 w-4 animate-spin" /> Adding up your numbers…</div>;
  }

  if (error && !data) {
    return (
      <div className="rounded-2xl border border-coral/20 bg-coral/5 p-8 text-center">
        <AlertTriangle className="mx-auto h-6 w-6 text-coral" />
        <p className="mt-3 text-sm font-semibold text-coral">{error}</p>
        <button type="button" onClick={() => void load()} className="btn-outline btn-sm mt-4">Try again</button>
      </div>
    );
  }

  if (!data) return null;

  const s = data.summary;
  const profitUnavailable = s.estimatedGrossProfit === null;
  const cards = [
    { label: 'Gross sales', value: formatPrice(s.grossSales), hint: `${s.deliveredItems} item${s.deliveredItems === 1 ? '' : 's'} delivered`, tone: '' },
    { label: 'Discounts', value: `− ${formatPrice(s.discounts)}`, hint: 'Shop share, deducted', tone: 'text-coral' },
    { label: 'Estimated refunds', value: `− ${formatPrice(s.refunds)}`, hint: 'Return-requested items', tone: 'text-coral' },
    { label: 'Net sales', value: formatPrice(s.netSales), hint: 'Gross sales − discounts', tone: 'text-forest' },
    { label: 'Cost of goods', value: profitUnavailable ? 'Unavailable' : formatPrice(s.cogs), hint: 'Private unit cost × qty', tone: '' },
    { label: 'Recorded expenses', value: formatPrice(s.expenses), hint: `${data.expenses.length} entr${data.expenses.length === 1 ? 'y' : 'ies'} in period`, tone: 'text-coral' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Finance</p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight">Sales & profit</h1>
          <p className="mt-1 text-xs text-muted">An honest estimate based on delivered items and the costs you record.</p>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="finance-period" className="sr-only">Period</label>
          <select id="finance-period" value={period} onChange={(event) => setPeriod(event.target.value)} className="h-9 rounded-full border border-line bg-white px-3 text-xs font-semibold">
            {periods.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
          <button type="button" onClick={() => void load()} className="icon-btn border border-line bg-white" aria-label="Refresh finance"><RefreshCw className={cx('h-4 w-4', loading && 'animate-spin')} /></button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <div key={card.label} className="rounded-2xl border border-line/80 bg-white p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-muted">{card.label}</p>
            <p className={cx('mt-2 text-2xl font-bold tracking-tight', card.tone || 'text-ink')}>{card.value}</p>
            <p className="mt-1 text-[10px] text-muted">{card.hint}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
        <section className={cx('rounded-2xl border p-5', profitUnavailable ? 'border-marigold/35 bg-[#fffbf2]' : 'border-forest/20 bg-[#f3f8ed]')}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-muted">{data.period.label} · estimated</p>
              <h2 className="mt-1 text-sm font-semibold">Net profit</h2>
            </div>
            <Wallet className="h-5 w-5 text-forest" />
          </div>
          {profitUnavailable ? (
            <div className="mt-3">
              <p className="text-2xl font-bold text-[#8a5600]">Not available</p>
              <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-5 text-[#7a4b00]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                {s.missingCostItems} delivered line{s.missingCostItems === 1 ? '' : 's'} have no saved cost. Add a private cost to those products to unlock profit reporting. We do not assume a cost.
              </p>
            </div>
          ) : (
            <>
              <p className={cx('mt-3 text-3xl font-bold tracking-tight', (s.netProfit ?? 0) >= 0 ? 'text-forest' : 'text-coral')}>{formatPrice(s.netProfit ?? 0)}</p>
              <div className="mt-3 grid grid-cols-2 gap-2 text-[10px]">
                <div className="rounded-xl bg-white/70 px-3 py-2"><span className="block text-muted">Gross profit</span><span className="mt-0.5 block text-xs font-bold">{formatPrice(s.estimatedGrossProfit ?? 0)}</span></div>
                <div className="rounded-xl bg-white/70 px-3 py-2"><span className="block text-muted">Expenses deducted</span><span className="mt-0.5 block text-xs font-bold">− {formatPrice(s.expenses)}</span></div>
              </div>
            </>
          )}
          <p className="mt-3 text-[10px] leading-4 text-muted">Estimate only. This is not a payout statement or tax advice.</p>
        </section>

        <section className="rounded-2xl border border-line/80 bg-white p-5">
          <button type="button" onClick={() => setShowCalculation((value) => !value)} className="flex w-full items-start justify-between gap-3 text-left">
            <span>
              <span className="flex items-center gap-1.5 text-sm font-semibold"><Info className="h-4 w-4 text-forest" /> How this is calculated</span>
              <span className="mt-1 block text-[10px] text-muted">The rules behind every figure on this page.</span>
            </span>
            <ChevronDown className={cx('mt-1 h-4 w-4 shrink-0 text-muted transition', showCalculation && 'rotate-180')} />
          </button>
          {showCalculation && (
            <div className="mt-4 space-y-2.5">
              {Object.entries(data.calculation).map(([key, value]) => (
                <div key={key} className="border-t border-line/60 pt-2.5">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-forest">{calculationLabels[key] || key}</p>
                  <p className="mt-1 text-[10px] leading-4 text-muted">{value}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.45fr_1fr]">
        <section className="rounded-2xl border border-line/80 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold">Shop expenses</h2>
              <p className="mt-1 text-[10px] text-muted">{data.period.label} · {formatPrice(data.expenses.reduce((sum, item) => sum + item.amount, 0))} recorded</p>
            </div>
            <button type="button" onClick={() => { setExpenseOpen((value) => !value); setExpenseError(null); }} className="btn-outline btn-sm"><Plus className="h-3.5 w-3.5" /> Add expense</button>
          </div>

          {expenseOpen && (
            <form onSubmit={addExpense} className="mt-4 rounded-xl border border-line bg-cream/25 p-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block sm:col-span-2">
                  <span className="field-label">What was it for?</span>
                  <input required className="field h-10 text-xs" value={expenseForm.title} onChange={(event) => setExpenseForm({ ...expenseForm, title: event.target.value })} placeholder="Vegetable stock refill" />
                </label>
                <label className="block">
                  <span className="field-label">Category</span>
                  <select className="field h-10 text-xs" value={expenseForm.category} onChange={(event) => setExpenseForm({ ...expenseForm, category: event.target.value })}>
                    {expenseCategories.map((category) => <option key={category}>{category}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="field-label">Amount (₹)</span>
                  <input required type="number" min="0.01" step="0.01" className="field h-10 text-xs" value={expenseForm.amount} onChange={(event) => setExpenseForm({ ...expenseForm, amount: event.target.value })} placeholder="1200" />
                </label>
                <label className="block">
                  <span className="field-label">Date</span>
                  <input required type="date" className="field h-10 text-xs" value={expenseForm.spentAt} onChange={(event) => setExpenseForm({ ...expenseForm, spentAt: event.target.value })} />
                </label>
                <label className="block">
                  <span className="field-label">Note <span className="font-normal normal-case tracking-normal text-muted/70">(optional)</span></span>
                  <input className="field h-10 text-xs" value={expenseForm.note} onChange={(event) => setExpenseForm({ ...expenseForm, note: event.target.value })} placeholder="Invoice #..." />
                </label>
              </div>
              {expenseError && <p className="mt-2 text-[10px] text-coral">{expenseError}</p>}
              <div className="mt-3 flex justify-end gap-2">
                <button type="button" onClick={() => setExpenseOpen(false)} className="btn-ghost btn-sm">Cancel</button>
                <button type="submit" disabled={expenseBusy} className="btn-primary btn-sm">{expenseBusy ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />} Save expense</button>
              </div>
            </form>
          )}

          <div className="mt-3 divide-y divide-line/60">
            {data.expenses.length === 0 ? (
              <div className="py-10 text-center">
                <ReceiptText className="mx-auto h-6 w-6 text-forest/40" />
                <p className="mt-2 text-xs text-muted">No expenses recorded in this period.</p>
              </div>
            ) : data.expenses.map((expense) => (
              <div key={expense.id} className="flex items-center gap-3 py-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-coral/5 text-coral"><TrendingDown className="h-4 w-4" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-semibold">{expense.title}</span>
                  <span className="text-[10px] text-muted">{expense.category} · {formatDate(expense.spentAt)}{expense.note ? ` · ${expense.note}` : ''}</span>
                </span>
                <span className="text-xs font-bold">{formatPrice(expense.amount)}</span>
                <button type="button" disabled={workingExpense === expense.id} onClick={() => void removeExpense(expense.id, expense.title)} className="icon-btn h-8 w-8 text-muted hover:text-coral" aria-label={`Remove ${expense.title}`}>
                  {workingExpense === expense.id ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-line/80 bg-white p-5">
          <h2 className="text-sm font-semibold">Top products</h2>
          <p className="mt-1 text-[10px] text-muted">Delivered revenue in {data.period.label.toLowerCase()}.</p>
          <div className="mt-3 space-y-3">
            {data.topProducts.length === 0 ? (
              <p className="py-8 text-center text-xs text-muted">No delivered sales in this period.</p>
            ) : data.topProducts.map((product, index) => (
              <div key={product.productId} className="flex items-center gap-2.5">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-cream text-[10px] font-bold text-forest">{index + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[11px] font-semibold">{product.name}</span>
                  <span className="text-[10px] text-muted">{product.qty} × {product.unit}</span>
                </span>
                <span className="text-[11px] font-bold text-forest">{formatPrice(product.revenue)}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-xl bg-cream/40 p-3 text-[10px] leading-4 text-muted">
            <p className="font-semibold text-ink">{s.completedOrders} delivered order{s.completedOrders === 1 ? '' : 's'}</p>
            <p className="mt-1">{s.cancelledOrders} cancelled · {s.pendingOrders} still open</p>
          </div>
        </section>
      </div>
    </div>
  );
}
