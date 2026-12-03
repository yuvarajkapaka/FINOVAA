// A glass jar whose liquid rises as you save. The surface sloshes once each time the level changes.
import { useId } from 'react';
import { motion } from 'motion/react';

const TOP = 14; // inside of the jar starts here (viewBox units)
const DEPTH = 62; // inside height

// A wavy surface wide enough to slide sideways, filled down to below the jar.
function wavePath() {
  let d = `M -64 ${TOP}`;
  for (let x = -64; x <= 128; x += 4) d += ` L ${x} ${(TOP + Math.sin((x / 32) * Math.PI * 2) * 2.5).toFixed(2)}`;
  return `${d} L 128 ${TOP + DEPTH + 12} L -64 ${TOP + DEPTH + 12} Z`;
}
const WAVE = wavePath();

export function JarFill({ percent, emoji, size = 72 }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const level = Math.max(0, Math.min(100, percent)) / 100;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size * 1.25 }} role="img" aria-label={`Jar ${percent}% full`}>
      <svg viewBox="0 0 64 80" className="h-full w-full overflow-visible" aria-hidden>
        <defs>
          <clipPath id={`${id}-inside`}>
            <rect x="6" y={TOP} width="52" height={DEPTH} rx="13" />
          </clipPath>
          <linearGradient id={`${id}-liquid`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3fc08f" />
            <stop offset="100%" stopColor="#0b7a5c" />
          </linearGradient>
        </defs>

        {/* lid */}
        <rect x="13" y="3" width="38" height="9" rx="3.5" style={{ fill: 'var(--color-ink)' }} />
        <rect x="10" y="10" width="44" height="5" rx="2.5" style={{ fill: 'var(--color-ink)' }} opacity="0.85" />

        {/* glass */}
        <rect x="6" y={TOP} width="52" height={DEPTH} rx="13" style={{ fill: 'rgb(var(--ring) / 0.05)' }} />

        {/* liquid */}
        <g clipPath={`url(#${id}-inside)`}>
          <motion.g initial={{ y: DEPTH }} animate={{ y: (1 - level) * DEPTH }} transition={{ type: 'spring', duration: 1.1, bounce: 0.2 }}>
            <motion.path
              d={WAVE}
              fill={`url(#${id}-liquid)`}
              initial={{ x: 0 }}
              animate={{ x: -((percent * 7) % 32) }}
              transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
              opacity={level > 0 ? 1 : 0}
            />
          </motion.g>
        </g>

        {/* glass edge + shine */}
        <rect x="6" y={TOP} width="52" height={DEPTH} rx="13" fill="none" style={{ stroke: 'rgb(var(--ring) / 0.16)' }} strokeWidth="1.5" />
        <rect x="12" y={TOP + 8} width="4.5" height="34" rx="2.25" fill="white" opacity="0.55" />
      </svg>
      <span className="absolute inset-x-0 bottom-[18%] mx-auto grid h-[38%] w-[38%] place-items-center rounded-full bg-card/90 text-[0.95em] shadow-sm" style={{ fontSize: size * 0.24 }}>
        {emoji}
      </span>
    </div>
  );
}
