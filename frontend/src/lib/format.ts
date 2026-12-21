import type { OrderStatus } from '../types';

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export const formatPrice = (value: number) => inr.format(value);

export const discountPercent = (price: number, mrp: number) =>
  mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

export const cx = (...values: Array<string | false | null | undefined>) =>
  values.filter(Boolean).join(' ');

export const uid = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

export const maskPhone = (phone: string) => `•••••${phone.slice(-5)}`;

export const formatDate = (value: string) =>
  new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));

export const orderStatusLabel: Record<OrderStatus, string> = {
  placed: 'Order placed',
  packed: 'Packed',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  return_requested: 'Return requested',
};

export const orderStatusTone: Record<OrderStatus, string> = {
  placed: 'bg-sky-50 text-sky-700',
  packed: 'bg-amber-50 text-amber-700',
  out_for_delivery: 'bg-indigo-50 text-indigo-700',
  delivered: 'bg-emerald-50 text-emerald-700',
  cancelled: 'bg-rose-50 text-rose-700',
  return_requested: 'bg-orange-50 text-orange-700',
};

export const orderSteps = ['placed', 'packed', 'out_for_delivery', 'delivered'] as const;

export const isValidPhone = (phone: string) => /^[6-9]\d{9}$/.test(phone);

export const isValidPincode = (pincode: string) => /^\d{6}$/.test(pincode);

export const maskCard = (value: string) => value.replace(/\s/g, '').slice(-4);
