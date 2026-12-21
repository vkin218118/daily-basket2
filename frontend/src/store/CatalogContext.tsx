import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { hydrateCatalog } from '../data';
import { ApiError, api } from '../lib/api';

interface CatalogContextValue {
  version: number;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [version, setVersion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [productResult, categoryResult, departmentResult, storeResult, couponResult] = await Promise.all([
        api.products.list({ limit: 100 }),
        api.categories.list(),
        api.departments.list(),
        api.stores.list(),
        api.coupons.list(),
      ]);

      hydrateCatalog({
        products: productResult.items,
        categories: categoryResult.categories,
        departments: departmentResult.departments,
        stores: storeResult.stores,
        coupons: couponResult.coupons,
      });
      setError(null);
      setVersion((current) => current + 1);
    } catch (cause) {
      setError(
        cause instanceof ApiError
          ? cause.message
          : 'Live catalogue unavailable. Showing the bundled catalogue.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo<CatalogContextValue>(
    () => ({ version, loading, error, refresh }),
    [error, loading, refresh, version],
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const context = useContext(CatalogContext);
  if (!context) throw new Error('useCatalog must be used inside CatalogProvider');
  return context;
}
