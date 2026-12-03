// A short burst of confetti for rare, happy moments (a jar filled, a perfect quiz).
// Skipped entirely when the user prefers reduced motion.
import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useApp } from '../../lib/store';

const COLORS = ['#d7f36b', '#0b7a5c', '#7c6cf2', '#f5b53d', '#ff8a6b', '#3d8bfd'];

function makePieces() {
  return Array.from({ length: 28 }, (_, i) => {
    const angle = (i / 28) * Math.PI * 2 + Math.random() * 0.4;
    const distance = 140 + Math.random() * 160;
    return {
      id: i,
      x: Math.cos(angle) * distance,
      y: Math.sin(angle) * distance - 60,
      rotate: Math.random() * 540 - 270,
      color: COLORS[i % COLORS.length],
      size: 6 + Math.random() * 6,
      round: i % 3 === 0,
    };
  });
}

export function Celebrate() {
  const { celebration } = useApp();
  const reduce = useReducedMotion();
  const [burst, setBurst] = useState(null); // { id, pieces }

  useEffect(() => {
    if (!celebration || reduce) return;
    setBurst({ id: celebration, pieces: makePieces() });
    const timer = setTimeout(() => setBurst(null), 1600);
    return () => clearTimeout(timer);
  }, [celebration, reduce]);

  if (!burst) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[80] grid place-items-center" aria-hidden>
      {burst.pieces.map((p) => (
        <motion.span
          key={`${burst.id}-${p.id}`}
          className="absolute"
          style={{ width: p.size, height: p.round ? p.size : p.size * 0.45, background: p.color, borderRadius: p.round ? 999 : 2 }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 0.6, rotate: 0 }}
          animate={{ x: p.x, y: [0, p.y, p.y + 120], opacity: [1, 1, 0], scale: 1, rotate: p.rotate }}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1], times: [0, 0.55, 1] }}
        />
      ))}
    </div>
  );
}
