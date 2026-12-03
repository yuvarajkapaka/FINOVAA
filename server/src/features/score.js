// The Money Skills score (0-100).
// Points come from good habits, not from having more money, so anyone can reach 100.
//
//   Saving     24 pts  Fill your Emergency fund jar (16), save toward your own goals (8)
//   Learning   36 pts  4 pts per lesson, based on your best quiz result
//   Choices    25 pts  5 per challenge: great choice 5, okay 3, risky 1
//   Investing  15 pts  First investment (5), own 3+ funds (5), keep high risk under half (5)
import { LESSONS } from '../content/lessons.js';
import { CHALLENGES, RATINGS } from '../content/challenges.js';

const round1 = (n) => Math.round(n * 10) / 10;

const LEVELS = [
  { min: 75, name: 'Money Pro', emoji: '🏆' },
  { min: 50, name: 'Smart Saver', emoji: '💪' },
  { min: 25, name: 'Learner', emoji: '📘' },
  { min: 0, name: 'Beginner', emoji: '🌱' },
];

export function calculateScore({ goals, lessonResults, answers, holdings }) {
  // --- Saving ---
  const emergency = goals.find((g) => g.isEmergency);
  const ownGoals = goals.filter((g) => !g.isEmergency);
  const emergencyPoints = emergency ? 16 * Math.min(1, emergency.saved / emergency.target) : 0;
  const ownGoalAverage = ownGoals.length
    ? ownGoals.reduce((sum, g) => sum + Math.min(1, g.saved / g.target), 0) / ownGoals.length
    : 0;
  const ownGoalPoints = 8 * ownGoalAverage;

  // --- Learning ---
  const lessonPoints = LESSONS.map((lesson) => {
    const result = lessonResults.find((r) => r.lessonId === lesson.id);
    return result ? 4 * (result.bestCorrect / result.total) : 0;
  });
  const lessonsDone = lessonResults.length;

  // --- Choices ---
  const choicePoints = answers.reduce((sum, a) => sum + (RATINGS[a.rating]?.points ?? 0), 0);

  // --- Investing ---
  const totalInvested = holdings.reduce((sum, h) => sum + h.worth, 0);
  const highRiskWorth = holdings.filter((h) => h.risk === 3).reduce((sum, h) => sum + h.worth, 0);
  const hasInvested = holdings.length > 0;
  const isSpread = holdings.length >= 3;
  const isBalanced = hasInvested && highRiskWorth <= totalInvested / 2;

  const parts = [
    {
      id: 'saving',
      name: 'Saving',
      max: 24,
      tip: 'Put money in your Emergency fund jar, then save toward a goal of your own.',
      items: [
        { text: 'Fill your Emergency fund jar', points: round1(emergencyPoints), max: 16 },
        { text: 'Save toward a goal of your own', points: round1(ownGoalPoints), max: 8 },
      ],
    },
    {
      id: 'learning',
      name: 'Learning',
      max: 36,
      tip: 'Finish lessons and answer the quiz questions correctly. You can retake quizzes.',
      items: [
        {
          text: `Finish lessons (${lessonsDone} of ${LESSONS.length} done)`,
          points: round1(lessonPoints.reduce((a, b) => a + b, 0)),
          max: 36,
        },
      ],
    },
    {
      id: 'choices',
      name: 'Choices',
      max: 25,
      tip: 'Try the "What would you do?" challenges. Great choices earn the most points.',
      items: [
        {
          text: `Answer challenges (${answers.length} of ${CHALLENGES.length} done)`,
          points: choicePoints,
          max: 25,
        },
      ],
    },
    {
      id: 'investing',
      name: 'Investing',
      max: 15,
      tip: 'Invest a small amount, spread it across 3 or more funds, and keep high-risk funds under half.',
      items: [
        { text: 'Make your first investment', points: hasInvested ? 5 : 0, max: 5 },
        { text: 'Own 3 or more different funds', points: isSpread ? 5 : 0, max: 5 },
        { text: 'Keep high-risk funds under half of your investments', points: isBalanced ? 5 : 0, max: 5 },
      ],
    },
  ].map((part) => ({ ...part, points: round1(part.items.reduce((sum, item) => sum + item.points, 0)) }));

  const total = Math.round(parts.reduce((sum, part) => sum + part.points, 0));
  const level = LEVELS.find((l) => total >= l.min);
  const nextLevel = [...LEVELS].reverse().find((l) => l.min > total) || null;

  return {
    total,
    level: level.name,
    levelEmoji: level.emoji,
    nextLevel: nextLevel ? { name: nextLevel.name, at: nextLevel.min } : null,
    parts,
  };
}
