// Spending money: add income, record spending.
import { Router } from 'express';
import { inTransaction } from '../db.js';
import { UserError, readAmount, readText, rupees, now } from '../helpers.js';
import { reply } from './state.js';

// Add (+) or remove (-) spending money, and write it in the activity list.
// Used by every feature that moves money in or out of your spending money.
export function changeCash(db, amount, kind, title) {
  const { cash } = db.prepare('SELECT cash FROM account WHERE id = 1').get();
  const cashAfter = cash + amount;
  if (cashAfter < 0) {
    throw new UserError(`Not enough spending money. You have ${rupees(cash)}.`);
  }
  db.prepare('UPDATE account SET cash = ? WHERE id = 1').run(cashAfter);
  db.prepare('INSERT INTO activity (kind, title, amount, cash_after, created_at) VALUES (?, ?, ?, ?, ?)').run(
    kind,
    title,
    amount,
    cashAfter,
    now()
  );
}

export const router = Router();

router.post('/money/income', (req, res) => {
  const amount = readAmount(req.body.amount);
  const note = readText(req.body.note, { fallback: 'Income' });
  inTransaction((db) => changeCash(db, amount, 'income', note));
  reply(res, `${rupees(amount)} added to your spending money.`);
});

router.post('/money/spend', (req, res) => {
  const amount = readAmount(req.body.amount);
  const note = readText(req.body.note, { fallback: 'Spending' });
  inTransaction((db) => changeCash(db, -amount, 'spend', note));
  reply(res, `Spent ${rupees(amount)} on ${note.toLowerCase()}.`);
});
