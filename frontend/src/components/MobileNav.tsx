import { Home, LayoutGrid, Search, ShoppingBasket, UserRound } from 'lucide-react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { cx } from '../lib/format';
import { useShop } from '../store/ShopContext';

const links = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/categories', label: 'Shop', icon: LayoutGrid },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/cart', label: 'Basket', icon: ShoppingBasket },
];

export function MobileNav() {
  const { cartCount, user, setAuthOpen } = useShop();
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <nav className="safe-bottom fixed inset-x-0 bottom-0 z-50 border-t border-line bg-paper/95 px-2 pt-1.5 backdrop-blur-xl lg:hidden">
      <div className="mx-auto grid max-w-lg grid-cols-5">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) =>
              cx(
                'relative flex flex-col items-center gap-1 rounded-xl px-1 py-1.5 text-[10px] font-medium transition',
                isActive ? 'text-forest' : 'text-muted hover:text-ink',
              )
            }
          >
            <span className="relative">
              <link.icon className="h-[19px] w-[19px]" strokeWidth={1.8} />
              {link.to === '/cart' && cartCount > 0 && (
                <span className="absolute -right-2.5 -top-2 grid h-4 min-w-4 place-items-center rounded-full bg-coral px-1 text-[9px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </span>
            {link.label}
          </NavLink>
        ))}
        <button
          type="button"
          onClick={() => {
            if (user) navigate('/account');
            else setAuthOpen(true);
          }}
          className={cx(
            'flex flex-col items-center gap-1 rounded-xl px-1 py-1.5 text-[10px] font-medium transition',
            location.pathname.startsWith('/account') ? 'text-forest' : 'text-muted hover:text-ink',
          )}
        >
          <UserRound className="h-[19px] w-[19px]" strokeWidth={1.8} />
          {user ? 'Account' : 'Sign in'}
        </button>
      </div>
    </nav>
  );
}
