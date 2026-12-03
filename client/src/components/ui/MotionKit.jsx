// Reusable motion helpers: scroll reveals, change flashes, cursor spotlight, floating score deltas.
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useAnimate, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { spring, springFast, springHappy } from '../../lib/motion';

// ---------- Reveal: fade up into focus when scrolled into view ----------
// `index` staggers items in the same row (assumes up to 3 columns).
const revealVariants = {
  hidden: { opacity: 0, y: 16, filter: 'blur(4px)' },
  show: (index = 0) => ({ opacity: 1, y: 0, filter: 'blur(0px)', transition: { ...spring, delay: (index % 3) * 0.06 } }),
};

export function Reveal({ as = 'div', index = 0, lift = false, children, ...props }) {
  const Component = motion[as];
  return (
    <Component
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '0px 0px -40px 0px' }}
      variants={revealVariants}
      custom={index}
      // Hover lift lives here (not in CSS) so it doesn't fight Motion's own transform.
      whileHover={lift ? { y: -3, transition: springFast } : undefined}
      whileTap={lift ? { scale: 0.985, transition: springFast } : undefined}
      {...props}
    >
      {children}
    </Component>
  );
}

// ---------- Flash: briefly tint an element when `trigger` changes (not on first render) ----------
export function useFlash(trigger, color) {
  const [scope, animate] = useAnimate();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const el = scope.current;
    if (!el) return;
    el.style.backgroundColor = '';
    const rest = getComputedStyle(el).backgroundColor; // fade back to the element's own background
    animate(el, { backgroundColor: [color, rest] }, { duration: 1.6, ease: [0.22, 1, 0.36, 1] }).then(() => {
      el.style.backgroundColor = '';
    });
  }, [trigger]); // eslint-disable-line react-hooks/exhaustive-deps
  return scope;
}

// ---------- Spotlight: a soft glow that follows the mouse across a dark card ----------
// The card needs the `isolate` class so the glow sits behind its text.
export function useSpotlight(color = 'rgb(215 243 107 / 0.16)', size = 460) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 32 });
  const sy = useSpring(y, { stiffness: 260, damping: 32 });
  const glow = useSpring(0, { stiffness: 180, damping: 26 });
  const background = useMotionTemplate`radial-gradient(${size}px circle at ${sx}px ${sy}px, ${color}, transparent 65%)`;

  const handlers = reduce
    ? {}
    : {
        onPointerMove: (event) => {
          if (event.pointerType !== 'mouse') return;
          const rect = event.currentTarget.getBoundingClientRect();
          x.set(event.clientX - rect.left);
          y.set(event.clientY - rect.top);
          glow.set(1);
        },
        onPointerLeave: () => glow.set(0),
      };

  const layer = reduce ? null : <motion.div aria-hidden className="pointer-events-none absolute inset-0 -z-10" style={{ background, opacity: glow }} />;
  return { handlers, layer };
}

// ---------- Score deltas: "+5" floats up when the score rises ----------
export function useScoreDeltas(total) {
  const previous = useRef(total);
  const [deltas, setDeltas] = useState([]);

  useEffect(() => {
    const before = previous.current;
    previous.current = total;
    if (before == null || total == null || total <= before) return;
    const id = `${Date.now()}-${total}`;
    setDeltas((list) => [...list, { id, amount: total - before }]);
    setTimeout(() => setDeltas((list) => list.filter((d) => d.id !== id)), 1500);
  }, [total]);

  return deltas;
}

export function ScoreDeltas({ deltas, className = '' }) {
  return (
    <AnimatePresence>
      {deltas.map((delta) => (
        <motion.span
          key={delta.id}
          aria-hidden
          className={`pointer-events-none absolute z-10 rounded-full bg-lime px-2.5 py-1 text-[12px] font-bold text-on-lime shadow-lg ${className}`}
          initial={{ opacity: 0, y: 8, scale: 0.85 }}
          animate={{ opacity: 1, y: -22, scale: 1 }}
          exit={{ opacity: 0, y: -34, transition: { duration: 0.3 } }}
          transition={springHappy}
        >
          +{delta.amount} pts
        </motion.span>
      ))}
    </AnimatePresence>
  );
}
