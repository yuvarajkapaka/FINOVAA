// Price charts. The line draws itself in on first view, and morphs to new prices when you skip a month.
import { useId, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { price as formatPrice } from '../../lib/format';

function buildPaths(values, width, height, padY = 4) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const points = values.map((v, i) => [
    (i / (values.length - 1)) * width,
    padY + (1 - (v - min) / span) * (height - padY * 2),
  ]);
  const line = points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
  const area = `${line} L${width},${height} L0,${height} Z`;
  return { line, area, points };
}

const drawIn = { type: 'spring', duration: 1.1, bounce: 0 };
const morph = { type: 'spring', duration: 0.8, bounce: 0 };

export function Sparkline({ values, color, height = 44 }) {
  const gradientId = useId();
  const { line, area } = useMemo(() => buildPaths(values, 100, height), [values, height]);
  return (
    <motion.svg
      viewBox={`0 0 100 ${height}`}
      preserveAspectRatio="none"
      className="block w-full overflow-visible"
      style={{ height }}
      initial={{ clipPath: 'inset(-4px 100% -4px 0)' }}
      animate={{ clipPath: 'inset(-4px 0% -4px 0)' }}
      transition={drawIn}
      aria-hidden
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.path initial={{ d: area, opacity: 0 }} animate={{ d: area, opacity: 1 }} transition={{ d: morph, opacity: { duration: 0.6, delay: 0.3 } }} fill={`url(#${gradientId})`} />
      <motion.path
        initial={{ d: line }}
        animate={{ d: line }}
        transition={morph}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </motion.svg>
  );
}

// Bigger chart with a hover/touch read-out of each month's price.
export function PriceChart({ history, color, currentMonth }) {
  const gradientId = useId();
  const width = 600;
  const height = 180;
  const values = history.map((h) => h.price);
  const { line, area, points } = useMemo(() => buildPaths(values, width, height, 12), [values]);
  const [hover, setHover] = useState(null);
  const index = hover ?? history.length - 1;
  const [px, py] = points[index];
  const monthsAgo = currentMonth - history[index].month;

  const onPointer = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - rect.left) / rect.width;
    setHover(Math.max(0, Math.min(history.length - 1, Math.round(ratio * (history.length - 1)))));
  };

  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between">
        <div>
          <div className="font-display text-2xl font-bold tabular-nums">{formatPrice(values[index])}</div>
          <div className="text-[13px] text-ink-3">
            {monthsAgo === 0 ? 'Price now' : `Price ${monthsAgo} month${monthsAgo > 1 ? 's' : ''} ago`}
          </div>
        </div>
        <div className="text-[12px] text-ink-3">Last 12 months</div>
      </div>
      <div className="relative">
        <motion.svg
          initial={{ clipPath: 'inset(-4px 100% -4px 0)' }}
          animate={{ clipPath: 'inset(-4px 0% -4px 0)' }}
          transition={drawIn}
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="none"
          className="block h-[180px] w-full touch-none overflow-visible"
          onPointerMove={onPointer}
          onPointerDown={onPointer}
          onPointerLeave={() => setHover(null)}
          role="img"
          aria-label={`Price chart for the last 12 months. Now ${formatPrice(values[values.length - 1])}.`}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.2" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((f) => (
            <line key={f} x1="0" x2={width} y1={height * f} y2={height * f} style={{ stroke: 'var(--track)' }} vectorEffect="non-scaling-stroke" />
          ))}
          <motion.path initial={{ d: area, opacity: 0 }} animate={{ d: area, opacity: 1 }} transition={{ d: morph, opacity: { duration: 0.6, delay: 0.3 } }} fill={`url(#${gradientId})`} />
          <motion.path
            initial={{ d: line }}
            animate={{ d: line }}
            transition={morph}
            fill="none"
            stroke={color}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
          <line x1={px} x2={px} y1="0" y2={height} style={{ stroke: 'rgb(var(--ring) / 0.18)' }} strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
        </motion.svg>
        {/* Dot drawn in HTML so it stays round on any screen width */}
        <span
          className="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow"
          style={{ left: `${(px / width) * 100}%`, top: `${(py / height) * 100}%`, background: color }}
        />
      </div>
      <div className="mt-2 flex justify-between text-[11px] font-medium text-ink-3">
        <span>11 months ago</span>
        <span>Now</span>
      </div>
    </div>
  );
}
