import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, LayoutGrid } from 'lucide-react';
import { SearchBar } from '../components/SearchBar';

export function NotFoundPage() {
  return (
    <div className="container-page py-12 sm:py-16">
      <div className="relative mx-auto max-w-3xl overflow-hidden rounded-[2rem] bg-cream px-6 py-12 text-center sm:px-10 sm:py-16">
        <div className="paper-grain absolute inset-0 opacity-60" />
        <div className="relative">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-deep text-lime">
            <Compass className="h-7 w-7" strokeWidth={1.5} />
          </span>
          <p className="eyebrow mt-6">404 · Aisle not found</p>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">This shelf does not exist.</h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-muted">
            The link may be old, or the demo may have moved things around. Search the shop or head back to a known aisle.
          </p>
          <SearchBar className="mx-auto mt-6 max-w-lg" />
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Link to="/" className="btn-primary">
              <ArrowLeft className="h-4 w-4" />
              Back home
            </Link>
            <Link to="/categories" className="btn-outline">
              <LayoutGrid className="h-4 w-4" />
              Browse categories
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
