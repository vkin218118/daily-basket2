import { lazy } from 'react';
import { PageLoader } from './components/PageLoader';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { CatalogProvider, useCatalog } from './store/CatalogContext';
import { SellerProvider } from './store/SellerContext';
import { ShopProvider } from './store/ShopContext';
import { HomePage } from './pages/HomePage';
import { CategoriesPage } from './pages/CategoriesPage';
import { CategoryPage } from './pages/CategoryPage';
import { SearchPage } from './pages/SearchPage';
import { ProductPage } from './pages/ProductPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderPage } from './pages/OrderPage';
import { StoresPage } from './pages/StoresPage';
import { RecipesPage, RecipeDetailPage } from './pages/RecipesPage';
import { HelpPage } from './pages/HelpPage';
import { InfoPage } from './pages/InfoPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { AccountLayout } from './pages/account/AccountLayout';
import { ProfilePage } from './pages/account/ProfilePage';
import { OrdersPage } from './pages/account/OrdersPage';
import { AddressesPage } from './pages/account/AddressesPage';
import { FavouritesPage } from './pages/account/FavouritesPage';
import { RewardsPage } from './pages/account/RewardsPage';

// Seller screens load on demand so shoppers do not download them.
const SellerLayout = lazy(() => import('./pages/seller/SellerLayout').then((m) => ({ default: m.SellerLayout })));
const SellerDashboardPage = lazy(() => import('./pages/seller/SellerDashboardPage').then((m) => ({ default: m.SellerDashboardPage })));
const SellerOrdersPage = lazy(() => import('./pages/seller/SellerOrdersPage').then((m) => ({ default: m.SellerOrdersPage })));
const SellerOrderDetailPage = lazy(() => import('./pages/seller/SellerOrderDetailPage').then((m) => ({ default: m.SellerOrderDetailPage })));
const SellerProductsPage = lazy(() => import('./pages/seller/SellerProductsPage').then((m) => ({ default: m.SellerProductsPage })));
const SellerProductEditorPage = lazy(() => import('./pages/seller/SellerProductEditorPage').then((m) => ({ default: m.SellerProductEditorPage })));
const SellerFinancePage = lazy(() => import('./pages/seller/SellerFinancePage').then((m) => ({ default: m.SellerFinancePage })));
const SellerSettingsPage = lazy(() => import('./pages/seller/SellerSettingsPage').then((m) => ({ default: m.SellerSettingsPage })));

function AppRoutes() {
  const { version } = useCatalog();

  return (
    <Routes key={version}>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="categories" element={<CategoriesPage />} />
        <Route path="category/:slug" element={<CategoryPage />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="product/:slug" element={<ProductPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="order/:orderId" element={<OrderPage />} />
        <Route path="stores" element={<StoresPage />} />
        <Route path="recipes" element={<RecipesPage />} />
        <Route path="recipes/:slug" element={<RecipeDetailPage />} />
        <Route path="help" element={<HelpPage />} />
        <Route path="faq" element={<HelpPage />} />
        <Route path="about" element={<InfoPage kind="about" />} />
        <Route path="terms" element={<InfoPage kind="terms" />} />
        <Route path="privacy" element={<InfoPage kind="privacy" />} />
        <Route path="returns" element={<InfoPage kind="returns" />} />
        <Route path="account" element={<AccountLayout />}>
          <Route index element={<ProfilePage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="addresses" element={<AddressesPage />} />
          <Route path="favourites" element={<FavouritesPage />} />
          <Route path="rewards" element={<RewardsPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      <Route path="seller" element={<PageLoader><SellerLayout /></PageLoader>}>
        <Route index element={<SellerDashboardPage />} />
        <Route path="orders"  element={<SellerOrdersPage />} />
        <Route path="orders/:orderNumber" element={<SellerOrderDetailPage />} />
        <Route path="products" element={<SellerProductsPage />} />
        <Route path="products/new" element={<SellerProductEditorPage />} />
        <Route path="products/:productId/edit" element={<SellerProductEditorPage />} />
        <Route path="finance" element={<SellerFinancePage />} />
        <Route path="settings" element={<SellerSettingsPage />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <CatalogProvider>
        <ShopProvider>
          <SellerProvider>
            <AppRoutes />
          </SellerProvider>
        </ShopProvider>
      </CatalogProvider>
    </BrowserRouter>
  );
}
