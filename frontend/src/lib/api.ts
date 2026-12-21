import type {
  Address,
  Category,
  Coupon,
  Department,
  FulfillmentMode,
  NotificationPreferences,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  SellerDashboard,
  SellerExpense,
  SellerFinance,
  SellerNotification,
  SellerOrder,
  SellerProduct,
  SellerShop,
  Store,
  User,
} from '../types';

const meta = import.meta as ImportMeta & { env?: { VITE_API_BASE_URL?: string } };

export const API_BASE_URL = (meta.env?.VITE_API_BASE_URL || 'http://localhost:3000').replace(/\/$/, '');

export function resolveMediaUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  if (/^https?:\/\//i.test(url) || url.startsWith('data:') || url.startsWith('blob:')) return url;
  return `${API_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
}

const TOKEN_KEY = 'daily-basket-token';

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Browser storage can be unavailable in private mode.
  }
}

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  token?: string | null;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, token = getToken() } = options;
  const headers: Record<string, string> = {};

  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('Cannot reach the Daily Basket server. Is the backend running?', 0);
  }

  const text = await response.text();
  const data = text ? (JSON.parse(text) as Record<string, unknown>) : {};

  if (!response.ok) {
    const message = typeof data.message === 'string' ? data.message : 'Request failed';
    throw new ApiError(message, response.status, data.details);
  }

  return data as T;
}

export interface ProductQuery {
  search?: string;
  category?: string;
  department?: string;
  tag?: string;
  featured?: boolean;
  minPrice?: number;
  maxPrice?: number;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'rating_desc' | 'name_asc';
  page?: number;
  limit?: number;
}

export interface ProductListResponse {
  success: boolean;
  items: Product[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface CartLine {
  productId: string;
  qty: number;
  product: Product;
  lineTotal: number;
}

export interface CartPayload {
  items: CartLine[];
  itemCount: number;
  subtotal: number;
  totals: {
    subtotal: number;
    discount: number;
    deliveryFee: number;
    handlingFee: number;
    total: number;
    itemCount: number;
  };
}

export interface CreateOrderInput {
  mode: FulfillmentMode;
  slot: string;
  paymentMethod: PaymentMethod;
  storeId: string;
  addressId?: string;
  couponCode?: string;
}

function toQuery(query: ProductQuery): string {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    params.set(key, String(value));
  });
  const suffix = params.toString();
  return suffix ? `?${suffix}` : '';
}

function sellerQuery(query: Record<string, string | number | boolean | undefined>): string {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value === undefined || value === '') return;
    params.set(key, String(value));
  });
  const suffix = params.toString();
  return suffix ? `?${suffix}` : '';
}

async function uploadFile(file: File): Promise<{ url: string; filename: string; size: number }> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/seller/uploads`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${getToken() || ''}`,
        'Content-Type': file.type || 'application/octet-stream',
      },
      body: file,
    });
  } catch {
    throw new ApiError('Cannot reach the Daily Basket server. Is the backend running?', 0);
  }

  const text = await response.text();
  let data: Record<string, unknown> = {};
  try {
    data = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  } catch {
    data = {};
  }
  if (!response.ok) {
    throw new ApiError(typeof data.message === 'string' ? data.message : 'Image upload failed', response.status);
  }
  return data as unknown as { url: string; filename: string; size: number };
}

export interface SellerProductInput {
  name: string;
  brand: string;
  categorySlug: string;
  unit: string;
  price: number;
  mrp: number;
  stock: number;
  cost?: number | null;
  description?: string;
  imageUrl?: string;
  images?: string[];
  active?: boolean;
  tags?: string[];
  icon?: string;
  tone?: string;
  storeId?: string;
}

export interface SellerApplyInput {
  name: string;
  description?: string;
  phone?: string;
  email?: string;
  area: string;
  city: string;
  address: string;
  pincode: string;
  openingHours?: string;
  logoUrl?: string;
  coverUrl?: string;
}

export const api = {
  health: () => request<{ success: boolean; database: 'connected' | 'disconnected' }>('/api/health'),

  auth: {
    register: (input: { name: string; email: string; password: string; phone?: string }) =>
      request<{ success: boolean; user: User; token: string }>('/api/auth/register', { method: 'POST', body: input }),
    login: (input: { identifier: string; password: string }) =>
      request<{ success: boolean; user: User; token: string }>('/api/auth/login', { method: 'POST', body: input }),
    me: () => request<{ success: boolean; user: User }>('/api/auth/me'),
    logout: () => request<{ success: boolean }>('/api/auth/logout', { method: 'POST' }),
  },

  products: {
    list: (query: ProductQuery = {}) => request<ProductListResponse>(`/api/products${toQuery(query)}`),
    get: (idOrSlug: string) =>
      request<{ success: boolean; product: Product }>(`/api/products/${encodeURIComponent(idOrSlug)}`),
  },

  categories: {
    list: () => request<{ success: boolean; categories: Category[] }>('/api/categories'),
    get: (slug: string) =>
      request<{ success: boolean; category: Category }>(`/api/categories/${encodeURIComponent(slug)}`),
  },

  departments: {
    list: () => request<{ success: boolean; departments: Department[] }>('/api/departments'),
  },

  stores: {
    list: () => request<{ success: boolean; stores: Store[] }>('/api/stores'),
    get: (id: string) => request<{ success: boolean; store: Store }>(`/api/stores/${encodeURIComponent(id)}`),
  },

  coupons: {
    list: () => request<{ success: boolean; coupons: Coupon[] }>('/api/coupons'),
    validate: (code: string, subtotal: number) =>
      request<{ success: boolean; coupon: Coupon; discount: number; deliveryFee: number; total: number }>(
        '/api/coupons/validate',
        {
          method: 'POST',
          body: { code, subtotal },
        },
      ),
  },

  cart: {
    get: () => request<{ success: boolean; cart: CartPayload }>('/api/cart'),
    add: (productId: string, qty = 1) =>
      request<{ success: boolean; cart: CartPayload }>('/api/cart/items', {
        method: 'POST',
        body: { productId, qty },
      }),
    setQty: (productId: string, qty: number) =>
      request<{ success: boolean; cart: CartPayload }>(`/api/cart/items/${encodeURIComponent(productId)}`, {
        method: 'PATCH',
        body: { qty },
      }),
    remove: (productId: string) =>
      request<{ success: boolean; cart: CartPayload }>(`/api/cart/items/${encodeURIComponent(productId)}`, {
        method: 'DELETE',
      }),
    clear: () => request<{ success: boolean; cart: CartPayload }>('/api/cart', { method: 'DELETE' }),
  },

  orders: {
    create: (input: CreateOrderInput) =>
      request<{ success: boolean; order: Order }>('/api/orders', { method: 'POST', body: input }),
    list: (query: { status?: OrderStatus; all?: boolean; page?: number; limit?: number } = {}) => {
      const params = new URLSearchParams();
      if (query.status) params.set('status', query.status);
      if (query.all) params.set('all', 'true');
      if (query.page) params.set('page', String(query.page));
      if (query.limit) params.set('limit', String(query.limit));
      const suffix = params.toString();
      return request<{ success: boolean; orders: Order[]; total: number }>(`/api/orders${suffix ? `?${suffix}` : ''}`);
    },
    get: (idOrNumber: string) =>
      request<{ success: boolean; order: Order }>(`/api/orders/${encodeURIComponent(idOrNumber)}`),
    cancel: (idOrNumber: string) =>
      request<{ success: boolean; order: Order }>(`/api/orders/${encodeURIComponent(idOrNumber)}/cancel`, {
        method: 'POST',
      }),
    requestReturn: (idOrNumber: string) =>
      request<{ success: boolean; order: Order }>(`/api/orders/${encodeURIComponent(idOrNumber)}/return`, {
        method: 'POST',
      }),
    updateStatus: (idOrNumber: string, status: OrderStatus) =>
      request<{ success: boolean; order: Order }>(`/api/orders/${encodeURIComponent(idOrNumber)}/status`, {
        method: 'PATCH',
        body: { status },
      }),
  },

  users: {
    profile: () => request<{ success: boolean; user: User }>('/api/users/me'),
    updateProfile: (values: Partial<Pick<User, 'name' | 'email' | 'dob' | 'gender'>>) =>
      request<{ success: boolean; user: User }>('/api/users/me', { method: 'PATCH', body: values }),
    addresses: {
      list: () => request<{ success: boolean; addresses: Address[] }>('/api/users/me/addresses'),
      add: (address: Omit<Address, 'id'>) =>
        request<{ success: boolean; address: Address; user: User }>('/api/users/me/addresses', {
          method: 'POST',
          body: address,
        }),
      update: (id: string, values: Partial<Address>) =>
        request<{ success: boolean; user: User }>(`/api/users/me/addresses/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          body: values,
        }),
      remove: (id: string) =>
        request<{ success: boolean; user: User }>(`/api/users/me/addresses/${encodeURIComponent(id)}`, {
          method: 'DELETE',
        }),
    },
  },

  seller: {
    me: () =>
      request<{
        success: boolean;
        user: User;
        shops: SellerShop[];
        activeShops: SellerShop[];
        notificationPreferences: NotificationPreferences;
      }>('/api/seller/me'),
    apply: (input: SellerApplyInput) =>
      request<{ success: boolean; message: string; shop: SellerShop; user: User }>('/api/seller/apply', {
        method: 'POST',
        body: input,
      }),
    updateShop: (storeId: string, values: Partial<SellerShop>) =>
      request<{ success: boolean; shop: SellerShop }>(`/api/seller/shops/${encodeURIComponent(storeId)}`, {
        method: 'PATCH',
        body: values,
      }),
    uploadImage: uploadFile,
    dashboard: (query: { storeId?: string; granularity?: 'daily' | 'weekly' | 'monthly' } = {}) =>
      request<SellerDashboard>(`/api/seller/dashboard${sellerQuery(query)}`),
    finance: (query: { storeId?: string; period?: string } = {}) =>
      request<SellerFinance>(`/api/seller/finance${sellerQuery(query)}`),
    expenses: {
      list: (query: { storeId?: string; period?: string } = {}) =>
        request<{ success: boolean; expenses: SellerExpense[]; total: number }>(
          `/api/seller/expenses${sellerQuery(query)}`,
        ),
      create: (input: {
        storeId?: string;
        title: string;
        category?: string;
        amount: number;
        note?: string;
        spentAt?: string;
      }) =>
        request<{ success: boolean; expense: SellerExpense }>('/api/seller/expenses', {
          method: 'POST',
          body: input,
        }),
      remove: (expenseId: string, storeId?: string) =>
        request<{ success: boolean }>(
          `/api/seller/expenses/${encodeURIComponent(expenseId)}${sellerQuery({ storeId })}`,
          { method: 'DELETE' },
        ),
    },
    products: {
      list: (query: {
        storeId?: string;
        search?: string;
        status?: string;
        category?: string;
        page?: number;
        limit?: number;
      } = {}) =>
        request<{
          success: boolean;
          items: SellerProduct[];
          total: number;
          page: number;
          limit: number;
          pages: number;
        }>(`/api/seller/products${sellerQuery(query)}`),
      get: (idOrSlug: string, storeId?: string) =>
        request<{ success: boolean; product: SellerProduct }>(
          `/api/seller/products/${encodeURIComponent(idOrSlug)}${sellerQuery({ storeId })}`,
        ),
      create: (input: SellerProductInput) =>
        request<{ success: boolean; product: SellerProduct }>('/api/seller/products', {
          method: 'POST',
          body: input,
        }),
      update: (idOrSlug: string, input: Partial<SellerProductInput> & { expectedStock?: number }, storeId?: string) =>
        request<{ success: boolean; product: SellerProduct }>(
          `/api/seller/products/${encodeURIComponent(idOrSlug)}${sellerQuery({ storeId })}`,
          { method: 'PATCH', body: input },
        ),
      archive: (idOrSlug: string, storeId?: string) =>
        request<{ success: boolean; message: string; product: SellerProduct }>(
          `/api/seller/products/${encodeURIComponent(idOrSlug)}${sellerQuery({ storeId })}`,
          { method: 'DELETE' },
        ),
    },
    orders: {
      list: (query: {
        storeId?: string;
        status?: string;
        search?: string;
        page?: number;
        limit?: number;
      } = {}) =>
        request<{
          success: boolean;
          orders: SellerOrder[];
          total: number;
          page: number;
          limit: number;
          pages: number;
        }>(`/api/seller/orders${sellerQuery(query)}`),
      get: (idOrNumber: string, storeId?: string) =>
        request<{ success: boolean; order: SellerOrder }>(
          `/api/seller/orders/${encodeURIComponent(idOrNumber)}${sellerQuery({ storeId })}`,
        ),
      updateStatus: (idOrNumber: string, status: OrderStatus, storeId?: string) =>
        request<{ success: boolean; order: SellerOrder }>(
          `/api/seller/orders/${encodeURIComponent(idOrNumber)}/status${sellerQuery({ storeId })}`,
          { method: 'PATCH', body: { status } },
        ),
    },
    notifications: {
      list: (limit = 20) =>
        request<{ success: boolean; items: SellerNotification[]; unreadCount: number }>(
          `/api/seller/notifications${sellerQuery({ limit })}`,
        ),
      unreadCount: () =>
        request<{ success: boolean; unreadCount: number }>('/api/seller/notifications/unread-count'),
      markRead: (notificationId: string) =>
        request<{ success: boolean; notification: SellerNotification }>(
          `/api/seller/notifications/${encodeURIComponent(notificationId)}/read`,
          { method: 'PATCH' },
        ),
      markAllRead: () =>
        request<{ success: boolean; updated: number }>('/api/seller/notifications/read-all', {
          method: 'POST',
        }),
    },
    preferences: {
      get: () =>
        request<{ success: boolean; preferences: NotificationPreferences }>('/api/seller/notification-preferences'),
      update: (values: Partial<NotificationPreferences>) =>
        request<{ success: boolean; preferences: NotificationPreferences; user: User }>(
          '/api/seller/notification-preferences',
          { method: 'PATCH', body: values },
        ),
    },
  },
};
