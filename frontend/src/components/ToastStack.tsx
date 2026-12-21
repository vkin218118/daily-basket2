import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { cx } from '../lib/format';
import { useShop } from '../store/ShopContext';

const icons = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

export function ToastStack() {
  const { toasts, dismissToast } = useShop();

  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-24 z-[90] flex flex-col items-end gap-2 sm:left-auto sm:right-6 sm:bottom-6 sm:w-[360px]" aria-live="polite">
      {toasts.map((toast) => {
        const Icon = icons[toast.tone];
        return (
          <div
            key={toast.id}
            className={cx(
              'pointer-events-auto flex w-full items-start gap-3 rounded-2xl border px-4 py-3 shadow-soft animate-rise',
              toast.tone === 'error'
                ? 'border-coral/20 bg-[#fff7f4] text-coral'
                : toast.tone === 'info'
                  ? 'border-forest/15 bg-white text-forest'
                  : 'border-forest/15 bg-white text-deep',
            )}
          >
            <Icon className="mt-0.5 h-4 w-4 shrink-0" />
            <p className="flex-1 text-[13px] font-medium leading-5">{toast.message}</p>
            <button type="button" onClick={() => dismissToast(toast.id)} aria-label="Dismiss message" className="opacity-50 transition hover:opacity-100">
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
