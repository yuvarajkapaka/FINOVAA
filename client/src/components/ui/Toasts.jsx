// Small messages that confirm what just happened. They stack and slide out of the way of each other.
// Tap to dismiss, or swipe sideways.
import { AnimatePresence, motion, useMotionValue, useTransform } from 'motion/react';
import { CircleAlert, CircleCheck } from 'lucide-react';
import { useApp } from '../../lib/store';
import { spring, springHappy } from '../../lib/motion';

export function Toasts() {
  const { toasts, dismissToast } = useApp();
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-[70] flex flex-col items-center gap-2 px-4 lg:bottom-8">
      <AnimatePresence initial={false} mode="popLayout">
        {toasts.map((toast) => (
          <Toast key={toast.id} toast={toast} onDismiss={() => dismissToast(toast.id)} />
        ))}
      </AnimatePresence>
    </div>
  );
}

function Toast({ toast, onDismiss, ref }) {
  const x = useMotionValue(0);
  const opacity = useTransform(x, [-160, 0, 160], [0, 1, 0]);

  return (
    <motion.div
      ref={ref}
      layout
      role="status"
      initial={{ opacity: 0, y: 16, scale: 0.96, filter: 'blur(4px)' }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
      transition={spring}
      className="pointer-events-auto"
    >
      <motion.div
        drag="x"
        dragSnapToOrigin
        dragElastic={0.7}
        style={{ x, opacity }}
        onDragEnd={(event, info) => {
          if (Math.abs(info.offset.x) > 90 || Math.abs(info.velocity.x) > 500) onDismiss();
        }}
        onTap={onDismiss}
        className="flex max-w-md cursor-grab touch-pan-y items-center gap-3 rounded-2xl bg-night py-3 pr-5 pl-4 text-left text-[14px] font-medium text-white shadow-[0_16px_40px_-12px_rgb(18_20_23/0.45)] select-none active:cursor-grabbing"
      >
        {toast.badge ? (
          // A badge pops in with a little spin: a rare, happy moment.
          <motion.span
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-lime text-[20px]"
            initial={{ scale: 0.4, rotate: -25 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ ...springHappy, delay: 0.1 }}
            aria-hidden
          >
            {toast.badge.emoji}
          </motion.span>
        ) : toast.tone === 'error' ? (
          <CircleAlert className="h-5 w-5 shrink-0 text-[#ff9a85]" aria-hidden />
        ) : (
          <CircleCheck className="h-5 w-5 shrink-0 text-lime" aria-hidden />
        )}
        {toast.badge ? (
          <span>
            <span className="block text-[12px] font-semibold tracking-wide text-lime uppercase">Badge unlocked</span>
            <span className="block">
              {toast.badge.name} <span className="text-white/60">· Earned for: {toast.badge.how.charAt(0).toLowerCase() + toast.badge.how.slice(1)}</span>
            </span>
          </span>
        ) : (
          <span>{toast.message}</span>
        )}
      </motion.div>
    </motion.div>
  );
}
