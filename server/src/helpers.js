// Small helpers shared by every feature.
import { MAX_AMOUNT } from './config.js';

// An error caused by the user's input (for example "not enough money").
// Its message is safe to show on screen.
export class UserError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

// Turn whatever the user typed into a whole number of rupees, or explain what's wrong.
export function readAmount(value) {
  const amount = Math.round(Number(value));
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new UserError('Please enter an amount above ₹0.');
  }
  if (amount > MAX_AMOUNT) {
    throw new UserError(`That's too much. The largest amount allowed is ${rupees(MAX_AMOUNT)}.`);
  }
  return amount;
}

// Like readAmount, but ₹0 is allowed (for example, a salary of ₹0).
export function readAmountOrZero(value) {
  if (Number(value) === 0 && value !== '' && value !== null) return 0;
  return readAmount(value);
}

export function readText(value, { fallback = '', max = 60 } = {}) {
  const text = String(value ?? '').trim().slice(0, max);
  return text || fallback;
}

// 125000 -> "₹1,25,000"
export function rupees(amount) {
  const sign = amount < 0 ? '-' : '';
  return `${sign}₹${Math.abs(Math.round(amount)).toLocaleString('en-IN')}`;
}

export const now = () => new Date().toISOString();
