// A number whose digits roll like an odometer when the value changes, so you can *see* money move.
// Digits are keyed from the right, so "₹9,999 → ₹10,000" rolls the existing digits and fades in the new one.
// Screen readers get the plain value; reduced-motion users see the change instantly (via MotionConfig).
import { AnimatePresence, motion } from 'motion/react';
import { rupees } from '../../lib/format';

const roll = { type: 'spring', duration: 0.8, bounce: 0 };
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const CELL = '1.2em';
const fade = 'linear-gradient(to bottom, transparent, #000 14%, #000 86%, transparent)';

export function RollingNumber({ value, format = rupees, rollIn = false, className = '' }) {
  const text = format(value);
  const [, prefix, body] = text.match(/^([^\d]*)(.*)$/);
  const chars = body.split('');

  return (
    <span className={`inline-flex items-center tabular-nums ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="inline-flex items-center" style={{ lineHeight: CELL }}>
        <AnimatePresence initial={rollIn} mode="popLayout">
          {prefix ? (
            <motion.span key={`prefix-${prefix}`} layout="position" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={roll}>
              {prefix}
            </motion.span>
          ) : null}
          {chars.map((char, i) => {
            const fromRight = chars.length - i;
            return /\d/.test(char) ? (
              <Digit key={`d${fromRight}`} digit={Number(char)} />
            ) : (
              <motion.span key={`s${fromRight}${char}`} layout="position" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={roll}>
                {char}
              </motion.span>
            );
          })}
        </AnimatePresence>
      </span>
    </span>
  );
}

function Digit({ digit, ref }) {
  return (
    <motion.span
      ref={ref}
      layout="position"
      className="relative inline-block overflow-hidden"
      style={{ height: CELL, maskImage: fade, WebkitMaskImage: fade }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={roll}
    >
      <span className="invisible">0</span>
      <motion.span className="absolute inset-x-0 top-0 flex flex-col text-center" initial={{ y: '0%' }} animate={{ y: `${-digit * 10}%` }} transition={roll}>
        {DIGITS.map((d) => (
          <span key={d} style={{ height: CELL }}>
            {d}
          </span>
        ))}
      </motion.span>
    </motion.span>
  );
}
