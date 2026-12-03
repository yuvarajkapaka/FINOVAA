// The living background behind the whole app.
//
// Three large, soft colour glows drift slowly in a loop. Their colours shift to match the page you're on,
// they lean gently towards your cursor, and they move at different speeds as you scroll (parallax).
// A faint grain sits on top so it never looks flat. With "reduce motion" on, it stays still.
//
// Each glow is three nested layers so the different motions never fight each other:
//   1. parallax (cursor + scroll)   2. slow drift loop   3. colour (changes per page)
import { useEffect } from 'react';
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';

// Soft colours for each page: [top-left, top-right, bottom]
const PALETTES = {
  home: ['#8fe0bf', '#e2f58f', '#c7bdff'],
  money: ['#7fdcb6', '#d7f36b', '#a8e6d4'],
  invest: ['#bdb2ff', '#9cc3ff', '#e2f58f'],
  learn: ['#a9c8ff', '#c7bdff', '#9fe3d0'],
  choices: ['#ffd27a', '#ffb39a', '#e2f58f'],
  ask: ['#e2f58f', '#8fe0bf', '#c7bdff'],
};

const BLOBS = [
  {
    position: { top: '-28vmax', left: '-18vmax' },
    size: '64vmax',
    drift: { x: ['0vw', '7vw', '-2vw'], y: ['0vh', '6vh', '-3vh'], scale: [1, 1.1, 0.97] },
    duration: 26,
    pointer: 26, // how far it leans towards the cursor (px)
    scroll: 0.06, // how much it moves with scrolling
  },
  {
    position: { top: '-22vmax', right: '-22vmax' },
    size: '58vmax',
    drift: { x: ['0vw', '-6vw', '2vw'], y: ['0vh', '8vh', '2vh'], scale: [1, 0.94, 1.06] },
    duration: 32,
    pointer: -34,
    scroll: 0.12,
  },
  {
    position: { bottom: '-34vmax', left: '18vw' },
    size: '66vmax',
    drift: { x: ['0vw', '-8vw', '5vw'], y: ['0vh', '-5vh', '3vh'], scale: [1.04, 0.96, 1.08] },
    duration: 38,
    pointer: 18,
    scroll: -0.04,
  },
];

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

export function AmbientBackground({ page, dark = false }) {
  const reduce = useReducedMotion();
  const colors = PALETTES[page] || PALETTES.home;

  // Cursor position from -1 to 1, smoothed with a spring so the glows glide rather than jump.
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 40, damping: 20 });
  const smoothY = useSpring(pointerY, { stiffness: 40, damping: 20 });
  const { scrollY } = useScroll();

  useEffect(() => {
    if (reduce || !window.matchMedia('(pointer: fine)').matches) return;
    const onMove = (event) => {
      pointerX.set((event.clientX / window.innerWidth) * 2 - 1);
      pointerY.set((event.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reduce, pointerX, pointerY]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {BLOBS.map((blob, i) => (
        <Blob key={i} blob={blob} color={colors[i]} strength={dark ? 0.2 : 0.55} reduce={reduce} smoothX={smoothX} smoothY={smoothY} scrollY={scrollY} />
      ))}
      <div className={`absolute inset-0 ${dark ? 'opacity-[0.06] mix-blend-soft-light' : 'opacity-[0.05] mix-blend-multiply'}`} style={{ backgroundImage: GRAIN }} />
    </div>
  );
}

function Blob({ blob, color, strength, reduce, smoothX, smoothY, scrollY }) {
  // 1. Parallax: lean towards the cursor, and drift with the scroll at this glow's own speed.
  const x = useTransform(smoothX, (v) => (reduce ? 0 : v * blob.pointer));
  const y = useTransform([smoothY, scrollY], ([v, s]) => (reduce ? 0 : v * blob.pointer - s * blob.scroll));

  return (
    <motion.div className="absolute" style={{ ...blob.position, width: blob.size, height: blob.size, x, y }}>
      {/* 2. A slow, endless drift */}
      <motion.div
        className="h-full w-full will-change-transform"
        animate={reduce ? undefined : blob.drift}
        transition={{ duration: blob.duration, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
      >
        {/* 3. The colour, which blends to the new page's palette */}
        <motion.div
          className="h-full w-full rounded-full"
          style={{
            maskImage: 'radial-gradient(closest-side, #000 0%, rgb(0 0 0 / 0.55) 45%, transparent 100%)',
            WebkitMaskImage: 'radial-gradient(closest-side, #000 0%, rgb(0 0 0 / 0.55) 45%, transparent 100%)',
          }}
          initial={false}
          animate={{ backgroundColor: color, opacity: strength }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        />
      </motion.div>
    </motion.div>
  );
}
