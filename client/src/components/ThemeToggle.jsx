// Light / dark switch. The icon swaps with a little turn; the page itself changes with a circular reveal.
import { AnimatePresence, motion } from 'motion/react';
import { Moon, Sun } from 'lucide-react';
import { useApp } from '../lib/store';

export function ThemeToggle({ withLabel = false, className = '' }) {
  const { theme, toggleTheme } = useApp();
  const dark = theme === 'dark';
  const Icon = dark ? Sun : Moon;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`press flex items-center gap-3 text-ink-3 transition-colors hover:text-ink ${className}`}
    >
      <span className="relative grid h-4 w-4 place-items-center">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={theme}
            className="absolute"
            initial={{ opacity: 0, rotate: -90, scale: 0.6, filter: 'blur(3px)' }}
            animate={{ opacity: 1, rotate: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, rotate: 90, scale: 0.6, filter: 'blur(3px)' }}
            transition={{ type: 'spring', duration: 0.45, bounce: 0.2 }}
          >
            <Icon className="h-4 w-4" aria-hidden />
          </motion.span>
        </AnimatePresence>
      </span>
      {withLabel ? <span>{dark ? 'Light mode' : 'Dark mode'}</span> : null}
    </button>
  );
}
