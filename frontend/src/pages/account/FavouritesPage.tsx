import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { productById } from '../../data';
import { EmptyState } from '../../components/EmptyState';
import { ProductCard } from '../../components/ProductCard';
import { useShop } from '../../store/ShopContext';

export function FavouritesPage() {
  const { favorites, user } = useShop();
  const products = favorites.map((id) => productById(id)).filter((product): product is NonNullable<typeof product> => Boolean(product));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Saved for later</p>
          <h2 className="mt-1 font-display text-2xl font-semibold">The good ones, kept close.</h2>
        </div>
        <span className="text-[11px] text-muted">{products.length} saved</span>
      </div>

      {products.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Nothing saved yet"
          body="Tap the heart on anything useful and it will wait here for the next shop."
          action={<Link to="/categories" className="btn-primary">Find something good</Link>}
        />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {!user && products.length > 0 && (
        <p className="text-center text-[11px] text-muted">
          Saved on this device. Sign in when you are ready to keep addresses and orders together too.
        </p>
      )}
    </div>
  );
}
