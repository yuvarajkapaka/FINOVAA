// Shared motion settings so the whole app moves the same way.
// Soft springs without bounce for everyday UI; a little bounce only for rare, happy moments.

export const spring = { type: 'spring', duration: 0.45, bounce: 0 };
export const springFast = { type: 'spring', duration: 0.3, bounce: 0 };
export const springHappy = { type: 'spring', duration: 0.55, bounce: 0.35 };
export const easeOut = [0.22, 1, 0.36, 1];

// Elements "come into focus": fade + small rise + un-blur.
export const fadeUp = {
  initial: { opacity: 0, y: 10, filter: 'blur(4px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  transition: spring,
};

// For lists: the parent staggers, each child fades up.
export const listParent = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05, delayChildren: 0.04 } },
};
export const listChild = {
  hidden: { opacity: 0, y: 12, filter: 'blur(4px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: spring },
};
