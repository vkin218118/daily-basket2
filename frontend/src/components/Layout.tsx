import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AuthModal } from './AuthModal';
import { Footer } from './Footer';
import { Header } from './Header';
import { LocationModal } from './LocationModal';
import { MobileNav } from './MobileNav';
import { ToastStack } from './ToastStack';

export function Layout() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.slice(1);
      const timer = window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
    return undefined;
  }, [location.hash, location.pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 pb-24 lg:pb-0">
        <Outlet />
      </main>
      <Footer />
      <MobileNav />
      <AuthModal />
      <LocationModal />
      <ToastStack />
    </div>
  );
}
