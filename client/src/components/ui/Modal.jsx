// A dialog. On phones it rises from the bottom like a sheet (and can be dragged down to close);
// on larger screens it sits in the middle. Handles Escape, focus trapping, focus return and scroll lock.
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useDragControls, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react';
import { X } from 'lucide-react';
import { spring } from '../../lib/motion';
import { useMedia } from '../../lib/useMedia';

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

// `progress`: show a thin bar at the top that fills as you scroll (used for lessons).
export function Modal({ open, onClose, title, size = 'md', hideTitle = false, progress = false, children }) {
  return createPortal(
    <AnimatePresence>
      {open ? (
        <Panel key="modal" onClose={onClose} title={title} size={size} hideTitle={hideTitle} progress={progress}>
          {children}
        </Panel>
      ) : null}
    </AnimatePresence>,
    document.body
  );
}

function Panel({ onClose, title, size, hideTitle, progress, children }) {
  const panelRef = useRef(null);
  const contentRef = useRef(null);
  const { scrollYProgress } = useScroll({ container: contentRef });
  const readProgress = useSpring(scrollYProgress, { stiffness: 220, damping: 32 });
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    const panel = panelRef.current;
    const first = panel?.querySelector('[data-autofocus]') || panel;
    first?.focus({ preventScroll: true });

    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    document.body.style.paddingRight = `${scrollbar}px`;

    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onCloseRef.current();
      }
      if (event.key === 'Tab' && panel) {
        const items = [...panel.querySelectorAll(FOCUSABLE)];
        if (!items.length) return;
        const firstItem = items[0];
        const lastItem = items[items.length - 1];
        if (event.shiftKey && document.activeElement === firstItem) {
          event.preventDefault();
          lastItem.focus();
        } else if (!event.shiftKey && document.activeElement === lastItem) {
          event.preventDefault();
          firstItem.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, []);

  const width = { sm: 'sm:max-w-md', md: 'sm:max-w-lg', lg: 'sm:max-w-2xl' }[size];
  const isPhone = useMedia('(max-width: 639px)');
  const dragControls = useDragControls();
  const y = useMotionValue(0);
  const dim = useTransform(y, [0, 400], [1, 0.25]); // backdrop fades as you drag the sheet down
  const startDrag = (event) => isPhone && dragControls.start(event);

  // Phones: a sheet that slides fully in and out. Larger screens: a subtle rise and scale.
  const motionProps = isPhone
    ? {
        // pixels (not %) so the backdrop can fade in step with the drag
        initial: { y: window.innerHeight },
        animate: { y: 0 },
        exit: { y: window.innerHeight, transition: { duration: 0.26, ease: [0.4, 0, 1, 1] } },
        transition: { type: 'spring', duration: 0.5, bounce: 0 },
        drag: 'y',
        dragControls,
        dragListener: false,
        dragConstraints: { top: 0, bottom: 0 },
        dragElastic: { top: 0, bottom: 0.8 },
        onDragEnd: (event, info) => {
          if (info.offset.y > 110 || info.velocity.y > 600) onClose();
        },
      }
    : {
        initial: { opacity: 0, y: 32, scale: 0.98 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: 16, scale: 0.98, transition: { duration: 0.16, ease: [0.4, 0, 1, 1] } },
        transition: spring,
      };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.18 } }}
        transition={{ duration: 0.25 }}
        onClick={onClose}
      >
        <motion.div className="h-full w-full bg-black/40 backdrop-blur-[3px]" style={{ opacity: dim }} />
      </motion.div>
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={`relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[30px] bg-card shadow-2xl outline-none sm:rounded-[30px] ${width}`}
        style={{ y }}
        {...motionProps}
      >
        {progress ? (
          <motion.div
            aria-hidden
            className="absolute inset-x-0 top-0 z-10 h-1 origin-left bg-brand"
            style={{ scaleX: readProgress }}
          />
        ) : null}
        {isPhone ? (
          <div onPointerDown={startDrag} className="flex cursor-grab touch-none justify-center pt-3" aria-hidden>
            <span className="h-1.5 w-10 rounded-full bg-ink/15" />
          </div>
        ) : null}
        <div onPointerDown={startDrag} className="flex touch-none items-center justify-between gap-4 px-6 pt-3 pb-1 sm:px-7 sm:pt-6">
          {hideTitle ? <span /> : <h2 className="text-xl font-bold">{title}</h2>}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="press -mr-2 grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink-2 transition-colors hover:bg-ink/[0.06] hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div ref={contentRef} className="relative overflow-y-auto px-6 pt-2 pb-6 sm:px-7 sm:pb-7">
          {children}
        </div>
      </motion.div>
    </div>
  );
}
