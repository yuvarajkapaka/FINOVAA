// Choices: "What would you do?" real-life money moments. Practice only, never touches your money.
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Loader2, RotateCcw } from 'lucide-react';
import { useApp } from '../lib/store';
import { api } from '../lib/api';
import { fadeUp, listChild, listParent, spring } from '../lib/motion';
import { Reveal } from '../components/ui/MotionKit';
import { ProgressBar } from '../components/ui/Progress';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { Badge, PageHeader, RATING_BADGE } from '../components/ui/Bits';

const RATING_CARD = {
  great: 'bg-brand-soft',
  okay: 'bg-sun-soft',
  risky: 'bg-coral-soft',
};

export default function Choices() {
  const { state } = useApp();
  const [openId, setOpenId] = useState(null);
  const answered = state.challenges.filter((c) => c.rating).length;
  const part = state.score.parts.find((p) => p.id === 'choices');

  return (
    <div>
      <PageHeader
        title="What would you do?"
        subtitle="Real-life money moments. Pick what you’d do and see how it plays out. This is practice, so it never changes your money."
      />

      <motion.section {...fadeUp} className="card mb-8 p-6 sm:p-7">
        <div className="flex items-baseline justify-between">
          <h2 className="text-[17px] font-bold">
            {answered} of {state.challenges.length} answered
          </h2>
          <span className="text-[13px] text-ink-3 tabular-nums">
            {part.points} / {part.max} points
          </span>
        </div>
        <div className="mt-3">
          <ProgressBar value={part.points} max={part.max} color="linear-gradient(90deg, #e0a526, #f08a4b)" height={10} label="Choices points" />
        </div>
        <p className="mt-3 text-[13px] text-ink-3">Great choice = 5 points · Okay = 3 · Risky = 1. You can always try again.</p>
      </motion.section>

      <div className="grid gap-4 md:grid-cols-2">
        {state.challenges.map((challenge, i) => (
          <Reveal
            as="button"
            key={challenge.id}
            index={i % 2}
            lift
            type="button"
            onClick={() => setOpenId(challenge.id)}
            className="card card-hover flex gap-4 p-5 text-left"
          >
            {/* The icon flies into the challenge when you open it (shared layout animation). */}
            {openId === challenge.id ? (
              <span className="h-14 w-14 shrink-0" />
            ) : (
              <motion.span layoutId={`challenge-tile-${challenge.id}`} transition={spring} className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-paper text-[28px]" aria-hidden>
                {challenge.emoji}
              </motion.span>
            )}
            <span className="min-w-0 flex-1">
              <span className="flex items-start justify-between gap-2">
                <span className="text-[17px] leading-snug font-bold">{challenge.title}</span>
                {challenge.rating ? <Badge tone={RATING_BADGE[challenge.rating].tone}>{RATING_BADGE[challenge.rating].label}</Badge> : <Badge>New</Badge>}
              </span>
              <span className="mt-1.5 line-clamp-2 block text-[14px] leading-relaxed text-ink-2">{challenge.story}</span>
              <span className="mt-3 inline-flex items-center gap-1 text-[13.5px] font-semibold">
                {challenge.rating ? 'Try again' : 'Decide'} <ArrowRight className="h-4 w-4" aria-hidden />
              </span>
            </span>
          </Reveal>
        ))}
      </div>

      <ChallengeModal challengeId={openId} onClose={() => setOpenId(null)} onOpen={setOpenId} />
    </div>
  );
}

function ChallengeModal({ challengeId, onClose, onOpen }) {
  const { state, act, celebrate } = useApp();
  const [challenge, setChallenge] = useState(null);
  const [result, setResult] = useState(null);
  const [picking, setPicking] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!challengeId) return;
    let cancelled = false;
    setChallenge(null);
    setResult(null);
    setError('');
    api
      .get(`/challenges/${challengeId}`)
      .then((data) => !cancelled && setChallenge(data))
      .catch((err) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [challengeId]);

  const pick = async (choiceId) => {
    setPicking(choiceId);
    try {
      const res = await act('post', `/challenges/${challenge.id}`, { choiceId }, { quiet: true });
      setResult(res.result);
      if (res.result.picked.rating === 'great') celebrate();
    } catch {
      // toast shown by act()
    } finally {
      setPicking(null);
    }
  };

  const info = state.challenges.find((c) => c.id === challengeId); // known instantly, before the full challenge loads
  const nextChallenge = challenge ? state.challenges.find((c) => !c.rating && c.id !== challenge.id) : null;

  return (
    <Modal open={Boolean(challengeId)} onClose={onClose} title={challenge?.title ?? 'Challenge'} size="lg" hideTitle>
      {error ? (
        <p className="py-10 text-center text-coral">{error}</p>
      ) : !info ? null : (
        <div>
          <div className="flex items-center gap-4">
            <motion.span
              layoutId={`challenge-tile-${info.id}`}
              transition={spring}
              className="grid h-16 w-16 shrink-0 place-items-center rounded-3xl bg-paper text-[34px]"
              aria-hidden
            >
              {info.emoji}
            </motion.span>
            <h2 className="text-[28px] leading-tight font-bold">{info.title}</h2>
          </div>
          <p className="mt-5 rounded-3xl bg-paper p-5 text-[16px] leading-relaxed">{info.story}</p>

          {!challenge ? (
            <div className="grid place-items-center py-16 text-ink-3">
              <Loader2 className="h-6 w-6 animate-spin" aria-label="Loading challenge" />
            </div>
          ) : (
          <AnimatePresence mode="wait" initial={false}>
            {!result ? (
              <motion.div key="pick" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={spring}>
                <h3 className="mt-7 font-sans text-[17px] font-bold tracking-normal">{challenge.question}</h3>
                <div className="mt-4 space-y-2.5">
                  {challenge.choices.map((choice, i) => (
                    <button
                      key={choice.id}
                      type="button"
                      disabled={Boolean(picking)}
                      onClick={() => pick(choice.id)}
                      className="press flex w-full items-center gap-4 rounded-2xl bg-card px-4 py-4 text-left text-[15px] font-medium shadow-[inset_0_0_0_1.5px_rgb(var(--ring)/0.1)] transition-[background-color,box-shadow] hover:bg-paper hover:shadow-[inset_0_0_0_1.5px_var(--color-ink)] disabled:opacity-60"
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-paper text-[13px] font-bold text-ink-2">
                        {picking === choice.id ? <Loader2 className="h-4 w-4 animate-spin" /> : String.fromCharCode(65 + i)}
                      </span>
                      {choice.text}
                    </button>
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div key="result" initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={spring}>
                <div className={`mt-7 rounded-3xl p-6 ${RATING_CARD[result.picked.rating]}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[13px] font-semibold text-ink-3">You chose</span>
                    <motion.span initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', duration: 0.5, bounce: 0.4, delay: 0.1 }}>
                      <Badge tone={RATING_BADGE[result.picked.rating].tone} className="px-3 py-1.5 text-[13px]">
                        {RATING_BADGE[result.picked.rating].label} · +{result.picked.points} pts
                      </Badge>
                    </motion.span>
                  </div>
                  <p className="mt-2 text-[18px] leading-snug font-bold">{result.picked.text}</p>
                  <div className="mt-4 space-y-3 text-[15px] leading-relaxed">
                    <p>
                      <span className="font-semibold">What happens: </span>
                      {result.picked.outcome}
                    </p>
                    <p className="text-ink-2">
                      <span className="font-semibold text-ink">Why: </span>
                      {result.picked.why}
                    </p>
                  </div>
                </div>

                <h3 className="mt-7 font-sans text-[15px] font-bold tracking-normal">The other choices</h3>
                <motion.div variants={listParent} initial="hidden" animate="show" className="mt-3 space-y-2.5">
                  {result.others.map((other) => (
                    <motion.div key={other.id} variants={listChild} className="rounded-2xl bg-paper p-4">
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-[14.5px] font-semibold">{other.text}</p>
                        <Badge tone={RATING_BADGE[other.rating].tone}>{RATING_BADGE[other.rating].label}</Badge>
                      </div>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-ink-2">{other.outcome}</p>
                    </motion.div>
                  ))}
                </motion.div>

                <div className="mt-7 flex flex-col gap-2 sm:flex-row">
                  <Button variant="soft" className="flex-1" onClick={() => setResult(null)}>
                    <RotateCcw className="h-4 w-4" aria-hidden /> Try again
                  </Button>
                  {nextChallenge ? (
                    <Button className="flex-1" onClick={() => onOpen(nextChallenge.id)} data-autofocus="">
                      Next: {nextChallenge.title} <ArrowRight className="h-4 w-4" aria-hidden />
                    </Button>
                  ) : (
                    <Button className="flex-1" onClick={onClose} data-autofocus="">
                      Done
                    </Button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          )}
        </div>
      )}
    </Modal>
  );
}
