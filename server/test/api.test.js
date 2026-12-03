// End-to-end API tests. Each test starts from a fresh game (POST /api/reset) on an in-memory database.
import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

process.env.DB_PATH = ':memory:';

const { app } = await import('../src/app.js');
const { calculateScore } = await import('../src/features/score.js');
const { FUNDS, priceAt } = await import('../src/content/funds.js');

let server;
let base;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}/api`;
});
after(() => server.close());
beforeEach(() => call('POST', '/reset'));

async function call(method, path, body) {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, body: await res.json() };
}

const emergencyJar = (state) => state.goals.find((g) => g.isEmergency);
const total = (s) => s.totals.cash + s.totals.saved + s.totals.invested;

// ---------- Starting state ----------

test('a new game starts with ₹1,00,000 and an empty Emergency fund jar', async () => {
  const { body: s } = await call('GET', '/state');
  assert.equal(s.totals.cash, 100000);
  assert.equal(s.totals.everything, 100000);
  assert.equal(s.month, 1);
  assert.equal(emergencyJar(s).saved, 0);
  assert.equal(s.score.total, 0);
  assert.equal(s.nextSteps.length, 3);
});

// ---------- Spending money ----------

test('income and spending change spending money and are listed in activity', async () => {
  await call('POST', '/money/income', { amount: 5000, note: 'Salary' });
  const { body } = await call('POST', '/money/spend', { amount: 2000, note: 'Groceries' });
  assert.equal(body.state.totals.cash, 103000);
  assert.equal(body.state.activity[0].title, 'Groceries');
  assert.equal(body.state.activity[0].amount, -2000);
});

test('you cannot spend more than you have', async () => {
  const { status, body } = await call('POST', '/money/spend', { amount: 200000 });
  assert.equal(status, 400);
  assert.match(body.error, /Not enough spending money/);
});

test('bad amounts get a friendly error', async () => {
  for (const amount of [0, -5, 'abc', null]) {
    const { status, body } = await call('POST', '/money/income', { amount });
    assert.equal(status, 400);
    assert.match(body.error, /above ₹0/);
  }
});

// ---------- Savings jars ----------

test('moving money into and out of a jar keeps the total the same', async () => {
  const jar = emergencyJar((await call('GET', '/state')).body);
  let { body } = await call('POST', `/goals/${jar.id}/add`, { amount: 10000 });
  assert.equal(body.state.totals.cash, 90000);
  assert.equal(body.state.totals.saved, 10000);
  assert.equal(total(body.state), 100000);

  ({ body } = await call('POST', `/goals/${jar.id}/take`, { amount: 4000 }));
  assert.equal(body.state.totals.saved, 6000);
  assert.equal(total(body.state), 100000);
});

test('filling a jar is celebrated', async () => {
  const jar = emergencyJar((await call('GET', '/state')).body);
  const { body } = await call('POST', `/goals/${jar.id}/add`, { amount: 30000 });
  assert.equal(body.celebrate, true);
  assert.equal(emergencyJar(body.state).done, true);
});

test('you cannot take more out of a jar than is in it', async () => {
  const jar = emergencyJar((await call('GET', '/state')).body);
  const { status } = await call('POST', `/goals/${jar.id}/take`, { amount: 1 });
  assert.equal(status, 400);
});

test('deleting a jar returns its money; the Emergency jar cannot be deleted', async () => {
  let { body } = await call('POST', '/goals', { name: 'Goa trip', target: 20000, emoji: '🏖️' });
  const trip = body.state.goals.find((g) => g.name === 'Goa trip');
  await call('POST', `/goals/${trip.id}/add`, { amount: 5000 });

  ({ body } = await call('DELETE', `/goals/${trip.id}`));
  assert.equal(body.state.totals.cash, 100000);
  assert.equal(body.state.goals.length, 1);

  const { status } = await call('DELETE', `/goals/${emergencyJar(body.state).id}`);
  assert.equal(status, 400);
});

test('a jar needs a name', async () => {
  const { status, body } = await call('POST', '/goals', { name: '  ', target: 1000 });
  assert.equal(status, 400);
  assert.match(body.error, /name/);
});

// ---------- Investing ----------

test('investing moves money from spending money into a fund', async () => {
  const { body } = await call('POST', '/invest/top-50/buy', { amount: 10000 });
  const fund = body.state.funds.find((f) => f.id === 'top-50');
  assert.equal(body.state.totals.cash, 90000);
  assert.equal(fund.owned.putIn, 10000);
  assert.equal(fund.owned.worth, 10000);
  assert.equal(fund.owned.gain, 0);
});

test('skipping a month changes prices and the value of what you own', async () => {
  await call('POST', '/invest/small-companies/buy', { amount: 10000 });
  const { body } = await call('POST', '/invest/next-month');
  const fund = body.state.funds.find((f) => f.id === 'small-companies');
  assert.equal(body.state.month, 2);
  assert.notEqual(fund.owned.worth, 10000);
  assert.equal(fund.owned.gain, fund.owned.worth - 10000);
});

test('you can skip a whole year at once, but not more', async () => {
  const { body } = await call('POST', '/invest/next-month', { months: 12 });
  assert.equal(body.state.month, 13);
  assert.match(body.message, /whole year/);
  for (const months of [0, 13, 1.5, 'abc']) {
    assert.equal((await call('POST', '/invest/next-month', { months })).status, 400);
  }
});

test('badges unlock as you build good habits', async () => {
  const earned = (s) => s.badges.filter((b) => b.earned).map((b) => b.id);
  let s = (await call('GET', '/state')).body;
  assert.equal(s.badges.length, 11);
  assert.deepEqual(earned(s), []);

  const jar = emergencyJar(s);
  await call('POST', `/goals/${jar.id}/add`, { amount: 30000 });
  await call('POST', '/invest/top-50/buy', { amount: 1000 });
  await call('POST', '/lessons/1/finish', { answers: [1, 1, 1] });
  s = (await call('POST', '/invest/next-month', { months: 12 })).body.state;
  assert.deepEqual(earned(s).sort(), ['first-invest', 'first-lesson', 'first-save', 'patient', 'perfect-quiz', 'safety-net']);
});

test('taking part of an investment out keeps the right share of what you put in', async () => {
  await call('POST', '/invest/fixed-deposit/buy', { amount: 10000 });
  const { body } = await call('POST', '/invest/fixed-deposit/sell', { amount: 4000 });
  const fund = body.state.funds.find((f) => f.id === 'fixed-deposit');
  assert.equal(body.state.totals.cash, 94000);
  assert.equal(fund.owned.putIn, 6000);
});

test('taking everything out removes the fund and returns its full value', async () => {
  await call('POST', '/invest/gold/buy', { amount: 10000 });
  await call('POST', '/invest/next-month');
  const before = (await call('GET', '/state')).body;
  const worth = before.funds.find((f) => f.id === 'gold').owned.worth;

  const { body } = await call('POST', '/invest/gold/sell', { all: true });
  assert.equal(body.state.funds.find((f) => f.id === 'gold').owned, null);
  assert.equal(body.state.totals.cash, before.totals.cash + worth);
});

test('you cannot take out more than an investment is worth, or invest more than you have', async () => {
  await call('POST', '/invest/gold/buy', { amount: 1000 });
  assert.equal((await call('POST', '/invest/gold/sell', { amount: 5000 })).status, 400);
  assert.equal((await call('POST', '/invest/gold/buy', { amount: 500000 })).status, 400);
  assert.equal((await call('POST', '/invest/not-a-fund/buy', { amount: 100 })).status, 404);
});

test('fund prices follow a fixed formula and the FD never goes down', () => {
  const fd = FUNDS.find((f) => f.id === 'fixed-deposit');
  for (const fund of FUNDS) assert.equal(priceAt(fund, 1), fund.startPrice);
  for (let m = 1; m < 36; m++) assert.ok(priceAt(fd, m + 1) > priceAt(fd, m));
  for (const fund of FUNDS) for (let m = -12; m < 60; m++) assert.ok(priceAt(fund, m) > 0);
});

// ---------- Monthly plan ----------

test('each month pays your salary and your bills', async () => {
  const { body } = await call('POST', '/next-month');
  assert.equal(body.state.plan.salary, 40000);
  assert.equal(body.state.plan.bills, 22000);
  assert.equal(body.state.totals.cash, 100000 + 40000 - 22000);
  assert.match(body.message, /Salary \+₹40,000, bills -₹22,000/);
});

test('a year of paydays is summed into one line per kind', async () => {
  const { body } = await call('POST', '/next-month', { months: 12 });
  assert.equal(body.state.totals.cash, 100000 + 12 * 18000);
  assert.equal(body.state.activity[0].title, 'Bills × 12 months');
  assert.equal(body.state.activity[1].title, 'Salary × 12 months');
});

test('auto-save moves money into the chosen jar every payday', async () => {
  const jar = emergencyJar((await call('GET', '/state')).body);
  await call('PATCH', '/plan', { autosave: 5000, autosaveGoalId: jar.id });
  const { body } = await call('POST', '/next-month', { months: 3 });
  assert.equal(emergencyJar(body.state).saved, 15000);
  assert.equal(body.state.plan.leftover, 40000 - 22000 - 5000);
  assert.equal(total(body.state), 100000 + 3 * 18000);
  assert.ok(body.state.badges.find((b) => b.id === 'pay-yourself').earned);
});

test('auto-save stops topping up a jar once it is full', async () => {
  const jar = emergencyJar((await call('GET', '/state')).body);
  await call('POST', `/goals/${jar.id}/add`, { amount: 26000 });
  await call('PATCH', '/plan', { autosave: 8000, autosaveGoalId: jar.id });
  const { body } = await call('POST', '/next-month', { months: 3 });
  assert.equal(emergencyJar(body.state).saved, 30000, 'filled exactly to the goal, never past it');
  assert.equal(body.state.totals.cash, 100000 - 26000 + 3 * 18000 - 4000);
  assert.match(body.message, /auto-save jar is full/);
});

test('when spending money runs out, the Emergency fund pays the bills', async () => {
  const jar = emergencyJar((await call('GET', '/state')).body);
  await call('POST', `/goals/${jar.id}/add`, { amount: 30000 });
  await call('POST', '/money/spend', { amount: 70000 }); // spending money is now ₹0
  await call('PATCH', '/plan', { salary: 0 });
  const { body } = await call('POST', '/next-month');
  assert.equal(body.state.totals.cash, 0);
  assert.equal(emergencyJar(body.state).saved, 30000 - 22000);
  assert.match(body.message, /Emergency fund covered ₹22,000/);

  const second = (await call('POST', '/next-month')).body;
  assert.equal(emergencyJar(second.state).saved, 0);
  assert.match(second.message, /₹14,000 short/);
});

test('the plan is checked: auto-save needs a jar, amounts must be sensible', async () => {
  assert.equal((await call('PATCH', '/plan', { autosave: 1000 })).status, 400);
  assert.equal((await call('PATCH', '/plan', { salary: -5 })).status, 400);
  assert.equal((await call('PATCH', '/plan', { salary: 0 })).status, 200);
});

test('deleting the auto-save jar turns auto-save off', async () => {
  const { body } = await call('POST', '/goals', { name: 'Bike', target: 50000 });
  const bike = body.state.goals.find((g) => g.name === 'Bike');
  await call('PATCH', '/plan', { autosave: 2000, autosaveGoalId: bike.id });
  const after = (await call('DELETE', `/goals/${bike.id}`)).body.state;
  assert.equal(after.plan.autosave, 0);
  assert.equal(after.plan.autosaveGoalId, null);
});

// ---------- Lessons ----------

test('lesson content hides the answers', async () => {
  const { body } = await call('GET', '/lessons/1');
  assert.equal(body.title, 'Needs vs wants');
  assert.equal(body.quiz[0].answer, undefined);
  assert.equal(body.quiz[0].why, undefined);
});

test('checking an answer tells you if it was right and why', async () => {
  const right = (await call('POST', '/lessons/1/check', { question: 0, choice: 1 })).body;
  const wrong = (await call('POST', '/lessons/1/check', { question: 0, choice: 0 })).body;
  assert.equal(right.correct, true);
  assert.equal(wrong.correct, false);
  assert.equal(wrong.answer, 1);
  assert.ok(wrong.why.length > 0);
});

test('finishing a quiz saves your best result and adds learning points', async () => {
  let { body } = await call('POST', '/lessons/1/finish', { answers: [1, 1, 1] });
  assert.equal(body.result.correct, 3);
  assert.equal(body.state.lessons[0].done, true);
  assert.equal(body.state.score.parts.find((p) => p.id === 'learning').points, 4);

  ({ body } = await call('POST', '/lessons/1/finish', { answers: [0, 0, 0] }));
  assert.equal(body.result.best, 3, 'a worse retry does not lower your best');
});

test('a quiz must be fully answered', async () => {
  assert.equal((await call('POST', '/lessons/1/finish', { answers: [1] })).status, 400);
  assert.equal((await call('GET', '/lessons/999')).status, 404);
});

// ---------- Challenges ----------

test('challenges hide ratings until you pick, then show every outcome', async () => {
  const challenge = (await call('GET', '/challenges/phone-breaks')).body;
  assert.equal(challenge.choices[0].rating, undefined);

  const { body } = await call('POST', '/challenges/phone-breaks', { choiceId: 'emergency' });
  assert.equal(body.result.picked.rating, 'great');
  assert.equal(body.result.others.length, 2);
  assert.equal(body.state.totals.cash, 100000, 'challenges never touch your money');
  assert.equal(body.state.score.parts.find((p) => p.id === 'choices').points, 5);
});

test('answering a challenge again replaces the old answer', async () => {
  await call('POST', '/challenges/phone-breaks', { choiceId: 'sell' });
  const { body } = await call('POST', '/challenges/phone-breaks', { choiceId: 'emergency' });
  assert.equal(body.state.score.parts.find((p) => p.id === 'choices').points, 5);
});

// ---------- Score ----------

test('the score adds up to 100 when everything is done well', () => {
  const score = calculateScore({
    goals: [
      { isEmergency: true, saved: 30000, target: 30000 },
      { isEmergency: false, saved: 5000, target: 5000 },
    ],
    lessonResults: Array.from({ length: 9 }, (_, i) => ({ lessonId: i + 1, bestCorrect: 3, total: 3 })),
    answers: Array.from({ length: 5 }, () => ({ rating: 'great' })),
    holdings: [
      { risk: 1, worth: 100 },
      { risk: 2, worth: 100 },
      { risk: 3, worth: 100 },
    ],
  });
  assert.equal(score.total, 100);
  assert.equal(score.level, 'Money Pro');
});

test('having more money does not raise your score', async () => {
  const before = (await call('GET', '/state')).body.score.total;
  await call('POST', '/money/income', { amount: 5000000 });
  const after = (await call('GET', '/state')).body.score.total;
  assert.equal(after, before);
});

test('putting most of your investments in high risk loses the balance points', async () => {
  await call('POST', '/invest/small-companies/buy', { amount: 9000 });
  await call('POST', '/invest/fixed-deposit/buy', { amount: 1000 });
  const s = (await call('GET', '/state')).body;
  const items = s.score.parts.find((p) => p.id === 'investing').items;
  assert.deepEqual(items.map((i) => i.points), [5, 0, 0]);
});

// ---------- Coach & misc ----------

test('the coach answers with your own numbers', async () => {
  const { body } = await call('POST', '/coach', { question: 'How am I doing?' });
  assert.match(body.answer, /₹1,00,000/);
});

test('every follow-up question the coach suggests gets the right answer', async () => {
  // follow-up question -> a phrase its answer must contain
  const expected = {
    'How am I doing?': "Here's your money right now",
    'What should I do next?': 'Suggested next steps',
    'What is an emergency fund?': 'money you keep aside only for surprises',
    'How do I make a budget?': '50/30/20 rule',
    'How do I start investing?': 'A simple way to start',
    'What is compound growth?': 'Compound growth means',
    'What is inflation?': 'Inflation means',
    'Why did my investment go down?': 'Investments go up and down',
    'Why spread out my investments?': 'Diversifying means',
    'What is risk?': 'Risk is how much',
    'What is an index fund?': 'An index fund buys',
    'What is a fixed deposit?': 'A fixed deposit (FD)',
    'Why is gold useful?': 'Gold often holds',
    'How should I handle debt?': 'Debt is money you borrow',
    'How can I spot a scam?': 'Red flags of a money scam',
  };
  const { TOPICS_FOR_TESTS } = await import('../src/features/coach.js');
  for (const question of new Set(TOPICS_FOR_TESTS.flatMap((t) => t.related))) {
    assert.ok(expected[question], `add "${question}" to this test`);
    const { body } = await call('POST', '/coach', { question });
    assert.ok(body.answer.includes(expected[question]), `"${question}" got the wrong answer: ${body.answer.slice(0, 60)}`);
    assert.ok(body.related.length >= 2);
  }
});

test('the coach needs a question', async () => {
  assert.equal((await call('POST', '/coach', { question: '' })).status, 400);
});

test('reset starts the game over', async () => {
  await call('POST', '/money/spend', { amount: 5000 });
  await call('POST', '/invest/next-month');
  const { body } = await call('POST', '/reset');
  assert.equal(body.state.totals.cash, 100000);
  assert.equal(body.state.month, 1);
});

test('unknown routes return 404', async () => {
  assert.equal((await call('GET', '/nope')).status, 404);
});
