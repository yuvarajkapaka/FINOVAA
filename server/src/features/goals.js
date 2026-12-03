// Savings jars: put money aside for something specific.
// Money moves between your spending money and a jar. It is never created or lost.
import { Router } from 'express';
import { inTransaction } from '../db.js';
import { UserError, readAmount, readText, rupees, now } from '../helpers.js';
import { changeCash } from './money.js';
import { reply } from './state.js';

const MAX_JARS = 8;

function findGoal(db, id) {
  const goal = db.prepare('SELECT * FROM goals WHERE id = ?').get(Number(id));
  if (!goal) throw new UserError('That savings jar no longer exists.', 404);
  return goal;
}

export const router = Router();

// Make a new jar
router.post('/goals', (req, res) => {
  const name = readText(req.body.name, { max: 40 });
  if (!name) throw new UserError('Give your jar a name, like "Goa trip".');
  const target = readAmount(req.body.target);
  const emoji = readText(req.body.emoji, { fallback: '🎯', max: 8 });

  inTransaction((db) => {
    const { count } = db.prepare('SELECT COUNT(*) AS count FROM goals').get();
    if (count >= MAX_JARS) throw new UserError(`You can have up to ${MAX_JARS} jars.`);
    db.prepare('INSERT INTO goals (name, emoji, target, created_at) VALUES (?, ?, ?, ?)').run(name, emoji, target, now());
  });
  reply(res, `New jar "${name}" created. Goal: ${rupees(target)}.`);
});

// Change a jar's name, emoji or goal amount
router.patch('/goals/:id', (req, res) => {
  inTransaction((db) => {
    const goal = findGoal(db, req.params.id);
    const name = readText(req.body.name, { fallback: goal.name, max: 40 });
    const emoji = readText(req.body.emoji, { fallback: goal.emoji, max: 8 });
    const target = req.body.target === undefined ? goal.target : readAmount(req.body.target);
    db.prepare('UPDATE goals SET name = ?, emoji = ?, target = ? WHERE id = ?').run(name, emoji, target, goal.id);
  });
  reply(res, 'Jar updated.');
});

// Move spending money into a jar
router.post('/goals/:id/add', (req, res) => {
  const amount = readAmount(req.body.amount);
  let goal;
  inTransaction((db) => {
    goal = findGoal(db, req.params.id);
    changeCash(db, -amount, 'to_goal', `Saved in ${goal.name}`);
    db.prepare('UPDATE goals SET saved = saved + ? WHERE id = ?').run(amount, goal.id);
  });
  const reached = goal.saved < goal.target && goal.saved + amount >= goal.target;
  reply(res, reached ? `🎉 You filled "${goal.name}"!` : `${rupees(amount)} saved in "${goal.name}".`, { celebrate: reached });
});

// Move money from a jar back to spending money
router.post('/goals/:id/take', (req, res) => {
  const amount = readAmount(req.body.amount);
  let goal;
  inTransaction((db) => {
    goal = findGoal(db, req.params.id);
    if (amount > goal.saved) throw new UserError(`This jar only has ${rupees(goal.saved)} in it.`);
    db.prepare('UPDATE goals SET saved = saved - ? WHERE id = ?').run(amount, goal.id);
    changeCash(db, amount, 'from_goal', `Took from ${goal.name}`);
  });
  reply(res, `${rupees(amount)} moved back to your spending money.`);
});

// Delete a jar. Anything saved in it goes back to spending money.
router.delete('/goals/:id', (req, res) => {
  let goal;
  inTransaction((db) => {
    goal = findGoal(db, req.params.id);
    if (goal.is_emergency) throw new UserError('The Emergency fund jar cannot be deleted. It is too important!');
    if (goal.saved > 0) changeCash(db, goal.saved, 'from_goal', `Closed jar ${goal.name}`);
    db.prepare('DELETE FROM goals WHERE id = ?').run(goal.id);
  });
  reply(res, goal.saved > 0 ? `Jar deleted. ${rupees(goal.saved)} returned to your spending money.` : 'Jar deleted.');
});
