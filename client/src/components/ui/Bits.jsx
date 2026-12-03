// Small building blocks: logo, page header, badges, risk meter, segmented control, amount input, money icons.
import { useId, useLayoutEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowDownLeft, ArrowUpRight, PiggyBank, Sprout, Undo2, Wallet } from 'lucide-react';
import { amountInWords, groupDigits, rupees } from '../../lib/format';
import { fadeUp, springFast } from '../../lib/motion';

export function Logo({ compact = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <svg width="34" height="34" viewBox="0 0 32 32" aria-hidden>
        <rect width="32" height="32" rx="9" style={{ fill: 'var(--color-night)' }} />
        <rect x="8" y="17" width="4" height="7" rx="2" fill="#fff" opacity=".55" />
        <rect x="14" y="13" width="4" height="11" rx="2" fill="#fff" opacity=".8" />
        <rect x="20" y="8" width="4" height="16" rx="2" fill="#D7F36B" />
      </svg>
      {compact ? null : <span className="font-display text-[22px] font-bold tracking-tight">finova</span>}
    </div>
  );
}

export function PageHeader({ title, subtitle, children }) {
  return (
    <motion.header {...fadeUp} className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <h1 className="text-[34px] leading-[1.05] font-bold sm:text-[44px]">{title}</h1>
        {subtitle ? <p className="mt-3 text-[16px] leading-relaxed text-ink-2">{subtitle}</p> : null}
      </div>
      {children ? <div className="flex shrink-0 gap-2">{children}</div> : null}
    </motion.header>
  );
}

const BADGE_TONES = {
  great: 'bg-brand-soft text-brand',
  okay: 'bg-sun-soft text-sun',
  risky: 'bg-coral-soft text-coral',
  neutral: 'bg-ink/[0.06] text-ink-2',
  violet: 'bg-violet-soft text-violet',
  dark: 'bg-ink text-paper',
};

export function Badge({ tone = 'neutral', children, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap ${BADGE_TONES[tone]} ${className}`}>
      {children}
    </span>
  );
}

export const RATING_BADGE = {
  great: { tone: 'great', label: 'Great choice' },
  okay: { tone: 'okay', label: 'Okay choice' },
  risky: { tone: 'risky', label: 'Risky choice' },
};

const RISK_COLORS = { 1: '#0b7a5c', 2: '#e0a526', 3: '#d4452e' };

export function RiskMeter({ risk, label }) {
  return (
    <span className="inline-flex items-center gap-2 text-[12px] font-semibold text-ink-2">
      <span className="flex items-end gap-[3px]" aria-hidden>
        {[1, 2, 3].map((level) => (
          <span
            key={level}
            className="w-[5px] rounded-full"
            style={{ height: 5 + level * 3, background: level <= risk ? RISK_COLORS[risk] : 'rgb(var(--ring) / 0.14)' }}
          />
        ))}
      </span>
      {label}
    </span>
  );
}

// Two or more options with a sliding highlight. `layoutId` must be unique per control on screen.
export function Segmented({ options, value, onChange, layoutId }) {
  return (
    <div role="tablist" className="inline-flex w-full rounded-2xl bg-ink/[0.05] p-1">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={`relative flex-1 rounded-xl px-4 py-2 text-[14px] font-semibold transition-colors ${active ? 'text-ink' : 'text-ink-3 hover:text-ink-2'}`}
          >
            {active ? (
              <motion.span layoutId={layoutId} transition={springFast} className="absolute inset-0 rounded-xl bg-card shadow-[0_1px_3px_rgb(18_20_23/0.12)]" />
            ) : null}
            <span className="relative">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}

// A big, friendly rupee input with quick-pick amounts.
export function AmountField({ label = 'Amount', value, onChange, max, hint, error, quick = [1000, 5000, 10000], autoFocus = true }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[13px] font-semibold text-ink-2">
        {label}
      </label>
      <div
        className={`flex items-center rounded-2xl bg-paper px-4 transition-shadow focus-within:shadow-[inset_0_0_0_2px_var(--color-ink)] ${
          error ? 'shadow-[inset_0_0_0_2px_var(--color-coral)]' : ''
        }`}
      >
        <span className="font-display text-[28px] font-semibold text-ink-3">₹</span>
        <RupeeInput
          id={id}
          autoFocus={autoFocus}
          value={value}
          onChange={onChange}
          className="h-16 w-full bg-transparent pl-2 font-display text-[30px] font-semibold tabular-nums outline-none placeholder:text-ink/20"
          aria-invalid={Boolean(error)}
          aria-describedby={`${id}-hint`}
        />
        <AmountWords value={value} />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {quick.map((amount) => (
          <button
            key={amount}
            type="button"
            onClick={() => onChange(String(amount))}
            className="press rounded-full bg-ink/[0.05] px-3 py-1.5 text-[13px] font-semibold text-ink-2 transition-colors hover:bg-ink/[0.09] hover:text-ink"
          >
            {rupees(amount)}
          </button>
        ))}
        {max > 0 ? (
          <button
            type="button"
            onClick={() => onChange(String(Math.floor(max)))}
            className="press rounded-full bg-ink/[0.05] px-3 py-1.5 text-[13px] font-semibold text-ink-2 transition-colors hover:bg-ink/[0.09] hover:text-ink"
          >
            All ({rupees(max)})
          </button>
        ) : null}
      </div>
      <p id={`${id}-hint`} className={`mt-3 min-h-5 text-[13px] ${error ? 'font-medium text-coral' : 'text-ink-3'}`}>
        {error || hint}
      </p>
    </div>
  );
}

// A rupee input that shows Indian commas as you type ("1,50,000") but reports plain digits ("150000").
// The cursor stays after the digit you just typed, even as commas appear and move.
export function RupeeInput({ value, onChange, autoFocus = false, ...props }) {
  const ref = useRef(null);
  const caret = useRef(null); // how many digits sit before the cursor

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || caret.current == null || document.activeElement !== el) return;
    let digitsSeen = 0;
    let position = 0;
    while (position < el.value.length && digitsSeen < caret.current) {
      if (/\d/.test(el.value[position])) digitsSeen++;
      position++;
    }
    el.setSelectionRange(position, position);
    caret.current = null;
  });

  return (
    <input
      ref={ref}
      data-autofocus={autoFocus ? '' : undefined}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      placeholder="0"
      value={groupDigits(value)}
      onChange={(e) => {
        const before = e.target.value.slice(0, e.target.selectionStart ?? e.target.value.length);
        caret.current = before.replace(/\D/g, '').length;
        onChange(e.target.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 12));
      }}
      {...props}
    />
  );
}

// "= 1.5 lakh" next to big amounts, so Indian number words become familiar.
export function AmountWords({ value, className = '' }) {
  const words = amountInWords(value);
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      {words ? (
        <motion.span
          key={words}
          initial={{ opacity: 0, y: 6, filter: 'blur(3px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -6, filter: 'blur(3px)' }}
          transition={{ type: 'spring', duration: 0.3, bounce: 0 }}
          className={`shrink-0 rounded-full bg-card px-2.5 py-1 text-[12.5px] font-semibold whitespace-nowrap text-ink-2 ${className}`}
          aria-live="polite"
        >
          = {words}
        </motion.span>
      ) : null}
    </AnimatePresence>
  );
}

// Icon + colour for each kind of activity
export const ACTIVITY_STYLE = {
  income: { icon: ArrowDownLeft, bg: 'bg-brand-soft', fg: 'text-brand' },
  spend: { icon: ArrowUpRight, bg: 'bg-coral-soft', fg: 'text-coral' },
  to_goal: { icon: PiggyBank, bg: 'bg-brand-soft', fg: 'text-brand' },
  from_goal: { icon: Undo2, bg: 'bg-ink/[0.06]', fg: 'text-ink-2' },
  invest: { icon: Sprout, bg: 'bg-violet-soft', fg: 'text-violet' },
  sell: { icon: Wallet, bg: 'bg-violet-soft', fg: 'text-violet' },
};
