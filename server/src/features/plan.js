// Your monthly plan, and moving time forward.
//
// Every time a month passes:
//   1. Your salary is paid into your spending money.
//   2. Your bills are paid. If there isn't enough spending money, your Emergency fund jar covers the rest.
//      (That's exactly what it's for!) If even that runs out, you were short that month.
//   3. Your auto-save amount moves into the jar you chose ("pay yourself first"), if you can afford it.
//      Once that jar is full, auto-save stops topping it up (and the message tells you to pick a new jar).
//   4. Fund prices move.
import { Router } from 'express';
import { inTransaction } from '../db.js';
import { UserError, readAmountOrZero, rupees } from '../helpers.js';
import { changeCash } from './money.js';
import { reply } from './state.js';

export function getPlan(db) {
  const row = db.prepare('SELECT salary, bills, autosave, autosave_goal_id FROM account WHERE id = 1').get();
  // Forget the auto-save jar if it was deleted.
  const goal = row.autosave_goal_id ? db.prepare('SELECT id, name FROM goals WHERE id = ?').get(row.autosave_goal_id) : null;
  return {
    salary: row.salary,
    bills: row.bills,
    autosave: goal ? row.autosave : 0,
    autosaveGoalId: goal?.id ?? null,
    autosaveGoalName: goal?.name ?? null,
    leftover: row.salary - row.bills - (goal ? row.autosave : 0), // what's left each month for wants
  };
}

// Move time forward by `months`. Returns a short summary of what happened.
export function advanceMonths(db, months) {
  const plan = getPlan(db);
  const { cash: startCash } = db.prepare('SELECT cash FROM account WHERE id = 1').get();
  const emergency = db.prepare('SELECT id, saved FROM goals WHERE is_emergency = 1').get();
  const autosaveJar = plan.autosaveGoalId ? db.prepare('SELECT target, saved FROM goals WHERE id = ?').get(plan.autosaveGoalId) : null;
  let jarRoom = autosaveJar ? Math.max(0, autosaveJar.target - autosaveJar.saved) : 0;

  // Play the months out one by one in memory first...
  let cash = startCash;
  let emergencySaved = emergency?.saved ?? 0;
  const result = { months, salary: 0, billsFromCash: 0, fromEmergency: 0, short: 0, autosaved: 0, missedSaves: 0, jarFull: false };

  for (let m = 0; m < months; m++) {
    cash += plan.salary;
    result.salary += plan.salary;

    if (cash >= plan.bills) {
      cash -= plan.bills;
      result.billsFromCash += plan.bills;
    } else {
      const gap = plan.bills - cash;
      result.billsFromCash += cash;
      cash = 0;
      const covered = Math.min(gap, emergencySaved);
      emergencySaved -= covered;
      result.fromEmergency += covered;
      result.short += gap - covered;
    }

    if (plan.autosave > 0) {
      // The jar may have been emptied by bills this month, so it can have room again.
      if (plan.autosaveGoalId === emergency?.id) jarRoom = Math.max(0, autosaveJar.target - emergencySaved);
      const amount = Math.min(plan.autosave, jarRoom);
      if (amount === 0) {
        result.jarFull = true;
      } else if (cash >= amount) {
        cash -= amount;
        jarRoom -= amount;
        result.autosaved += amount;
        if (plan.autosaveGoalId === emergency?.id) emergencySaved += amount;
        if (jarRoom === 0) result.jarFull = true;
      } else {
        result.missedSaves += 1;
      }
    }
  }

  // ...then write the totals (one activity line per kind, so a whole year doesn't flood the list).
  const label = months === 1 ? '' : ` × ${months} months`;
  if (result.salary > 0) changeCash(db, result.salary, 'income', `Salary${label}`);
  if (result.billsFromCash > 0) changeCash(db, -result.billsFromCash, 'spend', `Bills${label}`);
  if (result.fromEmergency > 0) {
    db.prepare('UPDATE goals SET saved = saved - ? WHERE id = ?').run(result.fromEmergency, emergency.id);
  }
  if (result.autosaved > 0) {
    changeCash(db, -result.autosaved, 'to_goal', `Auto-saved in ${plan.autosaveGoalName}${label}`);
    db.prepare('UPDATE goals SET saved = saved + ? WHERE id = ?').run(result.autosaved, plan.autosaveGoalId);
  }
  db.prepare('UPDATE account SET month = month + ? WHERE id = 1').run(months);

  const { cash: endCash } = db.prepare('SELECT cash FROM account WHERE id = 1').get();
  if (endCash !== cash) throw new Error(`Month maths mismatch: ${endCash} vs ${cash}`); // safety check
  return result;
}

function describe(result, month) {
  const when = result.months === 12 ? 'A whole year has passed' : result.months === 1 ? 'A month has passed' : `${result.months} months have passed`;
  const parts = [`${when} (now month ${month}).`];
  if (result.salary || result.billsFromCash || result.fromEmergency || result.short) parts.push(`Salary +${rupees(result.salary)}, bills -${rupees(result.billsFromCash + result.fromEmergency + result.short)}.`);
  if (result.autosaved) parts.push(`${rupees(result.autosaved)} auto-saved.`);
  if (result.fromEmergency) parts.push(`Your Emergency fund covered ${rupees(result.fromEmergency)} of bills.`);
  if (result.short) parts.push(`You were ${rupees(result.short)} short on bills: you're spending more than you earn!`);
  if (result.jarFull) parts.push('🎉 Your auto-save jar is full, so auto-save paused. Pick a new jar in your monthly plan.');
  if (result.missedSaves) parts.push(`Auto-save was skipped ${result.missedSaves === 1 ? 'once' : `${result.missedSaves} times`} (not enough money).`);
  return parts.join(' ');
}

export const router = Router();

// Change your monthly plan: { salary, bills, autosave, autosaveGoalId }
router.patch('/plan', (req, res) => {
  inTransaction((db) => {
    const current = db.prepare('SELECT salary, bills, autosave, autosave_goal_id FROM account WHERE id = 1').get();
    const salary = req.body.salary === undefined ? current.salary : readAmountOrZero(req.body.salary);
    const bills = req.body.bills === undefined ? current.bills : readAmountOrZero(req.body.bills);
    const autosave = req.body.autosave === undefined ? current.autosave : readAmountOrZero(req.body.autosave);
    let goalId = req.body.autosaveGoalId === undefined ? current.autosave_goal_id : req.body.autosaveGoalId;

    if (autosave > 0) {
      if (!goalId || !db.prepare('SELECT id FROM goals WHERE id = ?').get(Number(goalId))) {
        throw new UserError('Pick which savings jar your auto-save should go into.');
      }
      goalId = Number(goalId);
    } else {
      goalId = null;
    }
    db.prepare('UPDATE account SET salary = ?, bills = ?, autosave = ?, autosave_goal_id = ? WHERE id = 1').run(salary, bills, autosave, goalId);
  });
  reply(res, 'Monthly plan saved. It will be used every time a month passes.');
});

// Move time forward: { months: 1–12 } (default 1)
function nextMonth(req, res) {
  const months = req.body.months === undefined ? 1 : Number(req.body.months);
  if (!Number.isInteger(months) || months < 1 || months > 12) {
    throw new UserError('You can skip ahead 1 to 12 months at a time.');
  }
  const { result, month } = inTransaction((db) => {
    const r = advanceMonths(db, months);
    return { result: r, month: db.prepare('SELECT month FROM account WHERE id = 1').get().month };
  });
  reply(res, describe(result, month), { monthResult: result });
}

router.post('/next-month', nextMonth);
router.post('/invest/next-month', nextMonth); // older name, still works
