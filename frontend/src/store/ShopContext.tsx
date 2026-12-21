import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  coupons,
  productById,
  products,
  resolveProductId,
  serviceablePincodes,
  storeById,
  stores,
} from '../data';
import { ApiError, api, getToken, setToken, type CartPayload } from '../lib/api';
import { formatPrice } from '../lib/format';
import type {
  Address,
  CartItem,
  FulfillmentMode,
  Order,
  OrderStatus,
  PaymentMethod,
  ToastMessage,
  User,
} from '../types';
import { useCatalog } from './CatalogContext';

interface Totals {
  subtotal: number;
  discount: number;
  deliveryFee: number;
  handlingFee: number;
  total: number;
  itemCount: number;
}

interface LocalState {
  mode: FulfillmentMode | null;
  storeId: string | null;
  addressId: string | null;
  deliveryPincode: string;
  favorites: string[];
  recentSearches: string[];
  guestCart: CartItem[];
  cachedUser: User | null;
}

interface PlaceOrderInput {
  slot: string;
  paymentMethod: PaymentMethod;
}

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

interface ShopContextValue {
  user: User | null;
  authLoading: boolean;
  ordersLoading: boolean;
  mode: FulfillmentMode | null;
  storeId: string | null;
  addressId: string | null;
  deliveryPincode: string;
  addresses: Address[];
  cart: CartItem[];
  orders: Order[];
  favorites: string[];
  couponCode: string | null;
  recentSearches: string[];
  totals: Totals;
  selectedAddress: Address | null;
  selectedStore: ReturnType<typeof storeById> | null;
  cartCount: number;
  points: number;
  authOpen: boolean;
  locationOpen: boolean;
  toasts: ToastMessage[];
  setAuthOpen: (open: boolean) => void;
  setLocationOpen: (open: boolean) => void;
  notify: (message: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: number) => void;
  login: (identifier: string, password: string) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateProfile: (values: Partial<Pick<User, 'name' | 'email' | 'dob' | 'gender'>>) => Promise<boolean>;
  addAddress: (address: Omit<Address, 'id'>) => Promise<string | null>;
  updateAddress: (id: string, values: Partial<Address>) => Promise<boolean>;
  removeAddress: (id: string) => Promise<boolean>;
  setDefaultAddress: (id: string) => Promise<boolean>;
  choosePickup: (storeId: string) => void;
  chooseDelivery: (pincode: string) => boolean;
  clearFulfillment: () => void;
  addToCart: (productId: string, qty?: number) => Promise<'added' | 'limit' | 'unavailable'>;
  setQty: (productId: string, qty: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  toggleFavorite: (productId: string) => void;
  applyCoupon: (code: string) => Promise<{ ok: boolean; message: string }>;
  removeCoupon: () => void;
  placeOrder: (input: PlaceOrderInput) => Promise<Order | null>;
  cancelOrder: (orderId: string) => Promise<void>;
  requestReturn: (orderId: string) => Promise<void>;
  advanceOrder: (orderId: string) => Promise<void>;
  addRecentSearch: (query: string) => void;
}

const STORAGE_KEY = 'daily-basket-state-v1';

const defaultLocalState = (): LocalState => ({
  mode: null,
  storeId: null,
  addressId: null,
  deliveryPincode: '',
  favorites: [],
  recentSearches: [],
  guestCart: [],
  cachedUser: null,
});

const loadLocalState = (): LocalState => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultLocalState();
    const parsed = JSON.parse(raw) as Partial<LocalState> & { cart?: CartItem[] };
    const guestCart = Array.isArray(parsed.guestCart)
      ? parsed.guestCart
      : Array.isArray(parsed.cart)
        ? parsed.cart
        : [];
    return {
      mode: parsed.mode === 'delivery' || parsed.mode === 'pickup' ? parsed.mode : null,
      storeId: typeof parsed.storeId === 'string' ? parsed.storeId : null,
      addressId: typeof parsed.addressId === 'string' ? parsed.addressId : null,
      deliveryPincode: typeof parsed.deliveryPincode === 'string' ? parsed.deliveryPincode : '',
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      recentSearches: Array.isArray(parsed.recentSearches) ? parsed.recentSearches : [],
      guestCart: guestCart.filter((item) => item && typeof item.productId === 'string' && Number(item.qty) > 0),
      cachedUser: parsed.cachedUser && typeof parsed.cachedUser === 'object' ? parsed.cachedUser : null,
    };
  } catch {
    return defaultLocalState();
  }
};

const normalizeOrder = (order: Order): Order => ({
  ...order,
  id: order.orderNumber || order.id,
});

const ShopContext = createContext<ShopContextValue | null>(null);

export function ShopProvider({ children }: { children: ReactNode }) {
  const { version: catalogVersion, error: catalogError } = useCatalog();
  const [local, setLocal] = useState<LocalState>(loadLocalState);
  const [user, setUser] = useState<User | null>(() => (getToken() ? local.cachedUser : null));
  const [authLoading, setAuthLoading] = useState(() => Boolean(getToken()));
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [cart, setCart] = useState<CartItem[]>(local.guestCart);
  const [orders, setOrders] = useState<Order[]>([]);
  const [couponCode, setCouponCode] = useState<string | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const lastCatalogError = useRef<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(local));
    } catch {
      // Browser storage can be unavailable in private mode.
    }
  }, [local]);

  useEffect(() => {
    if (user) return;
    setLocal((current) => {
      if (current.guestCart === cart) return current;
      return { ...current, guestCart: cart };
    });
  }, [cart, user]);

  useEffect(() => {
    setCart((current) =>
      current
        .map((item) => ({ ...item, productId: resolveProductId(item.productId) }))
        .filter((item) => Boolean(productById(item.productId))),
    );
    setLocal((current) => ({
      ...current,
      guestCart: current.guestCart
        .map((item) => ({ ...item, productId: resolveProductId(item.productId) }))
        .filter((item) => Boolean(productById(item.productId))),
      favorites: current.favorites
        .map((id) => resolveProductId(id))
        .filter((id) => Boolean(productById(id))),
    }));
  }, [catalogVersion]);

  const notify = useCallback((message: string, tone: ToastMessage['tone'] = 'success') => {
    const id = Date.now() + Math.round(Math.random() * 1000);
    setToasts((current) => [...current.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 3600);
  }, []);

  useEffect(() => {
    if (!catalogError || catalogError === lastCatalogError.current) return;
    lastCatalogError.current = catalogError;
    notify(catalogError, 'error');
  }, [catalogError, notify]);

  const dismissToast = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const applyServerCart = useCallback((payload: CartPayload) => {
    setCart(payload.items.map((item) => ({ productId: item.productId, qty: item.qty })));
  }, []);

  const refreshAccount = useCallback(async () => {
    const [cartResult, ordersResult, addressesResult] = await Promise.allSettled([
      api.cart.get(),
      api.orders.list({ limit: 100 }),
      api.users.addresses.list(),
    ]);

    if (cartResult.status === 'fulfilled') applyServerCart(cartResult.value.cart);
    else setCart([]);

    if (ordersResult.status === 'fulfilled') {
      setOrders(ordersResult.value.orders.map(normalizeOrder));
    }

    if (addressesResult.status === 'fulfilled') {
      setAddresses(addressesResult.value.addresses);
    }
  }, [applyServerCart]);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setAuthLoading(false);
      return;
    }

    let active = true;
    (async () => {
      try {
        const result = await api.auth.me();
        if (!active) return;
        setUser(result.user);
        setLocal((current) => ({ ...current, cachedUser: result.user }));
        setOrdersLoading(true);
        await refreshAccount();
      } catch (error) {
        if (!active) return;
        if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
          setToken(null);
          setUser(null);
          setAddresses([]);
          setOrders([]);
          setCart([]);
          setLocal((current) => ({ ...current, cachedUser: null }));
        }
      } finally {
        if (active) {
          setAuthLoading(false);
          setOrdersLoading(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [refreshAccount]);

  const finishAuth = useCallback(async (nextUser: User, token: string) => {
    setToken(token);
    setUser(nextUser);
    setLocal((current) => ({ ...current, cachedUser: nextUser, addressId: null }));

    for (const item of local.guestCart) {
      const productId = resolveProductId(item.productId);
      if (!productById(productId)) continue;
      try {
        await api.cart.add(productId, item.qty);
      } catch {
        // A stale guest item should not block the rest of the basket merge.
      }
    }
    if (local.guestCart.length > 0) {
      setLocal((current) => ({ ...current, guestCart: [] }));
    }

    setOrdersLoading(true);
    try {
      await refreshAccount();
    } finally {
      setOrdersLoading(false);
    }
  }, [local.guestCart, refreshAccount]);

  const login = useCallback(async (identifier: string, password: string) => {
    const result = await api.auth.login({ identifier, password });
    await finishAuth(result.user, result.token);
    setAuthOpen(false);
    notify(`Welcome back${result.user.name ? `, ${result.user.name.split(' ')[0]}` : ''}.`, 'success');
  }, [finishAuth, notify]);

  const register = useCallback(async (input: RegisterInput) => {
    const result = await api.auth.register(input);
    await finishAuth(result.user, result.token);
    setAuthOpen(false);
    notify('Account created. Your basket is ready.', 'success');
  }, [finishAuth, notify]);

  const signOut = useCallback(async () => {
    try {
      await api.auth.logout();
    } catch {
      // The token is stateless, so local sign-out still succeeds offline.
    }
    setToken(null);
    setUser(null);
    setAddresses([]);
    setOrders([]);
    setCart([]);
    setCouponCode(null);
    setLocal((current) => ({ ...current, cachedUser: null, addressId: null, guestCart: [] }));
    notify('Signed out', 'info');
  }, [notify]);

  const refreshUser = useCallback(async () => {
    if (!getToken()) return;
    try {
      const result = await api.auth.me();
      setUser(result.user);
      setLocal((current) => ({ ...current, cachedUser: result.user }));
    } catch (error) {
      if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
        setToken(null);
        setUser(null);
        setLocal((current) => ({ ...current, cachedUser: null }));
      }
    }
  }, []);

  const updateProfile = useCallback(async (values: Partial<Pick<User, 'name' | 'email' | 'dob' | 'gender'>>) => {
    try {
      const result = await api.users.updateProfile(values);
      setUser(result.user);
      setLocal((current) => ({ ...current, cachedUser: result.user }));
      notify('Profile updated', 'success');
      return true;
    } catch (error) {
      notify(error instanceof ApiError ? error.message : 'Could not update your profile', 'error');
      return false;
    }
  }, [notify]);

  const addAddress = useCallback(async (address: Omit<Address, 'id'>) => {
    if (!user) {
      setAuthOpen(true);
      notify('Sign in to save an address', 'info');
      return null;
    }
    try {
      const result = await api.users.addresses.add(address);
      setAddresses(result.user.addresses ?? []);
      setLocal((current) => ({ ...current, addressId: result.address.id }));
      notify('Address saved', 'success');
      return result.address.id;
    } catch (error) {
      notify(error instanceof ApiError ? error.message : 'Could not save that address', 'error');
      return null;
    }
  }, [notify, user]);

  const updateAddress = useCallback(async (id: string, values: Partial<Address>) => {
    try {
      const result = await api.users.addresses.update(id, values);
      setAddresses(result.user.addresses ?? []);
      notify('Address updated', 'success');
      return true;
    } catch (error) {
      notify(error instanceof ApiError ? error.message : 'Could not update that address', 'error');
      return false;
    }
  }, [notify]);

  const removeAddress = useCallback(async (id: string) => {
    try {
      const result = await api.users.addresses.remove(id);
      setAddresses(result.user.addresses ?? []);
      setLocal((current) => ({
        ...current,
        addressId: current.addressId === id ? null : current.addressId,
      }));
      notify('Address removed', 'info');
      return true;
    } catch (error) {
      notify(error instanceof ApiError ? error.message : 'Could not remove that address', 'error');
      return false;
    }
  }, [notify]);

  const setDefaultAddress = useCallback(async (id: string) => {
    setLocal((current) => ({ ...current, addressId: id }));
    const address = addresses.find((entry) => entry.id === id);
    if (!address) return true;
    try {
      const result = await api.users.addresses.update(id, { ...address, isDefault: true });
      setAddresses(result.user.addresses ?? []);
      notify('Default address updated', 'success');
      return true;
    } catch (error) {
      notify(error instanceof ApiError ? error.message : 'Could not update the default address', 'error');
      return false;
    }
  }, [addresses, notify]);

  const choosePickup = useCallback((storeId: string) => {
    setLocal((current) => ({ ...current, mode: 'pickup', storeId }));
    setLocationOpen(false);
    const store = storeById(storeId);
    notify(store ? `Pickup set to ${store.area}` : 'Pickup store set', 'success');
  }, [notify]);

  const chooseDelivery = useCallback((pincode: string) => {
    if (!serviceablePincodes.includes(pincode)) return false;
    const store = stores.find((entry) => entry.pincode === pincode) ?? stores[0];
    if (!store) return false;
    setLocal((current) => ({ ...current, mode: 'delivery', storeId: store.id, deliveryPincode: pincode }));
    setLocationOpen(false);
    notify(`Delivery available in ${pincode}`, 'success');
    return true;
  }, [notify]);

  const clearFulfillment = useCallback(() => {
    setLocal((current) => ({ ...current, mode: null, storeId: null, deliveryPincode: '' }));
  }, []);

  const addToCart = useCallback(async (productId: string, qty = 1): Promise<'added' | 'limit' | 'unavailable'> => {
    const resolvedId = resolveProductId(productId);
    const product = productById(resolvedId);
    if (!product || product.stock <= 0) {
      notify('That item is out of stock', 'error');
      return 'unavailable';
    }
    const existing = cart.find((item) => item.productId === resolvedId);
    if ((existing?.qty ?? 0) + qty > product.stock) {
      notify(`Only ${product.stock} left at this store`, 'error');
      return 'limit';
    }

    if (!user) {
      setCart((current) => {
        const currentItem = current.find((item) => item.productId === resolvedId);
        return currentItem
          ? current.map((item) => (item.productId === resolvedId ? { ...item, qty: item.qty + qty } : item))
          : [...current, { productId: resolvedId, qty }];
      });
      notify(`${product.name} added to basket`, 'success');
      return 'added';
    }

    try {
      const result = await api.cart.add(resolvedId, qty);
      applyServerCart(result.cart);
      notify(`${product.name} added to basket`, 'success');
      return 'added';
    } catch (error) {
      notify(error instanceof ApiError ? error.message : 'Could not add that item', 'error');
      return 'unavailable';
    }
  }, [applyServerCart, cart, notify, user]);

  const setQty = useCallback(async (productId: string, qty: number) => {
    const resolvedId = resolveProductId(productId);
    const product = productById(resolvedId);
    if (!product) return;
    const capped = Math.min(Math.max(qty, 0), product.stock);

    if (!user) {
      setCart((current) =>
        capped <= 0
          ? current.filter((item) => item.productId !== resolvedId)
          : current.map((item) => (item.productId === resolvedId ? { ...item, qty: capped } : item)),
      );
      if (capped < qty) notify(`Only ${product.stock} available`, 'error');
      return;
    }

    try {
      const result = capped <= 0
        ? await api.cart.remove(resolvedId)
        : await api.cart.setQty(resolvedId, capped);
      applyServerCart(result.cart);
      if (capped < qty) notify(`Only ${product.stock} available`, 'error');
    } catch (error) {
      notify(error instanceof ApiError ? error.message : 'Could not update that item', 'error');
    }
  }, [applyServerCart, notify, user]);

  const removeFromCart = useCallback(async (productId: string) => {
    const resolvedId = resolveProductId(productId);
    if (!user) {
      setCart((current) => current.filter((item) => item.productId !== resolvedId));
      notify('Item removed', 'info');
      return;
    }
    try {
      const result = await api.cart.remove(resolvedId);
      applyServerCart(result.cart);
      notify('Item removed', 'info');
    } catch (error) {
      notify(error instanceof ApiError ? error.message : 'Could not remove that item', 'error');
    }
  }, [applyServerCart, notify, user]);

  const clearCart = useCallback(async () => {
    if (!user) {
      setCart([]);
      setCouponCode(null);
      return;
    }
    try {
      const result = await api.cart.clear();
      applyServerCart(result.cart);
      setCouponCode(null);
    } catch (error) {
      notify(error instanceof ApiError ? error.message : 'Could not clear the basket', 'error');
    }
  }, [applyServerCart, notify, user]);

  const toggleFavorite = useCallback((productId: string) => {
    const resolvedId = resolveProductId(productId);
    setLocal((current) => {
      const exists = current.favorites.includes(resolvedId);
      if (!exists) notify('Saved to favourites', 'success');
      return {
        ...current,
        favorites: exists
          ? current.favorites.filter((id) => id !== resolvedId)
          : [...current.favorites, resolvedId],
      };
    });
  }, [notify]);

  const totals = useMemo<Totals>(() => {
    const subtotal = cart.reduce((sum, item) => {
      const product = productById(item.productId);
      return sum + (product ? product.price * item.qty : 0);
    }, 0);
    const activeCoupon = couponCode ? coupons.find((coupon) => coupon.code === couponCode) : null;
    let discount = 0;
    if (activeCoupon && subtotal >= activeCoupon.minOrder) {
      if (activeCoupon.kind === 'percent') {
        discount = Math.min(Math.round((subtotal * activeCoupon.value) / 100), activeCoupon.maxDiscount ?? Infinity);
      } else if (activeCoupon.kind === 'flat') {
        discount = activeCoupon.value;
      }
    }
    let deliveryFee = local.mode === 'delivery' ? (subtotal >= 499 ? 0 : 39) : 0;
    if (activeCoupon?.kind === 'shipping' && local.mode === 'delivery') deliveryFee = 0;
    const handlingFee = subtotal > 0 ? 5 : 0;
    const total = Math.max(0, subtotal - discount) + deliveryFee + handlingFee;
    return {
      subtotal,
      discount,
      deliveryFee,
      handlingFee,
      total,
      itemCount: cart.reduce((sum, item) => sum + item.qty, 0),
    };
  }, [cart, catalogVersion, couponCode, local.mode]);

  useEffect(() => {
    if (!couponCode) return;
    const coupon = coupons.find((entry) => entry.code === couponCode);
    if (!coupon || totals.subtotal < coupon.minOrder) setCouponCode(null);
  }, [couponCode, totals.subtotal]);

  const applyCoupon = useCallback(async (code: string) => {
    const normalized = code.trim().toUpperCase();
    if (!normalized) return { ok: false, message: 'Enter a coupon code.' };

    try {
      const result = await api.coupons.validate(normalized, totals.subtotal);
      setCouponCode(normalized);
      const saving = result.discount > 0 ? ` You save ₹${formatPrice(result.discount)}.` : '';
      return { ok: true, message: `${normalized} applied.${saving}` };
    } catch (error) {
      if (error instanceof ApiError && error.status === 0) {
        const coupon = coupons.find((entry) => entry.code === normalized);
        if (!coupon) return { ok: false, message: 'That coupon code is not valid.' };
        if (totals.subtotal < coupon.minOrder) {
          return {
            ok: false,
            message: `Add ₹${formatPrice(coupon.minOrder - totals.subtotal)} more to use ${coupon.code}.`,
          };
        }
        setCouponCode(normalized);
        return { ok: true, message: `${normalized} applied.` };
      }
      return {
        ok: false,
        message: error instanceof ApiError ? error.message : 'Could not validate that coupon.',
      };
    }
  }, [totals.subtotal]);

  const removeCoupon = useCallback(() => {
    setCouponCode(null);
  }, []);

  const selectedAddress = useMemo(
    () => addresses.find((address) => address.id === local.addressId) ?? addresses.find((address) => address.isDefault) ?? null,
    [addresses, local.addressId],
  );

  const selectedStore = useMemo(
    () => (local.storeId ? storeById(local.storeId) ?? null : null),
    [catalogVersion, local.storeId],
  );

  const placeOrder = useCallback(async (input: PlaceOrderInput): Promise<Order | null> => {
    if (!user || !local.mode || !local.storeId || cart.length === 0) return null;
    if (local.mode === 'delivery' && !selectedAddress) return null;

    const activeCoupon = couponCode
      ? coupons.find((coupon) => coupon.code === couponCode && totals.subtotal >= coupon.minOrder)
      : null;

    try {
      const result = await api.orders.create({
        mode: local.mode,
        slot: input.slot,
        paymentMethod: input.paymentMethod,
        storeId: local.storeId,
        ...(local.mode === 'delivery' && selectedAddress ? { addressId: selectedAddress.id } : {}),
        ...(activeCoupon ? { couponCode: activeCoupon.code } : {}),
      });
      const order = normalizeOrder(result.order);
      setOrders((current) => [order, ...current]);
      setCart([]);
      setCouponCode(null);
      notify('Order placed. No real payment was taken.', 'success');
      return order;
    } catch (error) {
      notify(error instanceof ApiError ? error.message : 'Could not place the order', 'error');
      return null;
    }
  }, [cart.length, couponCode, local.mode, local.storeId, notify, selectedAddress, totals.subtotal, user]);

  const cancelOrder = useCallback(async (orderId: string) => {
    try {
      const result = await api.orders.cancel(orderId);
      const updated = normalizeOrder(result.order);
      setOrders((current) => current.map((order) => (order.id === orderId ? updated : order)));
      notify('Order cancelled', 'info');
    } catch (error) {
      notify(error instanceof ApiError ? error.message : 'Could not cancel that order', 'error');
    }
  }, [notify]);

  const requestReturn = useCallback(async (orderId: string) => {
    try {
      const result = await api.orders.requestReturn(orderId);
      const updated = normalizeOrder(result.order);
      setOrders((current) => current.map((order) => (order.id === orderId ? updated : order)));
      notify('Return requested', 'success');
    } catch (error) {
      notify(error instanceof ApiError ? error.message : 'Could not request a return', 'error');
    }
  }, [notify]);

  const advanceOrder = useCallback(async (orderId: string) => {
    if (user?.role !== 'admin') {
      notify('Only an administrator can change order status', 'info');
      return;
    }
    const order = orders.find((entry) => entry.id === orderId);
    if (!order) return;
    const sequence: OrderStatus[] = ['placed', 'packed', 'out_for_delivery', 'delivered'];
    const index = sequence.indexOf(order.status);
    const next = index >= 0 ? sequence[index + 1] : undefined;
    if (!next) return;

    try {
      const result = await api.orders.updateStatus(orderId, next);
      const updated = normalizeOrder(result.order);
      setOrders((current) => current.map((entry) => (entry.id === orderId ? updated : entry)));
      notify('Order status advanced', 'info');
    } catch (error) {
      notify(error instanceof ApiError ? error.message : 'Could not update the order status', 'error');
    }
  }, [notify, orders, user]);

  const addRecentSearch = useCallback((query: string) => {
    const value = query.trim();
    if (!value) return;
    setLocal((current) => ({
      ...current,
      recentSearches: [value, ...current.recentSearches.filter((entry) => entry.toLowerCase() !== value.toLowerCase())].slice(0, 6),
    }));
  }, []);

  const points = useMemo(() => {
    const eligible = orders.filter((order) => order.status !== 'cancelled');
    return 120 + Math.floor(eligible.reduce((sum, order) => sum + order.total, 0) / 100) * 2;
  }, [orders]);

  const value: ShopContextValue = {
    user,
    authLoading,
    ordersLoading,
    mode: local.mode,
    storeId: local.storeId,
    addressId: local.addressId,
    deliveryPincode: local.deliveryPincode,
    addresses,
    cart,
    orders,
    favorites: local.favorites,
    couponCode,
    recentSearches: local.recentSearches,
    totals,
    selectedAddress,
    selectedStore,
    cartCount: totals.itemCount,
    points,
    authOpen,
    locationOpen,
    toasts,
    setAuthOpen,
    setLocationOpen,
    notify,
    dismissToast,
    login,
    register,
    signOut,
    refreshUser,
    updateProfile,
    addAddress,
    updateAddress,
    removeAddress,
    setDefaultAddress,
    choosePickup,
    chooseDelivery,
    clearFulfillment,
    addToCart,
    setQty,
    removeFromCart,
    clearCart,
    toggleFavorite,
    applyCoupon,
    removeCoupon,
    placeOrder,
    cancelOrder,
    requestReturn,
    advanceOrder,
    addRecentSearch,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const context = useContext(ShopContext);
  if (!context) throw new Error('useShop must be used inside ShopProvider');
  return context;
}

export { products };
