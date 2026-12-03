// The list of everything that changed your spending money.
// Brand-new entries slide in at the top with a brief highlight; when you filter, entries simply
// fade in and out while the rest glide into place.
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { rupees, signedRupees, timeAgo } from '../lib/format';
import { spring, springFast } from '../lib/motion';
import { ACTIVITY_STYLE } from './ui/Bits';

export const ACTIVITY_FILTERS = [
  { id: 'all', label: 'All', kinds: null },
  { id: 'in', label: 'Money in', kinds: ['income'] },
  { id: 'spend', label: 'Spending', kinds: ['spend'] },
  { id: 'saving', label: 'Saving', kinds: ['to_goal', 'from_goal'] },
  { id: 'investing', label: 'Investing', kinds: ['invest', 'sell'] },
];

export function ActivityFilters({ value, onChange, items }) {
  return (
    <div role="tablist" aria-label="Filter activity" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
      {ACTIVITY_FILTERS.map((filter) => {
        const active = value === filter.id;
        const count = filter.kinds ? items.filter((i) => filter.kinds.includes(i.kind)).length : items.length;
        return (
          <button
            key={filter.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(filter.id)}
            className={`relative shrink-0 rounded-full px-3.5 py-2 text-[13px] font-semibold transition-colors ${active ? 'text-paper' : 'text-ink-2 hover:text-ink'}`}
          >
            {active ? <motion.span layoutId="activity-filter" transition={springFast} className="absolute inset-0 rounded-full bg-ink" /> : null}
            <span className="relative">
              {filter.label} <span className={active ? 'opacity-60' : 'text-ink-3'}>{count}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function filterActivity(items, filterId) {
  const filter = ACTIVITY_FILTERS.find((f) => f.id === filterId);
  return filter?.kinds ? items.filter((i) => filter.kinds.includes(i.kind)) : items;
}

export function ActivityList({ items, compact = false }) {
  // Remember the newest entry we've already shown, so only truly new ones get the highlight.
  const [seenUpTo] = useState(() => Math.max(0, ...items.map((i) => i.id)));
  const newest = useRef(seenUpTo);
  const threshold = newest.current;
  useEffect(() => {
    newest.current = Math.max(newest.current, ...items.map((i) => i.id));
  });

  if (!items.length) {
    return <p className="px-2 py-10 text-center text-[14px] text-ink-3">Nothing here yet.</p>;
  }

  return (
    <ul className="divide-y divide-line">
      <AnimatePresence initial={false} mode="popLayout">
        {items.map((item) => {
          const style = ACTIVITY_STYLE[item.kind] || ACTIVITY_STYLE.income;
          const Icon = style.icon;
          const isNew = item.id > threshold;
          return (
            <motion.li
              key={item.id}
              layout="position"
              initial={isNew ? { opacity: 0, y: -10, backgroundColor: 'rgba(215, 243, 107, 0.55)' } : { opacity: 0 }}
              animate={{ opacity: 1, y: 0, backgroundColor: 'rgba(215, 243, 107, 0)' }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={{ ...spring, backgroundColor: { duration: 1.8, ease: [0.22, 1, 0.36, 1] } }}
              className={`flex items-center gap-3 rounded-2xl ${compact ? 'py-3' : 'px-2 py-3.5'}`}
            >
              <span className={`grid shrink-0 place-items-center rounded-xl ${style.bg} ${style.fg} ${compact ? 'h-9 w-9' : 'h-10 w-10'}`}>
                <Icon className={compact ? 'h-4 w-4' : 'h-[18px] w-[18px]'} aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className={`block truncate font-semibold ${compact ? 'text-[14px]' : 'text-[14.5px]'}`}>{item.title}</span>
                <span className="block text-[12.5px] text-ink-3">{timeAgo(item.createdAt)}</span>
              </span>
              <span className="text-right">
                <span className={`block font-semibold tabular-nums ${compact ? 'text-[14px]' : 'text-[14.5px]'} ${item.amount > 0 ? 'text-brand' : ''}`}>
                  {signedRupees(item.amount)}
                </span>
                {compact ? null : <span className="block text-[12px] text-ink-3 tabular-nums">Left: {rupees(item.cashAfter)}</span>}
              </span>
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ul>
  );
}
