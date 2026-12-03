// GET /api/state returns everything the app shows on screen, in one go.
// Every action (add money, invest, finish a lesson...) replies with the same fresh state,
// so the screen is always up to date without extra requests.
import { Router } from 'express';
import { getDb, resetDb } from '../db.js';
import { STARTING_CASH } from '../config.js';
import { FUNDS, RISK_LABELS, priceAt } from '../content/funds.js';
import { LESSONS } from '../content/lessons.js';
import { CHALLENGES } from '../content/challenges.js';
import { calculateScore } from './score.js';
import { getPlan } from './plan.js';

const HISTORY_MONTHS = 12;
const round1 = (n) => Math.round(n * 10) / 10;

export function buildState() {
  const db = getDb();
  const { cash, month } = db.prepare('SELECT cash, month FROM account WHERE id = 1').get();

  const goals = db
    .prepare('SELECT id, name, emoji, target, saved, is_emergency FROM goals ORDER BY is_emergency DESC, id')
    .all()
    .map((g) => ({
      id: g.id,
      name: g.name,
      emoji: g.emoji,
      target: g.target,
      saved: g.saved,
      isEmergency: Boolean(g.is_emergency),
      percent: Math.min(100, Math.round((g.saved / g.target) * 100)),
      done: g.saved >= g.target,
    }));

  const owned = new Map(db.prepare('SELECT fund_id, units, put_in FROM holdings').all().map((h) => [h.fund_id, h]));

  const funds = FUNDS.map((fund) => {
    const price = priceAt(fund, month);
    const lastMonth = priceAt(fund, month - 1);
    const holding = owned.get(fund.id);
    const worth = holding ? Math.round(holding.units * price) : 0;

    return {
      id: fund.id,
      name: fund.name,
      short: fund.short,
      color: fund.color,
      risk: fund.risk,
      riskLabel: RISK_LABELS[fund.risk],
      what: fund.what,
      goodFor: fund.goodFor,
      watchOut: fund.watchOut,
      price,
      change: round1(((price - lastMonth) / lastMonth) * 100),
      history: Array.from({ length: HISTORY_MONTHS }, (_, i) => {
        const m = month - (HISTORY_MONTHS - 1) + i;
        return { month: m, price: priceAt(fund, m) };
      }),
      owned: holding
        ? {
            units: holding.units,
            putIn: holding.put_in,
            worth,
            gain: worth - holding.put_in,
            gainPercent: holding.put_in > 0 ? round1(((worth - holding.put_in) / holding.put_in) * 100) : 0,
          }
        : null,
    };
  });

  const lessonResults = db
    .prepare('SELECT lesson_id, best_correct, total FROM lesson_results')
    .all()
    .map((r) => ({ lessonId: r.lesson_id, bestCorrect: r.best_correct, total: r.total }));

  const answers = db.prepare('SELECT challenge_id, choice_id, rating FROM challenge_answers').all();

  const activity = db
    .prepare('SELECT id, kind, title, amount, cash_after, created_at FROM activity ORDER BY id DESC LIMIT 40')
    .all()
    .map((a) => ({ id: a.id, kind: a.kind, title: a.title, amount: a.amount, cashAfter: a.cash_after, createdAt: a.created_at }));

  const saved = goals.reduce((sum, g) => sum + g.saved, 0);
  const ownedFunds = funds.filter((f) => f.owned);
  const invested = ownedFunds.reduce((sum, f) => sum + f.owned.worth, 0);
  const putIn = ownedFunds.reduce((sum, f) => sum + f.owned.putIn, 0);
  const everything = cash + saved + invested;

  const plan = getPlan(db);

  const score = calculateScore({
    goals,
    lessonResults,
    answers: answers.map((a) => ({ rating: a.rating })),
    holdings: ownedFunds.map((f) => ({ risk: f.risk, worth: f.owned.worth })),
  });

  const lessons = LESSONS.map((lesson) => {
    const result = lessonResults.find((r) => r.lessonId === lesson.id);
    return {
      id: lesson.id,
      emoji: lesson.emoji,
      title: lesson.title,
      minutes: lesson.minutes,
      summary: lesson.summary,
      done: Boolean(result),
      bestCorrect: result?.bestCorrect ?? 0,
      total: lesson.quiz.length,
    };
  });

  const challenges = CHALLENGES.map((c) => {
    const answer = answers.find((a) => a.challenge_id === c.id);
    return { id: c.id, emoji: c.emoji, title: c.title, story: c.story, rating: answer?.rating ?? null };
  });

  return {
    month,
    startingCash: STARTING_CASH,
    totals: { cash, saved, invested, putIn, gain: invested - putIn, everything, change: everything - STARTING_CASH },
    goals,
    funds,
    activity,
    lessons,
    challenges,
    score,
    plan,
    nextSteps: pickNextSteps({ cash, goals, ownedFunds, lessons, challenges }),
    badges: pickBadges({ db, month, plan, goals, ownedFunds, lessonResults, answers }),
  };
}

// Badges: small achievements for good money habits. `how` tells you how to earn a locked one.
function pickBadges({ db, month, plan, goals, ownedFunds, lessonResults, answers }) {
  const hasDone = (kind) => Boolean(db.prepare('SELECT 1 FROM activity WHERE kind = ? LIMIT 1').get(kind));
  const emergency = goals.find((g) => g.isEmergency);

  return [
    { id: 'first-save', emoji: '🫙', name: 'First save', how: 'Put money into any savings jar.', earned: hasDone('to_goal') },
    { id: 'safety-net', emoji: '🛟', name: 'Safety net', how: 'Fill your Emergency fund jar.', earned: Boolean(emergency?.done) },
    { id: 'goal-getter', emoji: '🎯', name: 'Goal getter', how: 'Fill a savings jar of your own.', earned: goals.some((g) => !g.isEmergency && g.done) },
    { id: 'pay-yourself', emoji: '🤖', name: 'Pay yourself first', how: 'Turn on auto-save in your monthly plan.', earned: plan.autosave > 0 },
    { id: 'first-invest', emoji: '🌱', name: 'First investment', how: 'Invest any amount in a fund.', earned: hasDone('invest') },
    { id: 'spread-out', emoji: '🧺', name: 'Spread out', how: 'Own 3 or more different funds at once.', earned: ownedFunds.length >= 3 },
    { id: 'patient', emoji: '⏳', name: 'Patient investor', how: 'Stay invested until month 13 (one full year).', earned: month >= 13 && ownedFunds.length > 0 },
    { id: 'first-lesson', emoji: '📘', name: 'First lesson', how: 'Finish any lesson quiz.', earned: lessonResults.length > 0 },
    { id: 'perfect-quiz', emoji: '💯', name: 'Perfect quiz', how: 'Get 3 out of 3 on any quiz.', earned: lessonResults.some((r) => r.bestCorrect === r.total) },
    { id: 'graduate', emoji: '🎓', name: 'Graduate', how: `Finish all ${LESSONS.length} lessons.`, earned: lessonResults.length >= LESSONS.length },
    { id: 'wise-choice', emoji: '🧭', name: 'Wise choice', how: 'Make a "Great choice" in a challenge.', earned: answers.some((a) => a.rating === 'great') },
  ];
}

// Up to three friendly suggestions for what to do next, most important first.
function pickNextSteps({ cash, goals, ownedFunds, lessons, challenges }) {
  const steps = [];
  const emergency = goals.find((g) => g.isEmergency);
  const nextLesson = lessons.find((l) => !l.done);
  const nextChallenge = challenges.find((c) => !c.rating);

  if (emergency && !emergency.done && cash > 0) {
    steps.push({
      id: 'emergency',
      icon: 'shield',
      title: emergency.saved === 0 ? 'Start your Emergency fund' : 'Keep filling your Emergency fund',
      why: 'A safety net for surprises comes before investing.',
      page: 'money',
      cta: 'Add money',
    });
  }
  if (lessons.every((l) => !l.done)) {
    steps.push({ id: 'first-lesson', icon: 'book', title: 'Take your first lesson', why: 'It takes 3 minutes and earns up to 4 points.', page: 'learn', cta: 'Start learning' });
  }
  if (ownedFunds.length === 0) {
    steps.push({ id: 'first-invest', icon: 'sprout', title: 'Try investing a small amount', why: 'Practice with pretend money. Mistakes cost nothing here.', page: 'invest', cta: 'See funds' });
  }
  if (nextChallenge) {
    steps.push({ id: 'challenge', icon: 'compass', title: `What would you do? "${nextChallenge.title}"`, why: 'A real-life money moment. Pick a choice and see what happens.', page: 'choices', cta: 'Try it' });
  }
  if (nextLesson && lessons.some((l) => l.done)) {
    steps.push({ id: 'next-lesson', icon: 'book', title: `Next lesson: ${nextLesson.title}`, why: nextLesson.summary, page: 'learn', cta: 'Continue' });
  }
  if (ownedFunds.length > 0 && ownedFunds.length < 3) {
    steps.push({ id: 'spread', icon: 'pie', title: 'Spread your investments', why: 'Owning 3 or more funds means one bad fund cannot sink you.', page: 'invest', cta: 'See funds' });
  }
  if (!goals.some((g) => !g.isEmergency)) {
    steps.push({ id: 'own-goal', icon: 'target', title: 'Make a savings jar for something you want', why: 'A trip, a course, a bike… saving is easier with a goal.', page: 'money', cta: 'New jar' });
  }
  steps.push({ id: 'ask', icon: 'chat', title: 'Ask the coach anything', why: 'Confused by a money word? Just ask.', page: 'ask', cta: 'Ask' });

  return steps.slice(0, 3);
}

// Send back a success message plus the fresh state (and any extra fields).
export function reply(res, message, extra = {}) {
  res.json({ message, ...extra, state: buildState() });
}

export const router = Router();

router.get('/state', (req, res) => {
  res.json(buildState());
});

router.post('/reset', (req, res) => {
  resetDb();
  reply(res, 'Fresh start! You have ₹1,00,000 of pretend money again.');
});
