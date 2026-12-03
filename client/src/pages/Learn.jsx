// Learn: short lessons, each ending in a 3-question quiz with instant feedback.
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, CircleCheck, Clock, Loader2, RotateCcw, X } from 'lucide-react';
import { useApp } from '../lib/store';
import { api } from '../lib/api';
import { fadeUp, spring, springHappy } from '../lib/motion';
import { Reveal } from '../components/ui/MotionKit';
import { ProgressBar } from '../components/ui/Progress';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { Badge, PageHeader } from '../components/ui/Bits';

export default function Learn() {
  const { state } = useApp();
  const [openId, setOpenId] = useState(null);
  const lessons = state.lessons;
  const doneCount = lessons.filter((l) => l.done).length;
  const nextId = lessons.find((l) => !l.done)?.id;
  const learning = state.score.parts.find((p) => p.id === 'learning');

  return (
    <div>
      <PageHeader title="Learn" subtitle="Short lessons in plain words, about 3 to 4 minutes each. Each one ends with a quick 3-question quiz." />

      <motion.section {...fadeUp} className="card mb-8 flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:p-7">
        <div className="flex-1">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[17px] font-bold">
              {doneCount} of {lessons.length} lessons done
            </h2>
            <span className="text-[13px] text-ink-3 tabular-nums">
              {learning.points} / {learning.max} points
            </span>
          </div>
          <div className="mt-3">
            <ProgressBar value={doneCount} max={lessons.length} color="linear-gradient(90deg, #3d8bfd, #7c6cf2)" height={10} label="Lessons done" />
          </div>
        </div>
        {nextId ? (
          <Button onClick={() => setOpenId(nextId)}>
            {doneCount ? 'Continue' : 'Start lesson 1'} <ArrowRight className="h-4 w-4" aria-hidden />
          </Button>
        ) : (
          <Badge tone="great" className="self-start px-4 py-2 text-[14px]">
            🎓 All lessons done!
          </Badge>
        )}
      </motion.section>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {lessons.map((lesson, i) => {
          const isNext = lesson.id === nextId;
          return (
            <Reveal
              as="button"
              key={lesson.id}
              index={i}
              lift
              type="button"
              onClick={() => setOpenId(lesson.id)}
              className={`card card-hover flex flex-col p-5 text-left ${isNext ? 'shadow-[inset_0_0_0_2px_var(--color-ink)]' : ''}`}
            >
              <div className="flex items-start justify-between">
                {/* The icon flies into the lesson when you open it (shared layout animation). */}
                {openId === lesson.id ? (
                  <span className="h-12 w-12" />
                ) : (
                  <motion.span layoutId={`lesson-tile-${lesson.id}`} transition={spring} className="grid h-12 w-12 place-items-center rounded-2xl bg-paper text-[24px]" aria-hidden>
                    {lesson.emoji}
                  </motion.span>
                )}
                {lesson.done ? (
                  <Badge tone="great">
                    <CircleCheck className="h-3.5 w-3.5" aria-hidden /> {lesson.bestCorrect}/{lesson.total}
                  </Badge>
                ) : isNext ? (
                  <Badge tone="dark">Up next</Badge>
                ) : null}
              </div>
              <span className="mt-4 text-[12px] font-semibold text-ink-3">Lesson {i + 1}</span>
              <span className="mt-0.5 text-[17px] leading-snug font-bold">{lesson.title}</span>
              <span className="mt-1.5 flex-1 text-[13.5px] leading-relaxed text-ink-2">{lesson.summary}</span>
              <span className="mt-4 flex items-center gap-1.5 text-[12.5px] text-ink-3">
                <Clock className="h-3.5 w-3.5" aria-hidden /> {lesson.minutes} min · 3 questions
              </span>
            </Reveal>
          );
        })}
      </div>

      <LessonModal lessonId={openId} onClose={() => setOpenId(null)} onOpen={setOpenId} />
    </div>
  );
}

// ---------- Lesson + quiz ----------

function LessonModal({ lessonId, onClose, onOpen }) {
  const { state, act, celebrate } = useApp();
  const [lesson, setLesson] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [step, setStep] = useState('read'); // read | quiz | done
  const [question, setQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [feedback, setFeedback] = useState(null); // { choice, correct, answer, why }
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!lessonId) return;
    let cancelled = false;
    setLesson(null);
    setLoadError('');
    setStep('read');
    setQuestion(0);
    setAnswers([]);
    setFeedback(null);
    setResult(null);
    api
      .get(`/lessons/${lessonId}`)
      .then((data) => !cancelled && setLesson(data))
      .catch((err) => !cancelled && setLoadError(err.message));
    return () => {
      cancelled = true;
    };
  }, [lessonId]);

  const pick = async (choice) => {
    if (feedback || checking) return;
    setChecking(true);
    try {
      const res = await api.post(`/lessons/${lesson.id}/check`, { question, choice });
      setFeedback({ choice, ...res });
      setAnswers((a) => [...a, choice]);
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setChecking(false);
    }
  };

  const next = async () => {
    if (question < lesson.quiz.length - 1) {
      setQuestion((q) => q + 1);
      setFeedback(null);
      return;
    }
    try {
      const res = await act('post', `/lessons/${lesson.id}/finish`, { answers }, { quiet: true });
      setResult(res.result);
      setStep('done');
      if (res.result.correct === res.result.total) celebrate();
    } catch {
      // toast shown by act()
    }
  };

  const retake = () => {
    setStep('quiz');
    setQuestion(0);
    setAnswers([]);
    setFeedback(null);
    setResult(null);
  };

  const info = state.lessons.find((l) => l.id === lessonId); // known instantly, before the full lesson loads
  const nextLesson = lesson ? state.lessons.find((l) => l.id > lesson.id && !l.done) || state.lessons.find((l) => !l.done && l.id !== lesson.id) : null;

  return (
    <Modal open={Boolean(lessonId)} onClose={onClose} title={lesson?.title ?? 'Lesson'} size="lg" hideTitle progress={step === 'read'}>
      {loadError ? (
        <p className="py-10 text-center text-coral">{loadError}</p>
      ) : !info ? null : (
        <AnimatePresence mode="wait" initial={false}>
          {step === 'read' ? (
            <Step key="read">
              <motion.span
                layoutId={`lesson-tile-${info.id}`}
                transition={spring}
                className="grid h-[72px] w-[72px] place-items-center rounded-3xl bg-paper text-[36px]"
                aria-hidden
              >
                {info.emoji}
              </motion.span>
              <h2 className="mt-4 text-[30px] leading-tight font-bold">{info.title}</h2>
              <p className="mt-2 text-[16px] leading-relaxed text-ink-2">{info.summary}</p>

              {!lesson ? (
                <div className="grid place-items-center py-16 text-ink-3">
                  <Loader2 className="h-6 w-6 animate-spin" aria-label="Loading lesson" />
                </div>
              ) : (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={spring}>

              <div className="mt-7 space-y-6">
                {lesson.sections.map((section) => (
                  <div key={section.heading}>
                    <h3 className="font-sans text-[16px] font-bold tracking-normal">{section.heading}</h3>
                    <p className="mt-1.5 text-[15.5px] leading-[1.7] text-ink-2">{section.text}</p>
                  </div>
                ))}
              </div>

              <div className="mt-7 rounded-3xl bg-sun-soft p-5">
                <div className="text-[12px] font-semibold tracking-wide text-sun uppercase">Real-life example</div>
                <div className="mt-1 text-[16px] font-bold">{lesson.example.title}</div>
                <p className="mt-1.5 text-[15px] leading-relaxed text-ink-2">{lesson.example.text}</p>
              </div>

              <div className="mt-6 rounded-3xl bg-brand-soft p-5">
                <div className="text-[12px] font-semibold tracking-wide text-brand uppercase">Remember</div>
                <ul className="mt-2 space-y-2.5">
                  {lesson.keyPoints.map((point) => (
                    <li key={point} className="flex gap-3 text-[15px] leading-relaxed">
                      <Check className="mt-1 h-4 w-4 shrink-0 text-brand" aria-hidden />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>

              <Button size="lg" className="mt-7 w-full" onClick={() => setStep('quiz')}>
                Take the quiz <ArrowRight className="h-4 w-4" aria-hidden />
              </Button>
              </motion.div>
              )}
            </Step>
          ) : step === 'quiz' ? (
            <Step key={`q${question}`}>
              <div className="flex items-center gap-2" aria-label={`Question ${question + 1} of ${lesson.quiz.length}`}>
                {lesson.quiz.map((_, i) => (
                  <span
                    key={i}
                    className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${i < question || (i === question && feedback) ? 'bg-ink' : i === question ? 'bg-ink/30' : 'bg-ink/10'}`}
                  />
                ))}
              </div>
              <p className="mt-6 text-[13px] font-semibold text-ink-3">
                Question {question + 1} of {lesson.quiz.length}
              </p>
              <h2 className="mt-1 text-[24px] leading-snug font-bold">{lesson.quiz[question].question}</h2>

              <div className="mt-6 space-y-2.5">
                {lesson.quiz[question].options.map((option, i) => (
                  <QuizOption key={option} index={i} text={option} feedback={feedback} disabled={Boolean(feedback) || checking} onPick={() => pick(i)} />
                ))}
              </div>

              <AnimatePresence>
                {feedback ? (
                  <motion.div initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={spring}>
                    <div className={`mt-5 rounded-3xl p-5 ${feedback.correct ? 'bg-brand-soft' : 'bg-sun-soft'}`}>
                      <div className={`font-bold ${feedback.correct ? 'text-brand' : 'text-sun'}`}>{feedback.correct ? 'That’s right!' : 'Not quite'}</div>
                      <p className="mt-1 text-[15px] leading-relaxed text-ink-2">{feedback.why}</p>
                    </div>
                    <Button size="lg" className="mt-5 w-full" onClick={next} data-autofocus="">
                      {question < lesson.quiz.length - 1 ? 'Next question' : 'See my result'} <ArrowRight className="h-4 w-4" aria-hidden />
                    </Button>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </Step>
          ) : (
            <Step key="done">
              <div className="py-4 text-center">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={springHappy}
                  className="mx-auto grid h-28 w-28 place-items-center rounded-full bg-lime text-[48px]"
                  aria-hidden
                >
                  {result.correct === result.total ? '🏆' : result.correct >= 2 ? '🎉' : '💪'}
                </motion.div>
                <h2 className="mt-6 text-[30px] font-bold">
                  {result.correct} out of {result.total}
                </h2>
                <p className="mx-auto mt-2 max-w-sm text-[15.5px] text-ink-2">
                  {result.correct === result.total
                    ? 'Perfect score! You really get this.'
                    : result.correct >= 2
                      ? 'Nice work! Retake the quiz any time to get full points.'
                      : 'Good start. Read the lesson again and give it another go. Your best score is kept.'}
                </p>
                <p className="mt-4 text-[14px] font-semibold text-brand">
                  {Math.round((result.best / result.total) * 4 * 10) / 10} of 4 learning points earned (your best try counts)
                </p>
                <div className="mt-8 flex flex-col gap-2 sm:flex-row">
                  <Button variant="soft" className="flex-1" onClick={retake}>
                    <RotateCcw className="h-4 w-4" aria-hidden /> Retake quiz
                  </Button>
                  {nextLesson ? (
                    <Button className="flex-1" onClick={() => onOpen(nextLesson.id)} data-autofocus="">
                      Next: {nextLesson.title} <ArrowRight className="h-4 w-4" aria-hidden />
                    </Button>
                  ) : (
                    <Button className="flex-1" onClick={onClose} data-autofocus="">
                      Done
                    </Button>
                  )}
                </div>
              </div>
            </Step>
          )}
        </AnimatePresence>
      )}
    </Modal>
  );
}

function Step({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 24, filter: 'blur(4px)' }}
      animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, x: -12, transition: { duration: 0.14 } }}
      transition={spring}
    >
      {children}
    </motion.div>
  );
}

function QuizOption({ index, text, feedback, disabled, onPick }) {
  const isChosen = feedback?.choice === index;
  const isAnswer = feedback?.answer === index;
  const state = !feedback ? 'idle' : isAnswer ? 'right' : isChosen ? 'wrong' : 'faded';

  const styles = {
    idle: 'bg-paper hover:bg-ink/[0.06]',
    right: 'bg-brand-soft shadow-[inset_0_0_0_2px_var(--color-brand)]',
    wrong: 'bg-coral-soft shadow-[inset_0_0_0_2px_var(--color-coral)]',
    faded: 'bg-paper opacity-50',
  };

  return (
    <motion.button
      type="button"
      onClick={onPick}
      disabled={disabled}
      // A happy pop for the right answer, a small shake for a wrong pick
      animate={state === 'wrong' ? { x: [0, -6, 6, -4, 4, 0] } : state === 'right' && isChosen ? { scale: [1, 1.02, 1] } : { x: 0, scale: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className={`press flex w-full items-center gap-4 rounded-2xl px-4 py-4 text-left text-[15px] font-medium transition-[background-color,box-shadow,opacity] duration-200 disabled:cursor-default ${styles[state]}`}
    >
      <span
        className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl text-[13px] font-bold ${
          state === 'right' ? 'bg-brand text-paper' : state === 'wrong' ? 'bg-coral text-paper' : 'bg-card text-ink-2'
        }`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={state}
            initial={{ opacity: 0, scale: 0.6, filter: 'blur(3px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ duration: 0.18 }}
          >
            {state === 'right' ? <Check className="h-4 w-4" /> : state === 'wrong' ? <X className="h-4 w-4" /> : String.fromCharCode(65 + index)}
          </motion.span>
        </AnimatePresence>
      </span>
      <span className="flex-1">{text}</span>
    </motion.button>
  );
}
