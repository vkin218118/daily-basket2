import { Component, Suspense, type ReactNode } from 'react';

class ChunkBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="p-8 text-center text-sm">
        <p>This page could not be loaded.</p>
        <button type="button" className="btn-outline btn-sm mt-3" onClick={() => window.location.reload()}>Reload</button>
      </div>
    );
  }
}

export function PageLoader({ children }: { children: ReactNode }) {
  return (
    <ChunkBoundary>
      <Suspense fallback={<p role="status" className="p-8 text-center text-sm text-muted">Loading…</p>}>{children}</Suspense>
    </ChunkBoundary>
  );
}
