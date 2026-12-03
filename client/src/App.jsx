// The app shell: navigation, the current page, and app-wide overlays.
import { Suspense, lazy, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Loader2, ServerCrash } from 'lucide-react';
import { PAGES, useApp } from './lib/store';
import { Sidebar, MobileTopBar, TabBar } from './components/Nav';
import { Welcome } from './components/Welcome';
import { AmbientBackground } from './components/AmbientBackground';
import { Toasts } from './components/ui/Toasts';
import { Celebrate } from './components/ui/Celebrate';
import { Modal } from './components/ui/Modal';
import { Button } from './components/ui/Button';
import { Logo } from './components/ui/Bits';
import { PageErrorBoundary, PageSkeleton } from './components/PageStates';

// Each page's code loads only when it's needed, so the app opens faster.
const PAGE_LOADERS = {
  home: () => import('./pages/Home'),
  money: () => import('./pages/Money'),
  invest: () => import('./pages/Invest'),
  learn: () => import('./pages/Learn'),
  choices: () => import('./pages/Choices'),
  ask: () => import('./pages/Ask'),
};
const PAGE_COMPONENTS = Object.fromEntries(Object.entries(PAGE_LOADERS).map(([id, load]) => [id, lazy(load)]));
const WELCOME_KEY = 'finova:welcomed';

// Pages slide a short distance in the direction you moved through the menu.
const pageVariants = {
  enter: (direction) => ({ opacity: 0, x: direction * 20, filter: 'blur(4px)' }),
  center: { opacity: 1, x: 0, filter: 'blur(0px)', transition: { type: 'spring', duration: 0.45, bounce: 0 } },
  exit: (direction) => ({ opacity: 0, x: direction * -10, filter: 'blur(2px)', transition: { duration: 0.12, ease: [0.4, 0, 1, 1] } }),
};

export default function App() {
  const { state, loadError, load, page, act, go, theme } = useApp();
  const [welcomeOpen, setWelcomeOpen] = useState(() => !localStorage.getItem(WELCOME_KEY));
  const [resetOpen, setResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  // Remember which way we moved in the menu, so pages slide in from that side.
  const [nav, setNav] = useState({ page, direction: 1 });
  if (nav.page !== page) setNav({ page, direction: PAGES.indexOf(page) > PAGES.indexOf(nav.page) ? 1 : -1 });

  const closeWelcome = () => {
    localStorage.setItem(WELCOME_KEY, '1');
    setWelcomeOpen(false);
  };

  const confirmReset = async () => {
    setResetting(true);
    try {
      await act('post', '/reset');
      setResetOpen(false);
      go('home');
    } finally {
      setResetting(false);
    }
  };

  const Page = PAGE_COMPONENTS[page];

  // Once the app is up, quietly load the other pages too, so moving between them is instant.
  const ready = Boolean(state);
  useEffect(() => {
    if (!ready) return;
    const preload = () => Object.values(PAGE_LOADERS).forEach((load) => load());
    const id = 'requestIdleCallback' in window ? requestIdleCallback(preload) : setTimeout(preload, 1500);
    return () => ('cancelIdleCallback' in window ? cancelIdleCallback(id) : clearTimeout(id));
  }, [ready]);

  return (
    <MotionConfig reducedMotion="user">
      <AmbientBackground page={page} dark={theme === 'dark'} />
      <Sidebar onHowItWorks={() => setWelcomeOpen(true)} onReset={() => setResetOpen(true)} />
      <MobileTopBar onHowItWorks={() => setWelcomeOpen(true)} onReset={() => setResetOpen(true)} />

      <main className="min-h-dvh px-5 pt-4 pb-32 sm:px-8 lg:ml-[260px] lg:px-10 lg:pt-10 lg:pb-16">
        <div className="mx-auto max-w-[1120px]">
          {state ? (
            <AnimatePresence mode="wait" initial={false} custom={nav.direction}>
              <motion.div
                key={page}
                custom={nav.direction}
                variants={pageVariants}
                initial="enter"
                animate="center"
                exit="exit"
              >
                <PageErrorBoundary key={page}>
                  <Suspense fallback={<PageSkeleton />}>
                    <Page />
                  </Suspense>
                </PageErrorBoundary>
              </motion.div>
            </AnimatePresence>
          ) : loadError ? (
            <ServerDown message={loadError} onRetry={load} />
          ) : (
            <Loading />
          )}
        </div>
      </main>

      <TabBar />
      <Toasts />
      <Celebrate />
      <Welcome open={welcomeOpen} onClose={closeWelcome} />

      <Modal open={resetOpen} onClose={() => setResetOpen(false)} title="Start over?" size="sm">
        <p className="text-[15px] leading-relaxed text-ink-2">
          This puts everything back to the beginning: ₹1,00,000 of spending money, empty jars, no investments, and no lessons or choices done.
          You can’t undo this.
        </p>
        <div className="mt-6 flex gap-2">
          <Button variant="soft" className="flex-1" onClick={() => setResetOpen(false)} data-autofocus="">
            Keep my progress
          </Button>
          <Button variant="danger" className="flex-1" loading={resetting} onClick={confirmReset}>
            Yes, start over
          </Button>
        </div>
      </Modal>
    </MotionConfig>
  );
}

function Loading() {
  return (
    <div className="grid min-h-[70dvh] place-items-center">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="flex flex-col items-center gap-4 text-ink-3">
        <Logo />
        <span className="flex items-center gap-2 text-[14px]">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Loading your money…
        </span>
      </motion.div>
    </div>
  );
}

function ServerDown({ message, onRetry }) {
  const [retrying, setRetrying] = useState(false);
  const offline = !navigator.onLine;
  return (
    <div className="grid min-h-[70dvh] place-items-center">
      <div className="card max-w-md p-8 text-center">
        <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-coral-soft text-coral">
          <ServerCrash className="h-7 w-7" aria-hidden />
        </div>
        <h1 className="text-2xl font-bold">{offline ? 'You’re offline' : 'Can’t reach the server'}</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-2">
          {offline ? 'FINOVA needs a connection to load your money. Your progress is safe and will be here when you’re back.' : message}
        </p>
        {offline ? null : (
          <p className="mt-4 rounded-2xl bg-paper px-4 py-3 text-left text-[13px] text-ink-2">
            Start it from the project folder with <code className="font-semibold text-ink">npm run dev:server</code>, then try again.
          </p>
        )}
        <Button
          className="mt-6 w-full"
          loading={retrying}
          onClick={async () => {
            setRetrying(true);
            await onRetry();
            setRetrying(false);
          }}
        >
          Try again
        </Button>
      </div>
    </div>
  );
}
