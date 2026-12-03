// First-visit intro: three quick screens that explain the whole app.
// Seen once, so it can be a little more expressive than the rest of the UI.
import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { spring } from '../lib/motion';

const STEPS = [
  {
    art: ['💸'],
    title: 'Here’s ₹1,00,000. It’s pretend.',
    text: 'FINOVA is a safe place to practise with money. Nothing here is real, so try things, make mistakes, and learn what works.',
  },
  {
    art: ['🫙', '🌱', '📘'],
    title: 'Save, invest and learn',
    text: 'Put money in savings jars, try investing in practice funds, and take short lessons. Every hard word has a tap-to-explain.',
  },
  {
    art: ['🏆'],
    title: 'Grow your Money Skills score',
    text: 'You earn points for good habits like saving first, learning and smart choices. Having more money doesn’t raise your score, so anyone can reach 100.',
  },
];

export function Welcome({ open, onClose }) {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const last = step === STEPS.length - 1;

  const move = (delta) => {
    setDirection(delta);
    setStep((s) => Math.max(0, Math.min(STEPS.length - 1, s + delta)));
  };

  const finish = () => {
    onClose();
    setTimeout(() => setStep(0), 300);
  };

  const current = STEPS[step];

  return (
    <Modal open={open} onClose={finish} title="Welcome to FINOVA" size="sm" hideTitle>
      <div className="relative overflow-hidden text-center">
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.div
            key={step}
            custom={direction}
            variants={{
              enter: (d) => ({ opacity: 0, x: d * 40, filter: 'blur(6px)' }),
              center: { opacity: 1, x: 0, filter: 'blur(0px)' },
              exit: (d) => ({ opacity: 0, x: d * -20, filter: 'blur(4px)', transition: { duration: 0.15 } }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={spring}
          >
            <div className="mx-auto mb-6 flex h-36 items-center justify-center gap-3 rounded-[26px] bg-gradient-to-br from-brand-soft via-paper to-violet-soft">
              {current.art.map((emoji, i) => (
                <motion.span
                  key={emoji}
                  className="text-[56px]"
                  initial={{ opacity: 0, y: 14, scale: 0.85 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: 'spring', duration: 0.6, bounce: 0.4, delay: 0.08 + i * 0.08 }}
                  aria-hidden
                >
                  {emoji}
                </motion.span>
              ))}
            </div>
            <h2 className="text-[26px] leading-tight font-bold">{current.title}</h2>
            <p className="mx-auto mt-3 max-w-sm text-[15px] leading-relaxed text-ink-2">{current.text}</p>
          </motion.div>
        </AnimatePresence>

        <div className="mt-7 flex justify-center gap-1.5" aria-hidden>
          {STEPS.map((_, i) => (
            <span key={i} className={`h-1.5 rounded-full transition-all duration-300 ${i === step ? 'w-6 bg-ink' : 'w-1.5 bg-ink/15'}`} />
          ))}
        </div>

        <div className="mt-6 flex gap-2">
          {step > 0 ? (
            <Button variant="soft" className="flex-1" onClick={() => move(-1)}>
              Back
            </Button>
          ) : (
            <Button variant="ghost" className="flex-1" onClick={finish}>
              Skip
            </Button>
          )}
          <Button data-autofocus="" className="flex-[2]" onClick={last ? finish : () => move(1)}>
            {last ? 'Let’s start' : 'Next'} <ArrowRight className="h-4 w-4" aria-hidden />
          </Button>
        </div>
      </div>
    </Modal>
  );
}
