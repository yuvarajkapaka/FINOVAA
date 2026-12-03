// "What if?" calculator: how much could saving a little every month grow to?
// Drag the sliders and the chart reshapes live. It shows compound growth: your growth starts growing too.
import { useId, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { rupees } from '../lib/format';
import { RollingNumber } from './ui/RollingNumber';
import { Segmented } from './ui/Bits';
import { Reveal } from './ui/MotionKit';

const PLACES = [
  { value: 'savings', label: 'Savings account', rate: 0.035, note: 'about 3.5% a year, very safe' },
  { value: 'fd', label: 'Fixed deposit', rate: 0.065, note: 'about 6.5% a year, safe' },
  { value: 'index', label: 'Index fund', rate: 0.12, note: 'about 12% a year on average, with ups and downs' },
];

const POINTS = 31; // the chart always has the same number of points, so its shape can morph smoothly
const morph = { type: 'spring', duration: 0.7, bounce: 0 };

// Value after `months` of investing `monthly` at a yearly `rate`, growing every month.
function grow(monthly, rate, months) {
  const r = rate / 12;
  if (months <= 0) return 0;
  return monthly * ((Math.pow(1 + r, months) - 1) / r) * (1 + r);
}

export function GrowthCalculator() {
  const [monthly, setMonthly] = useState(2000);
  const [years, setYears] = useState(10);
  const [place, setPlace] = useState('index');
  const { rate, note } = PLACES.find((p) => p.value === place);

  const months = years * 12;
  const total = Math.round(grow(monthly, rate, months));
  const putIn = monthly * months;
  const growth = total - putIn;

  return (
    <Reveal as="section" className="card mt-10 p-6 sm:p-8">
      <div className="max-w-2xl">
        <p className="eyebrow">What if?</p>
        <h2 className="mt-1 text-[26px] leading-tight font-bold">See how a little every month can grow</h2>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-2">
          When money grows, the growth starts growing too. That’s <span className="font-semibold text-ink">compound growth</span>, and time is what powers
          it. Drag the sliders to see.
        </p>
      </div>

      <div className="mt-7 grid gap-8 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-2">
          <Slider label="Every month" value={monthly} display={rupees(monthly)} min={500} max={25000} step={500} onChange={setMonthly} />
          <Slider label="For" value={years} display={`${years} year${years > 1 ? 's' : ''}`} min={1} max={30} step={1} onChange={setYears} />
          <div>
            <div className="mb-2 text-[13px] font-semibold text-ink-2">Put it in</div>
            <Segmented layoutId="growth-place" value={place} onChange={setPlace} options={PLACES.map(({ value, label }) => ({ value, label }))} />
            <p className="mt-2 text-[12.5px] text-ink-3">Grows {note}.</p>
          </div>
        </div>

        <div className="lg:col-span-3">
          <div className="grid grid-cols-3 gap-3">
            <Result label="You put in" value={putIn} />
            <Result label="Growth" value={growth} className="text-brand" prefix="+" />
            <Result label="Could grow to" value={total} big />
          </div>
          <p className="mt-3 text-[14px] leading-relaxed text-ink-2">
            {growth > putIn ? (
              <>
                After {years} years, the <span className="font-semibold text-brand">growth</span> is bigger than everything you put in.{' '}
                <span className="font-semibold text-ink">That’s compounding at work.</span>
              </>
            ) : growth > putIn * 0.25 ? (
              <>Growth adds about {Math.round((growth / putIn) * 100)}% on top of what you put in. Try more years to see it speed up.</>
            ) : (
              <>Growth is small at first. Try more years, or a faster-growing option.</>
            )}
          </p>
          <GrowthChart monthly={monthly} rate={rate} years={years} />
          <p className="mt-3 text-[12px] leading-relaxed text-ink-3">
            An estimate with steady growth, for learning only. Real investments go up and down, and past averages aren’t promises.
          </p>
        </div>
      </div>
    </Reveal>
  );
}

function Slider({ label, value, display, min, max, step, onChange }) {
  const id = useId();
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <label htmlFor={id} className="text-[13px] font-semibold text-ink-2">
          {label}
        </label>
        <span className="font-display text-[18px] font-bold tabular-nums">{display}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-2 w-full cursor-pointer accent-ink"
      />
    </div>
  );
}

function Result({ label, value, big = false, prefix = '', className = '' }) {
  return (
    <div className={`min-w-0 rounded-2xl p-3 sm:p-4 ${big ? 'bg-night text-white' : 'bg-paper'}`}>
      <div className={`text-[12px] ${big ? 'text-white/60' : 'text-ink-3'}`}>{label}</div>
      <RollingNumber
        value={value}
        format={(v) => prefix + rupees(v)}
        className={`mt-1 font-display font-bold ${big ? 'text-[17px] text-lime sm:text-[22px]' : 'text-[15px] sm:text-[19px]'} ${className}`}
      />
    </div>
  );
}

function GrowthChart({ monthly, rate, years }) {
  const gradientId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const width = 600;
  const height = 200;

  const { totalArea, totalLine, putInLine, end } = useMemo(() => {
    const samples = Array.from({ length: POINTS }, (_, i) => {
      const months = (i / (POINTS - 1)) * years * 12;
      return { total: grow(monthly, rate, months), putIn: monthly * months };
    });
    // Scale against the fastest-growing option, so switching to a safer one visibly lowers the curve.
    const best = Math.max(...PLACES.map((p) => p.rate));
    const max = grow(monthly, best, years * 12) || 1;
    const x = (i) => (i / (POINTS - 1)) * width;
    const y = (v) => height - 8 - (v / max) * (height - 24);
    const line = (key) => samples.map((s, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(s[key]).toFixed(1)}`).join(' ');
    const totalLineD = line('total');
    return {
      totalLine: totalLineD,
      totalArea: `${totalLineD} L${width},${height} L0,${height} Z`,
      putInLine: line('putIn'),
      end: { y: y(samples[samples.length - 1].total) },
    };
  }, [monthly, rate, years]);

  return (
    <div className="relative mt-4 rounded-3xl bg-paper p-4 pb-3">
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="block h-[200px] w-full overflow-visible" role="img" aria-label="Chart of how the money grows over time">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0b7a5c" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#0b7a5c" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <motion.path initial={false} animate={{ d: totalArea }} transition={morph} fill={`url(#${gradientId})`} />
        <motion.path
          initial={false}
          animate={{ d: totalLine }}
          transition={morph}
          fill="none"
          stroke="#0b7a5c"
          strokeWidth="3"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
        <motion.path
          initial={false}
          animate={{ d: putInLine }}
          transition={morph}
          fill="none"
          style={{ stroke: 'var(--color-ink)' }}
          strokeOpacity="0.45"
          strokeWidth="2"
          strokeDasharray="5 6"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <motion.span
        className="pointer-events-none absolute top-4 right-4 -mt-[7px] -mr-[7px] h-3.5 w-3.5 rounded-full border-[3px] border-white bg-brand shadow"
        initial={false}
        animate={{ y: (end.y / height) * 200 }}
        transition={morph}
      />
      <div className="mt-2 flex items-center justify-between text-[11.5px] font-medium text-ink-3">
        <span>Now</span>
        <span className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="h-0.5 w-4 rounded bg-brand" /> Total
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-0 w-4 border-t-2 border-dashed border-ink/45" /> You put in
          </span>
        </span>
        <span>
          In {years} year{years > 1 ? 's' : ''}
        </span>
      </div>
    </div>
  );
}
