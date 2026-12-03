// The money coach: answers beginner money questions in plain words, using your own numbers.
// All answers are built in (no AI model or outside service is needed). To teach it something new,
// add a topic to TOPICS below: the words that trigger it, and the answer.
import { Router } from 'express';
import { UserError, readText, rupees } from '../helpers.js';
import { buildState } from './state.js';

export const SUGGESTED_QUESTIONS = [
  'How am I doing?',
  'What should I do next?',
  'What is an emergency fund?',
  'How do I start investing?',
  'What is compound growth?',
  'Why did my investment go down?',
];

const TOPICS = [
  {
    words: ['how am i', 'my money', 'doing', 'summary', 'overview'],
    related: ["What should I do next?", "What is an emergency fund?", "How do I start investing?"],
    answer: (s) => {
      const emergency = s.goals.find((g) => g.isEmergency);
      return [
        `Here's your money right now (all pretend):`,
        `• Spending money: ${rupees(s.totals.cash)}`,
        `• In savings jars: ${rupees(s.totals.saved)}`,
        `• Invested: ${rupees(s.totals.invested)}${s.totals.putIn ? ` (you put in ${rupees(s.totals.putIn)})` : ''}`,
        `• Everything together: ${rupees(s.totals.everything)}`,
        `• Each month: salary ${rupees(s.plan.salary)}, bills ${rupees(s.plan.bills)}, auto-save ${rupees(s.plan.autosave)}, left for wants ${rupees(s.plan.leftover)}`,
        '',
        emergency && !emergency.done
          ? `Your Emergency fund is ${emergency.percent}% full. Filling it is the best next step for your safety.`
          : `Your Emergency fund is full. Nice work, that's a strong foundation.`,
        `Your Money Skills score is ${s.score.total}/100 (${s.score.level}).`,
      ].join('\n');
    },
  },
  {
    words: ['next', 'should i do', 'what now', 'improve', 'score', 'points'],
    related: ["How am I doing?", "How do I make a budget?", "What is compound growth?"],
    answer: (s) => {
      const weakest = [...s.score.parts].sort((a, b) => a.points / a.max - b.points / b.max)[0];
      return [
        `Your score is ${s.score.total}/100. Your biggest chance for points is ${weakest.name} (${weakest.points}/${weakest.max}).`,
        weakest.tip,
        '',
        'Suggested next steps:',
        ...s.nextSteps.map((step) => `• ${step.title}`),
      ].join('\n');
    },
  },
  {
    words: ['emergency', 'safety net', 'rainy day'],
    related: ["How do I make a budget?", "How should I handle debt?", "How do I start investing?"],
    answer: (s) => {
      const e = s.goals.find((g) => g.isEmergency);
      return [
        'An emergency fund is money you keep aside only for surprises: a job loss, a hospital bill, an urgent repair.',
        'Aim for 3 to 6 months of your basic living costs, and keep it somewhere safe and easy to reach.',
        e ? `Yours has ${rupees(e.saved)} of ${rupees(e.target)} (${e.percent}%).` : '',
      ].join('\n');
    },
  },
  {
    words: ['budget', '50/30/20', '50 30 20', 'plan my money'],
    related: ["What is an emergency fund?", "What is inflation?", "How do I start investing?"],
    answer: () =>
      'A simple budget is the 50/30/20 rule:\n• 50% for needs (rent, food, bills)\n• 30% for wants (outings, shopping)\n• 20% for saving and investing\nTip: move the 20% to savings the day you get paid, before you spend anything.',
  },
  {
    words: ['start investing', 'how do i invest', 'begin', 'beginner', 'first investment'],
    related: ["What is risk?", "What is an index fund?", "Why spread out my investments?"],
    answer: (s) =>
      [
        'A simple way to start:',
        '1. Build your emergency fund first.',
        '2. Start small, with an amount you would be okay seeing go down for a while.',
        '3. Spread it out: for example a low-risk fund plus an index fund like "Top 50 Companies".',
        '4. Keep investing a little every month, and think in years, not days.',
        s.totals.putIn === 0 ? '\nYou haven\'t invested yet. Open the Invest tab and try ₹1,000. It\'s pretend money!' : '',
      ].join('\n'),
  },
  {
    words: ['compound', 'interest on interest', 'snowball', 'rule of 72'],
    related: ["What is inflation?", "How do I start investing?", "What is an index fund?"],
    answer: () =>
      'Compound growth means your money earns money, and then that money earns money too, like a snowball rolling downhill.\nExample: ₹10,000 growing 10% a year becomes ₹11,000, then ₹12,100, then ₹13,310… After 20 years it is about ₹67,000.\nQuick trick (rule of 72): 72 ÷ growth rate = years to double. At 8% that is about 9 years.',
  },
  {
    words: ['inflation', 'prices go up', 'prices rise'],
    related: ["What is compound growth?", "What is a fixed deposit?", "How do I start investing?"],
    answer: () =>
      'Inflation means prices slowly go up over time, so the same ₹100 buys a little less each year.\nIf prices rise 6% a year and your money grows 3%, you are actually losing buying power. That is why long-term money should be invested, not just kept as cash.',
  },
  {
    words: ['down', 'loss', 'lost', 'fell', 'drop', 'falling', 'negative'],
    related: ["What is risk?", "Why spread out my investments?", "How am I doing?"],
    answer: (s) => {
      const losers = s.funds.filter((f) => f.owned && f.owned.gain < 0);
      return [
        'Investments go up and down. That is completely normal, especially for medium and high-risk funds.',
        losers.length
          ? `Right now these are below what you put in: ${losers.map((f) => `${f.name} (${rupees(f.owned.gain)})`).join(', ')}.`
          : '',
        'A loss is only "real" if you sell. If you don\'t need the money for years, staying calm usually works out best. Try skipping a few months to see!',
      ].join('\n');
    },
  },
  {
    words: ['diversif', 'spread', 'eggs', 'basket', 'allocation', 'mix'],
    related: ["What is risk?", "Why is gold useful?", "What is an index fund?"],
    answer: (s) => {
      const owned = s.funds.filter((f) => f.owned);
      return [
        'Diversifying means not putting all your eggs in one basket. Spreading money across different types of investments means one bad one can\'t sink you.',
        owned.length
          ? `You own ${owned.length} fund${owned.length > 1 ? 's' : ''}: ${owned.map((f) => f.name).join(', ')}.${owned.length < 3 ? ' Owning 3 or more earns you points.' : ''}`
          : 'You don\'t own any funds yet.',
      ].join('\n');
    },
  },
  {
    words: ['risk', 'safe', 'risky'],
    related: ["Why spread out my investments?", "What is a fixed deposit?", "Why did my investment go down?"],
    answer: () =>
      'Risk is how much something\'s value can jump up and down.\n• Low risk (FD, government bonds): slow and steady.\n• Medium risk (index funds, gold): more growth, some bumpy months.\n• High risk (small companies): big ups and big downs.\nRule of thumb: money you need soon should be low risk. Money for 5+ years from now can take more risk.',
  },
  {
    words: ['index', 'top 50', 'nifty', 'mutual fund'],
    related: ["What is risk?", "What is compound growth?", "Why spread out my investments?"],
    answer: () =>
      'An index fund buys a small piece of many companies at once, like the top 50 biggest. You don\'t have to pick winners, the costs are low, and it\'s a popular choice for beginners investing for the long term.',
  },
  {
    words: ['fd', 'fixed deposit', 'bond'],
    related: ["What is inflation?", "What is an index fund?", "What is an emergency fund?"],
    answer: () =>
      'A fixed deposit (FD) means you lend money to a bank for a fixed time and get a fixed extra amount back.\nA bond means you lend money to the government or a company and they pay you interest.\nBoth are low risk with slow, steady growth, which makes them good for safety money.',
  },
  {
    words: ['gold'],
    related: ["Why spread out my investments?", "What is risk?", "What is inflation?"],
    answer: () =>
      'Gold often holds its value when shares fall, so it balances your other investments. It doesn\'t pay interest, so most people keep it as a small slice (maybe 5 to 10%), not the main thing.',
  },
  {
    words: ['credit card', 'loan', 'debt', 'emi', 'borrow'],
    related: ["What is an emergency fund?", "How do I make a budget?", "How can I spot a scam?"],
    answer: () =>
      'Debt is money you borrow and must pay back with interest. Credit card interest is very high (around 40% a year), so always try to pay the full bill.\nA simple order: pay off expensive debt → build an emergency fund → then invest.',
  },
  {
    words: ['scam', 'double', 'guaranteed', 'too good'],
    related: ["What is risk?", "How should I handle debt?", "How do I start investing?"],
    answer: () =>
      'Red flags of a money scam:\n• "Guaranteed" high returns\n• Pressure to act fast\n• Paying you to bring in friends\nReal investments always carry some risk. In India, only use platforms registered with SEBI or RBI.',
  },
];

// Returns { answer, related }: the answer text plus 2-3 follow-up questions the app shows as buttons.
function builtInAnswer(question, state) {
  const q = question.toLowerCase();
  const topic = TOPICS.find((t) => t.words.some((word) => q.includes(word)));
  if (topic) return { answer: topic.answer(state).replace(/\n{3,}/g, '\n\n').trim(), related: topic.related };
  return {
    answer: "I'm not sure about that one yet. I can explain saving, budgeting, investing, risk and staying safe from scams, and I can tell you how you're doing. Try one of these:",
    related: ['How am I doing?', 'What is an emergency fund?', 'How do I start investing?', 'How can I spot a scam?'],
  };
}

// ---------- Route ----------

export const TOPICS_FOR_TESTS = TOPICS;

export const router = Router();

router.get('/coach', (req, res) => {
  res.json({ suggestions: SUGGESTED_QUESTIONS });
});

router.post('/coach', (req, res) => {
  const question = readText(req.body.question, { max: 500 });
  if (!question) throw new UserError('Type a question first.');
  res.json(builtInAnswer(question, buildState()));
});
