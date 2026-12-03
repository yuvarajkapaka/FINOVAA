// All settings live here. Each one can be changed with an environment variable (see .env.example).
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

dotenv.config();

const here = path.dirname(fileURLToPath(import.meta.url));

export const PORT = Number(process.env.PORT) || 5000;

// Where the SQLite database file is saved. Use ":memory:" for a throwaway database (tests do this).
export const DB_PATH = process.env.DB_PATH || path.resolve(here, '../data/finova.db');

// Which website(s) may call this API. Comma-separated. Empty = allow any (fine for local development).
export const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || '';

// The game's starting numbers (whole rupees).
export const STARTING_CASH = 100000; // ₹1,00,000 of pretend money
export const EMERGENCY_TARGET = 30000; // the Emergency jar's goal
export const DEFAULT_SALARY = 40000; // pretend monthly salary, paid every time a month passes
export const DEFAULT_BILLS = 22000; // pretend monthly bills (rent, food, travel...)
export const MAX_AMOUNT = 10000000; // ₹1 crore: the largest single amount we accept
