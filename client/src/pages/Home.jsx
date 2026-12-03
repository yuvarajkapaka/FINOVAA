// Home: everything at a glance, your score, and what to do next.
import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, BookOpen, ChartPie, ChevronRight, Compass, Lock, MessageCircle, ShieldCheck, Sprout, Target } from 'lucide-react';
import { useApp } from '../lib/store';
import { rupees, signedRupees } from '../lib/format';
import { fadeUp, spring } from '../lib/motion';
import { RollingNumber } from '../components/ui/RollingNumber';
import { Reveal, useSpotlight } from '../components/ui/MotionKit';
import { ActivityList } from '../components/ActivityList';
import { ProgressBar, ScoreRing } from '../components/ui/Progress';
import { Term } from '../components/ui/Term';
import { Modal } from '../components/ui/Modal';
import { Badge } from '../components/ui/Bits';
import { Button } from '../components/ui/Button';

const STEP_ICONS = { shield: ShieldCheck, book: BookOpen, sprout: Sprout, compass: Compass, pie: ChartPie, target: Target, chat: MessageCircle };
const PART_COLORS = { saving: '#0b7a5c', learning: '#3d8bfd', choices: '#e0a526', investing: '#7c6cf2' };

let countedUp = false; // roll up from ₹0 only the first time Home is shown

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Home() {
  const { state, go } = useApp();
  const [scoreOpen, setScoreOpen] = useState(false);
  const [fromZero] = useState(() => {
    const first = !countedUp;
    countedUp = true;
    return first;
  });
  const { totals, score } = state;

  return (
    <div>
      <motion.header {...fadeUp} className="mb-8">
        <p className="eyebrow">
          <Term id="month">Month {state.month}</Term> · Pretend money
        </p>
        <h1 className="mt-2 text-[36px] leading-[1.05] font-bold sm:text-[48px]">{greeting()} 👋</h1>
        <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-ink-2">
          Here’s all your money in one place. None of it is real, so feel free to experiment.
        </p>
      </motion.header>

      <div className="grid gap-5 lg:grid-cols-12">
        <NetWorthCard totals={totals} startingCash={state.startingCash} fromZero={fromZero} onGo={go} />

        <motion.section {...fadeUp} transition={{ ...spring, delay: 0.06 }} className="card flex flex-col p-6 sm:p-7 lg:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[17px] font-bold">
              <Term id="score">Money Skills</Term>
            </h2>
            <Badge tone="great">
              {score.levelEmoji} {score.level}
            </Badge>
          </div>
          <div className="my-5 flex justify-center">
            <ScoreRing value={score.total} />
          </div>
          <p className="text-center text-[13px] text-ink-3">
            {score.nextLevel ? `${score.nextLevel.at - score.total} points to ${score.nextLevel.name}` : 'Top level reached. Amazing!'}
          </p>
          <div className="mt-5 space-y-3">
            {score.parts.map((part) => (
              <div key={part.id}>
                <div className="mb-1.5 flex justify-between text-[13px]">
                  <span className="font-semibold">{part.name}</span>
                  <span className="text-ink-3 tabular-nums">
                    {part.points} / {part.max}
                  </span>
                </div>
                <ProgressBar value={part.points} max={part.max} color={PART_COLORS[part.id]} height={6} label={`${part.name} points`} />
              </div>
            ))}
          </div>
          <Button variant="soft" className="mt-6 w-full" onClick={() => setScoreOpen(true)}>
            How to earn points
          </Button>
        </motion.section>

        <section className="lg:col-span-8">
          <h2 className="mb-4 text-[20px] font-bold">What to do next</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {state.nextSteps.map((step, i) => {
              const Icon = STEP_ICONS[step.icon] || ArrowRight;
              return (
                <Reveal
                  as="button"
                  key={step.id}
                  index={i}
                  lift
                  type="button"
                  onClick={() => go(step.page)}
                  className={`card card-hover group flex flex-col p-5 text-left ${i === 0 ? 'bg-lime text-on-lime' : ''}`}
                >
                  <span className={`grid h-11 w-11 place-items-center rounded-2xl ${i === 0 ? 'bg-night text-lime' : 'bg-paper text-ink'}`}>
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="mt-4 text-[16px] leading-snug font-bold">{step.title}</span>
                  <span className={`mt-1.5 flex-1 text-[13.5px] leading-relaxed ${i === 0 ? 'text-on-lime/70' : 'text-ink-2'}`}>{step.why}</span>
                  <span className="mt-4 inline-flex items-center gap-1 text-[14px] font-semibold">
                    {step.cta}
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
                  </span>
                </Reveal>
              );
            })}
          </div>
        </section>

        <Reveal as="section" index={1} className="card p-6 lg:col-span-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[17px] font-bold">Recent activity</h2>
            <button type="button" onClick={() => go('money')} className="press flex items-center text-[13px] font-semibold text-ink-3 hover:text-ink">
              See all <ChevronRight className="h-4 w-4" aria-hidden />
            </button>
          </div>
          <ActivityList items={state.activity.slice(0, 5)} compact />
        </Reveal>
      </div>

      <Badges badges={state.badges} />

      <ScoreDetails open={scoreOpen} onClose={() => setScoreOpen(false)} score={score} />
    </div>
  );
}

function NetWorthCard({ totals, startingCash, fromZero, onGo }) {
  const parts = [
    { id: 'cash', label: 'Spending money', term: 'cash', value: totals.cash, color: '#ffffff', page: 'money' },
    { id: 'saved', label: 'In jars', term: 'jar', value: totals.saved, color: 'var(--color-lime)', page: 'money' },
    { id: 'invested', label: 'Invested', term: 'invested', value: totals.invested, color: '#a89cff', page: 'invest' },
  ];
  const sum = totals.everything || 1;
  const change = totals.change;
  const spotlight = useSpotlight();

  return (
    <motion.section
      {...fadeUp}
      {...spotlight.handlers}
      className="relative isolate flex flex-col overflow-hidden rounded-[28px] bg-night p-6 text-white sm:p-8 lg:col-span-8"
      style={{
        backgroundImage:
          'radial-gradient(120% 80% at 100% 0%, rgb(124 108 242 / 0.35), transparent 55%), radial-gradient(90% 70% at 0% 100%, rgb(11 122 92 / 0.45), transparent 60%)',
      }}
    >
      {spotlight.layer}
      <p className="text-[14px] font-medium text-white/60">
        <Term id="everything" dark>
          Everything you own
        </Term>
      </p>
      <div className="mt-2 font-display text-[48px] leading-none font-bold tracking-tight sm:text-[68px]">
        <RollingNumber value={totals.everything} rollIn={fromZero} />
      </div>
      <div className="mt-4">
        <span
          className={`inline-flex items-center rounded-full px-3 py-1.5 text-[13px] font-semibold ${
            change > 0 ? 'bg-lime text-on-lime' : change < 0 ? 'bg-[#ff8a6b] text-on-lime' : 'bg-white/10 text-white/80'
          }`}
        >
          {change === 0 ? 'Same as when you started' : `${signedRupees(change)} since you started with ${rupees(startingCash)}`}
        </span>
      </div>
      <p className="mt-6 max-w-md text-[13.5px] leading-relaxed text-white/50">
        Tip: tap any <span className="underline decoration-white/40 decoration-dotted underline-offset-[3px]">underlined word</span> to see what it means in plain words.
      </p>

      <motion.div
        className="mt-8 flex h-3.5 gap-1 lg:mt-auto overflow-hidden rounded-full"
        initial={{ clipPath: 'inset(0 100% 0 0)' }}
        animate={{ clipPath: 'inset(0 0% 0 0)' }}
        transition={{ type: 'spring', duration: 1.1, bounce: 0, delay: 0.2 }}
        aria-hidden
      >
        {parts.map((part) =>
          part.value > 0 ? (
            <span key={part.id} className="h-full rounded-full transition-[flex-grow] duration-700" style={{ flexGrow: part.value / sum, background: part.color }} />
          ) : null
        )}
      </motion.div>

      <div className="mt-5 grid grid-cols-3 gap-3">
        {parts.map((part) => (
          <div key={part.id} className="min-w-0">
            <div className="flex items-center gap-2 text-[12.5px] text-white/60">
              <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: part.color }} />
              <Term id={part.term} dark>
                {part.label}
              </Term>
            </div>
            <button type="button" onClick={() => onGo(part.page)} className="press mt-1 text-left">
              <RollingNumber value={part.value} rollIn={fromZero} className="font-display text-[18px] font-semibold sm:text-[22px]" />
            </button>
          </div>
        ))}
      </div>
    </motion.section>
  );
}

function Badges({ badges }) {
  const earned = badges.filter((b) => b.earned).length;
  return (
    <section className="mt-10">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-[24px] font-bold">Badges</h2>
          <p className="mt-1 text-[14px] text-ink-3">Small wins for good money habits. Locked ones show you how to earn them.</p>
        </div>
        <span className="shrink-0 rounded-full bg-ink px-3 py-1.5 text-[13px] font-semibold text-paper tabular-nums">
          {earned} / {badges.length}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {badges.map((badge, i) => (
          <Reveal
            key={badge.id}
            index={i}
            className={`relative flex flex-col items-center rounded-[24px] p-4 text-center ${
              badge.earned ? 'card' : 'bg-card/50 shadow-[inset_0_0_0_1.5px_rgb(var(--ring)/0.08)] backdrop-blur-sm'
            }`}
          >
            <span
              className={`grid h-14 w-14 place-items-center rounded-2xl text-[28px] ${badge.earned ? 'bg-lime' : 'bg-ink/[0.05] opacity-40 grayscale'}`}
              aria-hidden
            >
              {badge.emoji}
            </span>
            {!badge.earned ? <Lock className="absolute top-3 right-3 h-3.5 w-3.5 text-ink-3" aria-label="Locked" /> : null}
            <span className="mt-3 text-[14px] leading-tight font-bold">{badge.name}</span>
            <span className="mt-1 text-[12px] leading-snug text-ink-3">{badge.earned ? 'Earned ✓' : badge.how}</span>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function ScoreDetails({ open, onClose, score }) {
  return (
    <Modal open={open} onClose={onClose} title="How to earn points">
      <p className="text-[15px] leading-relaxed text-ink-2">
        Your score is about good habits, not how much money you have. Here’s every way to earn points:
      </p>
      <div className="mt-5 space-y-4">
        {score.parts.map((part) => (
          <div key={part.id} className="rounded-3xl bg-paper p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-bold">{part.name}</h3>
              <span className="text-[14px] font-semibold tabular-nums" style={{ color: PART_COLORS[part.id] }}>
                {part.points} / {part.max}
              </span>
            </div>
            <p className="mt-1 text-[13.5px] text-ink-2">{part.tip}</p>
            <ul className="mt-3 space-y-2">
              {part.items.map((item) => (
                <li key={item.text} className="flex items-center gap-3 text-[13.5px]">
                  <span
                    className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] font-bold ${
                      item.points >= item.max ? 'bg-brand text-paper' : 'bg-ink/[0.08] text-ink-3'
                    }`}
                    aria-hidden
                  >
                    {item.points >= item.max ? '✓' : ''}
                  </span>
                  <span className="flex-1">{item.text}</span>
                  <span className="text-ink-3 tabular-nums">
                    {item.points}/{item.max}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Modal>
  );
}
