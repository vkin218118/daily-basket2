export type FulfillmentMode = 'delivery' | 'pickup';

export type OrderStatus =
  | 'placed'
  | 'packed'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'return_requested';

export type PaymentMethod = 'upi' | 'card' | 'cod' | 'netbanking';

export type Tone = 'sage' | 'butter' | 'blush' | 'sky' | 'sand' | 'lilac' | 'peach' | 'mint';

export interface Department {
  slug: string;
  name: string;
  tagline: string;
  icon: string;
  tone: Tone;
}

export interface Category {
  slug: string;
  name: string;
  departmentSlug: string;
  icon: string;
  blurb: string;
  tone: Tone;
}

export interface Product {
  id: string;
  publicId?: string;
  slug: string;
  name: string;
  brand: string;
  categorySlug: string;
  departmentSlug: string;
  unit: string;
  price: number;
  mrp: number;
  rating: number;
  reviews: number;
  icon: string;
  tone: Tone;
  description: string;
  tags: string[];
  stock: number;
  featured?: boolean;
  storeId?: string;
  storeName?: string;
  imageUrl?: string;
  images?: string[];
  active?: boolean;
  archived?: boolean;
}

export interface Store {
  id: string;
  name: string;
  area: string;
  city: string;
  address: string;
  pincode: string;
  distanceKm: number;
  slots: string[];
  description?: string;
  phone?: string;
  email?: string;
  openingHours?: string;
  logoUrl?: string;
  coverUrl?: string;
  status?: 'active' | 'pending' | 'suspended';
  createdAt?: string;
  updatedAt?: string;
}

export interface Address {
  id: string;
  label: string;
  recipient: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault?: boolean;
}

export interface User {
  id: string;
  phone: string;
  name: string;
  email: string;
  dob: string;
  gender: string;
  role?: 'customer' | 'seller' | 'admin';
  addresses?: Address[];
  storeIds?: string[];
}

export interface CartItem {
  productId: string;
  qty: number;
}

export interface Coupon {
  code: string;
  label: string;
  kind: 'percent' | 'flat' | 'shipping';
  value: number;
  minOrder: number;
  maxDiscount?: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  brand: string;
  unit: string;
  price: number;
  qty: number;
  icon: string;
  tone: Tone;
  imageUrl?: string;
  storeId?: string;
  storeName?: string;
  fulfillmentStatus?: OrderStatus;
  fulfillmentUpdatedAt?: string;
}

export interface Order {
  id: string;
  orderNumber?: string;
  userId: string;
  placedAt: string;
  mode: FulfillmentMode;
  storeId: string;
  storeIds?: string[];
  address?: Address;
  slot: string;
  paymentMethod: PaymentMethod;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  handlingFee: number;
  total: number;
  status: OrderStatus;
  couponCode?: string;
}

export type AlertSound = 'chime' | 'bell' | 'pop' | 'alert';

export interface NotificationPreferences {
  soundEnabled: boolean;
  sound: AlertSound;
  volume: number;
  browserNotifications: boolean;
}

export interface SellerShop extends Store {
  id: string;
  status: 'active' | 'pending' | 'suspended';
  ownerUserId?: string | null;
}

export interface SellerProduct extends Product {
  cost?: number | null;
  active?: boolean;
  archived?: boolean;
  createdAt?: string;
  updatedAt?: string;
  costUpdatedAt?: string;
}

export interface SellerCustomer {
  name: string;
  email: string;
  phone: string;
}

export interface SellerOrder {
  id: string;
  orderNumber: string;
  userId: string;
  placedAt: string;
  updatedAt?: string;
  deliveredAt?: string | null;
  mode: FulfillmentMode;
  slot: string;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  shopStatus: OrderStatus;
  address?: Address | null;
  customer: SellerCustomer | null;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  orderSubtotal: number;
  orderTotal: number;
  storeIds: string[];
}

export interface SellerNotification {
  id: string;
  userId: string;
  storeId: string;
  type: 'new_order';
  title: string;
  message: string;
  orderNumber: string;
  orderId: string;
  amount: number;
  readAt: string | null;
  createdAt: string;
}

export interface SellerExpense {
  id: string;
  storeId: string;
  title: string;
  category: string;
  amount: number;
  note?: string;
  spentAt: string;
  createdAt?: string;
}

export interface SalesPoint {
  key: string;
  label: string;
  sales: number;
  orders: number;
}

export interface SellerSummary {
  period: string;
  periodLabel: string;
  from: string | null;
  to: string;
  totalOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  pendingOrders: number;
  grossSales: number;
  discounts: number;
  refunds: number;
  netSales: number;
  cogs: number;
  expenses: number;
  estimatedGrossProfit: number | null;
  netProfit: number | null;
  costDataComplete: boolean;
  missingCostItems: number;
  deliveredItems: number;
  counts: Record<OrderStatus, number>;
}

export interface SellerDashboard {
  success: boolean;
  shops: SellerShop[];
  metrics: {
    todayOrders: number;
    todaySales: number;
    totalOrders: number;
    completedOrders: number;
    pendingOrders: number;
    cancelledOrders: number;
    grossSales: number;
    grossSales30d: number;
    estimatedGrossProfit30d: number | null;
    costDataComplete30d: boolean;
    missingCostItems30d: number;
    products: {
      listed: number;
      active: number;
      inactive: number;
      lowStock: number;
      outOfStock: number;
    };
  };
  counts: Record<OrderStatus, number>;
  salesChart: SalesPoint[];
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    placedAt: string;
    status: OrderStatus;
    itemCount: number;
    subtotal: number;
    customerName: string;
    storeId: string;
  }>;
  lowStock: SellerProduct[];
  topProducts: Array<{
    productId: string;
    name: string;
    unit: string;
    qty: number;
    revenue: number;
  }>;
  calculationNote: string;
}

export interface SellerFinance {
  success: boolean;
  summary: SellerSummary;
  period: { key: string; label: string; from: string | null; to: string };
  salesChart: SalesPoint[];
  topProducts: SellerDashboard['topProducts'];
  expenses: SellerExpense[];
  calculation: Record<string, string>;
}

export interface Recipe {
  slug: string;
  title: string;
  subtitle: string;
  time: string;
  serves: string;
  icon: string;
  tone: Tone;
  tags: string[];
  ingredients: string[];
  steps: string[];
}

export interface Faq {
  category: string;
  question: string;
  answer: string;
}

export interface ToastMessage {
  id: number;
  message: string;
  tone: 'success' | 'error' | 'info';
}
