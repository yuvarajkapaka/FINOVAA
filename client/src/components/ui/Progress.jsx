// Progress bar and score ring. Both fill smoothly when their value changes.
// The bar animates clip-path (not width) so it never causes layout work.
import { motion } from 'motion/react';
import { RollingNumber } from './RollingNumber';

export function ProgressBar({ value, max = 100, color = 'var(--color-brand)', track = 'var(--track)', height = 8, label }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.round(value)}
      aria-label={label}
      className="relative w-full overflow-hidden rounded-full"
      style={{ height, background: track }}
    >
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{ background: color }}
        initial={{ clipPath: 'inset(0 100% 0 0 round 999px)' }}
        animate={{ clipPath: `inset(0 ${100 - pct}% 0 0 round 999px)` }}
        transition={{ type: 'spring', duration: 0.9, bounce: 0 }}
      />
    </div>
  );
}

export function ScoreRing({ value, max = 100, size = 140, stroke = 12, children }) {
  const r = (size - stroke) / 2;
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" style={{ stroke: 'var(--track)' }} strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="url(#score-gradient)"
          strokeWidth={stroke}
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: Math.max(0.001, value / max), opacity: value > 0 ? 1 : 0 }}
          transition={{ type: 'spring', duration: 1.2, bounce: 0, delay: 0.15 }}
        />
        <defs>
          <linearGradient id="score-gradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0b7a5c" />
            <stop offset="100%" stopColor="#7cc84a" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        {children ?? (
          <div>
            <RollingNumber value={value} format={String} rollIn className="font-display text-4xl font-bold" />
            <div className="text-xs font-medium text-ink-3">out of {max}</div>
          </div>
        )}
      </div>
    </div>
  );
}
