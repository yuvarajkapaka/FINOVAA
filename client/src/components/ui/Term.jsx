// An underlined word you can hover, focus or tap to see a plain-language explanation.
import { useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { CircleHelp } from 'lucide-react';
import { GLOSSARY } from '../../lib/glossary';

export function Term({ id, children, icon = false, dark = false }) {
  const entry = GLOSSARY[id];
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState(null);
  const ref = useRef(null);
  const tipId = useId();

  useLayoutEffect(() => {
    if (!open || !ref.current) return;
    const place = () => {
      const r = ref.current.getBoundingClientRect();
      const half = 140;
      const left = Math.min(window.innerWidth - half - 12, Math.max(half + 12, r.left + r.width / 2));
      const below = r.top < 150;
      setPos({ left, top: below ? r.bottom + 10 : r.top - 10, below });
    };
    place();
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return () => {
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
    };
  }, [open]);

  if (!entry) return children;

  return (
    <>
      <button
        ref={ref}
        type="button"
        aria-describedby={open ? tipId : undefined}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
        className={`inline-flex cursor-help items-center gap-1 rounded-[4px] text-left ${
          icon ? '' : `underline decoration-dotted decoration-[1.5px] underline-offset-[3px] ${dark ? 'decoration-white/40' : 'decoration-ink/30'}`
        }`}
      >
        {children ?? entry.term}
        {icon ? <CircleHelp className={`h-3.5 w-3.5 ${dark ? 'text-white/50' : 'text-ink-3'}`} aria-label={`What is ${entry.term}?`} /> : null}
      </button>
      {createPortal(
        <AnimatePresence>
          {open && pos ? (
            <motion.div
              id={tipId}
              role="tooltip"
              className="pointer-events-none fixed z-[60] w-[280px] rounded-2xl bg-night px-4 py-3 text-left text-[13px] leading-relaxed text-white/85 shadow-xl"
              style={{
                left: pos.left,
                top: pos.top,
                x: '-50%',
                y: pos.below ? 0 : '-100%',
                transformOrigin: pos.below ? 'top center' : 'bottom center',
              }}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.1 } }}
              transition={{ type: 'spring', duration: 0.25, bounce: 0 }}
            >
              <span className="mb-0.5 block font-semibold text-white">{entry.term}</span>
              {entry.text}
            </motion.div>
          ) : null}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
}
