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
import { api, getToken } from '../lib/api';
import { playAlertSound, primeAlertAudio } from '../lib/alertSounds';
import type {
  NotificationPreferences,
  SellerNotification,
  SellerShop,
  User,
} from '../types';
import { useShop } from './ShopContext';

const POLL_MS = 15000;
const SELECTED_SHOP_KEY = 'daily-basket-seller-shop';

interface SellerContextValue {
  loading: boolean;
  error: string | null;
  sellerUser: User | null;
  shops: SellerShop[];
  activeShops: SellerShop[];
  shopId: string | null;
  setShopId: (id: string) => void;
  notifications: SellerNotification[];
  unreadCount: number;
  preferences: NotificationPreferences;
  permission: NotificationPermission | 'unsupported';
  audioReady: boolean;
  refresh: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
  updatePreferences: (values: Partial<NotificationPreferences>) => Promise<boolean>;
  previewSound: (sound?: NotificationPreferences['sound'], volume?: number) => Promise<void>;
  requestNotificationPermission: () => Promise<NotificationPermission | 'unsupported'>;
}

const defaultPreferences: NotificationPreferences = {
  soundEnabled: true,
  sound: 'chime',
  volume: 0.7,
  browserNotifications: true,
};

const SellerContext = createContext<SellerContextValue | null>(null);

function initialPermission(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  return Notification.permission;
}

export function SellerProvider({ children }: { children: ReactNode }) {
  const { user, notify, refreshUser } = useShop();
  const [loading, setLoading] = useState(Boolean(getToken()));
  const [error, setError] = useState<string | null>(null);
  const [sellerUser, setSellerUser] = useState<User | null>(null);
  const [shops, setShops] = useState<SellerShop[]>([]);
  const [activeShops, setActiveShops] = useState<SellerShop[]>([]);
  const [shopId, setShopIdState] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<SellerNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [preferences, setPreferences] = useState<NotificationPreferences>(defaultPreferences);
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>(initialPermission);
  const [audioReady, setAudioReady] = useState(false);
  const preferencesRef = useRef(preferences);
  const initializedNotifications = useRef(false);

  useEffect(() => {
    preferencesRef.current = preferences;
  }, [preferences]);

  const chooseShop = useCallback((next: SellerShop[]) => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(SELECTED_SHOP_KEY);
    } catch {
      saved = null;
    }
    const selected = next.find((shop) => shop.id === saved) || next[0] || null;
    setShopIdState(selected?.id || null);
  }, []);

  const refresh = useCallback(async () => {
    if (!getToken()) {
      setLoading(false);
      setSellerUser(null);
      setShops([]);
      setActiveShops([]);
      setShopIdState(null);
      return;
    }
    setLoading(true);
    try {
      const result = await api.seller.me();
      setSellerUser(result.user);
      setShops(result.shops);
      setActiveShops(result.activeShops);
      setPreferences({ ...defaultPreferences, ...result.notificationPreferences });
      chooseShop(result.activeShops);
      setError(null);
      await refreshUser();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load your shop');
    } finally {
      setLoading(false);
    }
  }, [chooseShop, refreshUser]);

  useEffect(() => {
    void refresh();
  }, [refresh, user?.id]);

  const setShopId = useCallback((id: string) => {
    setShopIdState(id);
    try {
      localStorage.setItem(SELECTED_SHOP_KEY, id);
    } catch {
      // Local storage may be unavailable.
    }
  }, []);

  const seenKey = useCallback(
    () => `daily-basket-seller-seen-${sellerUser?.id || user?.id || 'guest'}`,
    [sellerUser?.id, user?.id],
  );

  const readSeen = useCallback((): string[] => {
    try {
      const raw = localStorage.getItem(seenKey());
      const parsed = raw ? (JSON.parse(raw) as unknown) : [];
      return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
    } catch {
      return [];
    }
  }, [seenKey]);

  const writeSeen = useCallback((ids: string[]) => {
    try {
      localStorage.setItem(seenKey(), JSON.stringify(ids.slice(-200)));
    } catch {
      // Local storage may be unavailable.
    }
  }, [seenKey]);

  const announce = useCallback((incoming: SellerNotification[]) => {
    const byOrder = new Map<string, SellerNotification>();
    for (const item of incoming) {
      if (!byOrder.has(item.orderNumber)) byOrder.set(item.orderNumber, item);
    }
    const first = [...byOrder.values()][0];
    if (first) {
      notify(`New order ${first.orderNumber} - ${first.message.replace(/^.*?·\s*/, '')}`, 'info');
    }

    const prefs = preferencesRef.current;
    if (prefs.soundEnabled) {
      void playAlertSound(prefs.sound, prefs.volume);
    }
    if (prefs.browserNotifications && permission === 'granted' && typeof window !== 'undefined' && 'Notification' in window) {
      for (const item of byOrder.values()) {
        try {
          new Notification(item.title, {
            body: item.message,
            tag: `daily-basket-${item.orderNumber}`,
          });
        } catch {
          // Some browsers disable the constructor even when permission is granted.
        }
      }
    }
  }, [notify, permission]);

  const refreshNotifications = useCallback(async (options: { announceNew?: boolean } = {}) => {
    if (!getToken()) return;
    try {
      const result = await api.seller.notifications.list(20);
      setNotifications(result.items);
      setUnreadCount(result.unreadCount);

      const seen = new Set(readSeen());
      const unseen = result.items.filter((item) => !seen.has(item.id));

      if (!initializedNotifications.current) {
        initializedNotifications.current = true;
        writeSeen([...new Set([...seen, ...result.items.map((item) => item.id)])]);
        return;
      }

      if (unseen.length) {
        writeSeen([...new Set([...seen, ...unseen.map((item) => item.id)])]);
        if (options.announceNew) announce(unseen);
      }
    } catch {
      // Polling failures stay quiet; the next interval retries.
    }
  }, [announce, readSeen, writeSeen]);

  useEffect(() => {
    if (!activeShops.length) return undefined;
    initializedNotifications.current = false;
    void refreshNotifications();
    const timer = window.setInterval(() => {
      void refreshNotifications({ announceNew: true });
    }, POLL_MS);
    return () => window.clearInterval(timer);
  }, [activeShops.length, refreshNotifications]);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible' && activeShops.length) {
        void refreshNotifications({ announceNew: true });
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [activeShops.length, refreshNotifications]);

  const markRead = useCallback(async (id: string) => {
    try {
      await api.seller.notifications.markRead(id);
      setNotifications((current) => current.map((item) => (item.id === id ? { ...item, readAt: new Date().toISOString() } : item)));
      setUnreadCount((current) => Math.max(0, current - 1));
    } catch {
      // Keep the UI usable if the request fails.
    }
  }, []);

  const markAllRead = useCallback(async () => {
    try {
      await api.seller.notifications.markAllRead();
      setNotifications((current) => current.map((item) => ({ ...item, readAt: item.readAt || new Date().toISOString() })));
      setUnreadCount(0);
    } catch {
      // Keep the UI usable if the request fails.
    }
  }, []);

  const updatePreferences = useCallback(async (values: Partial<NotificationPreferences>) => {
    const optimistic = { ...preferencesRef.current, ...values };
    setPreferences(optimistic);
    try {
      const result = await api.seller.preferences.update(values);
      setPreferences(result.preferences);
      return true;
    } catch (cause) {
      setPreferences(preferencesRef.current);
      notify(cause instanceof Error ? cause.message : 'Could not save alert settings', 'error');
      return false;
    }
  }, [notify]);

  const previewSound = useCallback(async (sound = preferencesRef.current.sound, volume = preferencesRef.current.volume) => {
    const unlocked = await primeAlertAudio();
    setAudioReady(unlocked);
    await playAlertSound(sound, volume);
  }, []);

  const requestNotificationPermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermission('unsupported');
      return 'unsupported' as const;
    }
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      return result;
    } catch {
      setPermission(Notification.permission);
      return Notification.permission;
    }
  }, []);

  const value = useMemo<SellerContextValue>(() => ({
    loading,
    error,
    sellerUser,
    shops,
    activeShops,
    shopId,
    setShopId,
    notifications,
    unreadCount,
    preferences,
    permission,
    audioReady,
    refresh,
    refreshNotifications,
    markRead,
    markAllRead,
    updatePreferences,
    previewSound,
    requestNotificationPermission,
  }), [
    activeShops,
    audioReady,
    error,
    loading,
    markAllRead,
    markRead,
    notifications,
    permission,
    preferences,
    previewSound,
    refresh,
    refreshNotifications,
    requestNotificationPermission,
    sellerUser,
    shopId,
    shops,
    unreadCount,
    updatePreferences,
  ]);

  return <SellerContext.Provider value={value}>{children}</SellerContext.Provider>;
}

export function useSeller() {
  const context = useContext(SellerContext);
  if (!context) throw new Error('useSeller must be used inside SellerProvider');
  return context;
}
