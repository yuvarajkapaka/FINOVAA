// What you see while a page loads, and if a page ever breaks.
import { Component } from 'react';
import { TriangleAlert } from 'lucide-react';
import { Button } from './ui/Button';

// A calm placeholder shaped like a page, shown for the split second a page's code is loading.
export function PageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading page" className="animate-pulse">
      <div className="h-11 w-56 rounded-2xl bg-ink/[0.07]" />
      <div className="mt-4 h-4 w-80 max-w-full rounded-full bg-ink/[0.05]" />
      <div className="mt-10 grid gap-5 lg:grid-cols-12">
        <div className="h-56 rounded-[28px] bg-ink/[0.06] lg:col-span-8" />
        <div className="h-56 rounded-[28px] bg-ink/[0.05] lg:col-span-4" />
        <div className="h-40 rounded-[28px] bg-ink/[0.04] lg:col-span-4" />
        <div className="h-40 rounded-[28px] bg-ink/[0.04] lg:col-span-4" />
        <div className="h-40 rounded-[28px] bg-ink/[0.04] lg:col-span-4" />
      </div>
    </div>
  );
}

// If something on a page crashes, show a friendly message instead of a blank screen.
// It resets itself when you move to another page (App gives it a `key` per page).
export class PageErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Page crashed:', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="grid min-h-[60dvh] place-items-center">
        <div className="card max-w-md p-8 text-center">
          <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-sun-soft text-sun">
            <TriangleAlert className="h-7 w-7" aria-hidden />
          </div>
          <h1 className="text-2xl font-bold">This page hit a snag</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-2">Something went wrong while showing it. Your money and progress are safe.</p>
          <div className="mt-6 flex gap-2">
            <Button variant="soft" className="flex-1" onClick={() => this.setState({ error: null })}>
              Try again
            </Button>
            <Button className="flex-1" onClick={() => (window.location.hash = '/home')}>
              Go home
            </Button>
          </div>
        </div>
      </div>
    );
  }
}
