// Sidebar on desktop, tab bar on phones. The highlight slides between items.
import { useState } from 'react';
import { motion, useMotionValueEvent, useScroll } from 'motion/react';
import { BookOpen, Compass, Download, House, MessageCircle, RotateCcw, Sparkles, Sprout, Wallet } from 'lucide-react';
import { useApp } from '../lib/store';
import { springFast } from '../lib/motion';
import { Logo } from './ui/Bits';
import { ProgressBar } from './ui/Progress';
import { RollingNumber } from './ui/RollingNumber';
import { ScoreDeltas, useScoreDeltas } from './ui/MotionKit';
import { ThemeToggle } from './ThemeToggle';
import { useInstallPrompt } from '../lib/install';

export const NAV = [
  { page: 'home', label: 'Home', icon: House },
  { page: 'money', label: 'Money', icon: Wallet },
  { page: 'invest', label: 'Invest', icon: Sprout },
  { page: 'learn', label: 'Learn', icon: BookOpen },
  { page: 'choices', label: 'Choices', icon: Compass },
  { page: 'ask', label: 'Ask', icon: MessageCircle },
];

export function Sidebar({ onHowItWorks, onReset }) {
  const { page, go, state } = useApp();
  const score = state?.score;
  const deltas = useScoreDeltas(score?.total);
  const { canInstall, install } = useInstallPrompt();

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[260px] flex-col px-5 py-7 lg:flex">
      <div className="px-3">
        <Logo />
      </div>

      <nav className="mt-10 flex flex-col gap-1" aria-label="Main">
        {NAV.map(({ page: id, label, icon: Icon }) => {
          const active = page === id;
          return (
            <a
              key={id}
              href={`#/${id}`}
              onClick={(e) => {
                e.preventDefault();
                go(id);
              }}
              aria-current={active ? 'page' : undefined}
              className={`relative flex h-12 items-center gap-3 rounded-2xl px-4 text-[15px] font-semibold transition-colors ${
                active ? 'text-ink' : 'text-ink-3 hover:text-ink'
              }`}
            >
              {active ? (
                <motion.span
                  layoutId="sidebar-pill"
                  transition={springFast}
                  className="absolute inset-0 rounded-2xl bg-card shadow-[0_0_0_1px_rgb(var(--ring)/0.05),0_6px_16px_-8px_rgb(18_20_23/0.18)]"
                />
              ) : null}
              <Icon className="relative h-[19px] w-[19px]" strokeWidth={active ? 2.4 : 2} aria-hidden />
              <span className="relative">{label}</span>
            </a>
          );
        })}
      </nav>

      {score ? (
        <button
          type="button"
          onClick={() => go('home')}
          className="press relative mt-8 rounded-3xl bg-night p-5 text-left text-white"
        >
          <ScoreDeltas deltas={deltas} className="top-4 right-4" />
          <div className="flex items-center justify-between text-[12px] font-semibold text-white/60">
            <span>Money Skills</span>
            <span>Month {state.month}</span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <RollingNumber value={score.total} format={String} className="font-display text-[32px] leading-none font-bold" />
            <span className="text-[13px] text-white/50">/ 100</span>
          </div>
          <div className="mt-1 mb-3 text-[13px] font-medium text-lime">
            {score.levelEmoji} {score.level}
          </div>
          <ProgressBar value={score.total} color="var(--color-lime)" track="rgb(255 255 255 / 0.12)" height={6} label="Money Skills score" />
        </button>
      ) : null}

      <div className="mt-auto flex flex-col gap-1">
        {canInstall ? (
          <button
            type="button"
            onClick={install}
            className="flex h-10 items-center gap-3 rounded-xl px-4 text-[14px] font-semibold text-brand transition-colors hover:bg-brand-soft"
          >
            <Download className="h-4 w-4" aria-hidden /> Install app
          </button>
        ) : null}
        <ThemeToggle withLabel className="h-10 rounded-xl px-4 text-[14px] font-medium hover:bg-ink/[0.04]" />
        <button
          type="button"
          onClick={onHowItWorks}
          className="flex h-10 items-center gap-3 rounded-xl px-4 text-[14px] font-medium text-ink-3 transition-colors hover:bg-ink/[0.04] hover:text-ink"
        >
          <Sparkles className="h-4 w-4" aria-hidden /> How it works
        </button>
        <button
          type="button"
          onClick={onReset}
          className="flex h-10 items-center gap-3 rounded-xl px-4 text-[14px] font-medium text-ink-3 transition-colors hover:bg-ink/[0.04] hover:text-ink"
        >
          <RotateCcw className="h-4 w-4" aria-hidden /> Start over
        </button>
      </div>
    </aside>
  );
}

export function MobileTopBar({ onHowItWorks, onReset }) {
  const { state } = useApp();
  const deltas = useScoreDeltas(state?.score.total);
  const { canInstall, install } = useInstallPrompt();

  // Slide the bar away while scrolling down (more room to read), bring it back when scrolling up.
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  useMotionValueEvent(scrollY, 'change', (latest) => {
    const previous = scrollY.getPrevious() ?? 0;
    if (Math.abs(latest - previous) < 4) return;
    setHidden(latest > previous && latest > 80);
  });

  return (
    <motion.header
      animate={{ y: hidden ? '-100%' : 0 }}
      transition={{ type: 'spring', duration: 0.35, bounce: 0 }}
      className="sticky top-0 z-30 flex items-center justify-between bg-paper/85 px-5 py-3 backdrop-blur-md lg:hidden"
    >
      <Logo />
      <div className="flex items-center gap-1">
        {state ? (
          <span className="relative mr-1 inline-flex items-center gap-1 rounded-full bg-night px-3 py-1 text-[12px] font-semibold text-white">
            <ScoreDeltas deltas={deltas} className="top-1 left-1/2 -translate-x-1/2 whitespace-nowrap" />
            {state.score.levelEmoji} <RollingNumber value={state.score.total} format={String} />
            /100
          </span>
        ) : null}
        {canInstall ? (
          <button type="button" onClick={install} aria-label="Install app" className="press grid h-10 w-10 place-items-center rounded-full text-brand hover:bg-brand-soft">
            <Download className="h-5 w-5" />
          </button>
        ) : null}
        <ThemeToggle className="grid h-10 w-10 place-items-center rounded-full text-ink-2 hover:bg-ink/[0.05]" />
        <button type="button" onClick={onHowItWorks} aria-label="How it works" className="press grid h-10 w-10 place-items-center rounded-full text-ink-2 hover:bg-ink/[0.05]">
          <Sparkles className="h-5 w-5" />
        </button>
        <button type="button" onClick={onReset} aria-label="Start over" className="press grid h-10 w-10 place-items-center rounded-full text-ink-2 hover:bg-ink/[0.05]">
          <RotateCcw className="h-5 w-5" />
        </button>
      </div>
    </motion.header>
  );
}

export function TabBar() {
  const { page, go } = useApp();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-3 bottom-3 z-40 grid grid-cols-6 rounded-[26px] bg-night/95 p-1.5 shadow-[0_18px_40px_-14px_rgb(18_20_23/0.55)] backdrop-blur-md lg:hidden"
      style={{ paddingBottom: 'max(6px, env(safe-area-inset-bottom))' }}
    >
      {NAV.map(({ page: id, label, icon: Icon }) => {
        const active = page === id;
        return (
          <a
            key={id}
            href={`#/${id}`}
            onClick={(e) => {
              e.preventDefault();
              go(id);
            }}
            aria-current={active ? 'page' : undefined}
            className={`relative flex flex-col items-center gap-0.5 rounded-[20px] py-2 text-[10.5px] font-semibold transition-colors ${
              active ? 'text-on-lime' : 'text-white/55'
            }`}
          >
            {active ? <motion.span layoutId="tab-pill" transition={springFast} className="absolute inset-0 rounded-[20px] bg-lime" /> : null}
            <Icon className="relative h-5 w-5" strokeWidth={active ? 2.4 : 2} aria-hidden />
            <span className="relative">{label}</span>
          </a>
        );
      })}
    </nav>
  );
}
