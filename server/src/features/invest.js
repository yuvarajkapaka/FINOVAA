// Practice investing: put money into a fund and take it out. (Skipping ahead in time lives in plan.js.)
import { Router } from 'express';
import { inTransaction } from '../db.js';
import { UserError, readAmount, rupees } from '../helpers.js';
import { findFund, priceAt } from '../content/funds.js';
import { changeCash } from './money.js';
import { reply } from './state.js';

function getFund(id) {
  const fund = findFund(id);
  if (!fund) throw new UserError('That fund does not exist.', 404);
  return fund;
}

const currentMonth = (db) => db.prepare('SELECT month FROM account WHERE id = 1').get().month;

export const router = Router();

// Put money into a fund
router.post('/invest/:fundId/buy', (req, res) => {
  const fund = getFund(req.params.fundId);
  const amount = readAmount(req.body.amount);

  inTransaction((db) => {
    const price = priceAt(fund, currentMonth(db));
    changeCash(db, -amount, 'invest', `Invested in ${fund.name}`);
    db.prepare(
      `INSERT INTO holdings (fund_id, units, put_in) VALUES (?, ?, ?)
       ON CONFLICT(fund_id) DO UPDATE SET units = units + excluded.units, put_in = put_in + excluded.put_in`
    ).run(fund.id, amount / price, amount);
  });
  reply(res, `${rupees(amount)} invested in ${fund.name}.`);
});

// Take money out of a fund. Send { amount } or { all: true }.
router.post('/invest/:fundId/sell', (req, res) => {
  const fund = getFund(req.params.fundId);
  let received;

  inTransaction((db) => {
    const holding = db.prepare('SELECT units, put_in FROM holdings WHERE fund_id = ?').get(fund.id);
    if (!holding) throw new UserError(`You don't own any ${fund.name} yet.`);

    const price = priceAt(fund, currentMonth(db));
    const worth = Math.round(holding.units * price);
    const wantsAll = req.body.all === true;
    const amount = wantsAll ? worth : readAmount(req.body.amount);
    if (amount > worth) throw new UserError(`Your ${fund.name} is only worth ${rupees(worth)} right now.`);

    // Taking out almost everything counts as taking out everything (avoids tiny leftovers).
    if (wantsAll || amount >= worth - 1) {
      received = worth;
      db.prepare('DELETE FROM holdings WHERE fund_id = ?').run(fund.id);
    } else {
      received = amount;
      const share = amount / worth; // the fraction of this fund you are taking out
      db.prepare('UPDATE holdings SET units = ?, put_in = ? WHERE fund_id = ?').run(
        holding.units * (1 - share),
        Math.round(holding.put_in * (1 - share)),
        fund.id
      );
    }
    if (received > 0) changeCash(db, received, 'sell', `Took out of ${fund.name}`);
  });
  reply(res, `${rupees(received)} moved back to your spending money.`);
});
