// The database: one small SQLite file with six tables.
//
//   account            your spending money, the game month and your monthly plan (always one row)
//   activity           a history of everything that changed your spending money
//   goals              savings jars (the Emergency jar is created for you)
//   holdings           how much of each practice fund you own
//   lesson_results     your best quiz score for each lesson
//   challenge_answers  the choice you picked for each "What would you do?" challenge
//
// All money is stored in whole rupees.
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { DB_PATH, STARTING_CASH, EMERGENCY_TARGET, DEFAULT_SALARY, DEFAULT_BILLS } from './config.js';

let db = null;

export function getDb() {
  if (db) return db;

  if (DB_PATH !== ':memory:') {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  }

  db = new DatabaseSync(DB_PATH);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  createTables();
  addPlanColumns();
  if (!db.prepare('SELECT id FROM account WHERE id = 1').get()) seed();
  return db;
}

function createTables() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS account (
      id         INTEGER PRIMARY KEY CHECK (id = 1),
      cash       INTEGER NOT NULL CHECK (cash >= 0),
      month      INTEGER NOT NULL DEFAULT 1,
      created_at TEXT    NOT NULL
      -- plus the monthly plan columns added by addPlanColumns(): salary, bills, autosave, autosave_goal_id
    );

    CREATE TABLE IF NOT EXISTS activity (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      kind       TEXT    NOT NULL,          -- income | spend | to_goal | from_goal | invest | sell
      title      TEXT    NOT NULL,
      amount     INTEGER NOT NULL,          -- + means cash came in, - means cash went out
      cash_after INTEGER NOT NULL,
      created_at TEXT    NOT NULL
    );

    CREATE TABLE IF NOT EXISTS goals (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      name         TEXT    NOT NULL,
      emoji        TEXT    NOT NULL DEFAULT '🎯',
      target       INTEGER NOT NULL CHECK (target > 0),
      saved        INTEGER NOT NULL DEFAULT 0 CHECK (saved >= 0),
      is_emergency INTEGER NOT NULL DEFAULT 0,
      created_at   TEXT    NOT NULL
    );

    CREATE TABLE IF NOT EXISTS holdings (
      fund_id  TEXT    PRIMARY KEY,
      units    REAL    NOT NULL CHECK (units > 0),
      put_in   INTEGER NOT NULL             -- money you put in (minus what you took back out)
    );

    CREATE TABLE IF NOT EXISTS lesson_results (
      lesson_id    INTEGER PRIMARY KEY,
      best_correct INTEGER NOT NULL,
      total        INTEGER NOT NULL,
      finished_at  TEXT    NOT NULL
    );

    CREATE TABLE IF NOT EXISTS challenge_answers (
      challenge_id TEXT PRIMARY KEY,
      choice_id    TEXT NOT NULL,
      rating       TEXT NOT NULL,           -- great | okay | risky
      answered_at  TEXT NOT NULL
    );
  `);
}

// The monthly plan (salary, bills, auto-save) was added later, so older databases get the columns here.
function addPlanColumns() {
  const existing = new Set(db.prepare('PRAGMA table_info(account)').all().map((c) => c.name));
  const columns = {
    salary: `INTEGER NOT NULL DEFAULT ${DEFAULT_SALARY}`,
    bills: `INTEGER NOT NULL DEFAULT ${DEFAULT_BILLS}`,
    autosave: 'INTEGER NOT NULL DEFAULT 0', // amount moved into a jar every payday ("pay yourself first")
    autosave_goal_id: 'INTEGER', // which jar it goes into
  };
  for (const [name, type] of Object.entries(columns)) {
    if (!existing.has(name)) db.exec(`ALTER TABLE account ADD COLUMN ${name} ${type}`);
  }
}

function seed() {
  const now = new Date().toISOString();
  db.prepare('INSERT INTO account (id, cash, month, created_at) VALUES (1, ?, 1, ?)').run(STARTING_CASH, now);
  db.prepare(
    "INSERT INTO activity (kind, title, amount, cash_after, created_at) VALUES ('income', 'Starting money (pretend)', ?, ?, ?)"
  ).run(STARTING_CASH, STARTING_CASH, now);
  db.prepare(
    "INSERT INTO goals (name, emoji, target, saved, is_emergency, created_at) VALUES ('Emergency fund', '🛟', ?, 0, 1, ?)"
  ).run(EMERGENCY_TARGET, now);
}

// Start the whole game over.
export function resetDb() {
  const d = getDb();
  d.exec(`
    DELETE FROM account; DELETE FROM activity; DELETE FROM goals;
    DELETE FROM holdings; DELETE FROM lesson_results; DELETE FROM challenge_answers;
  `);
  seed();
}

// Run several database changes together: either all of them happen, or none do.
export function inTransaction(work) {
  const d = getDb();
  d.exec('BEGIN');
  try {
    const result = work(d);
    d.exec('COMMIT');
    return result;
  } catch (error) {
    d.exec('ROLLBACK');
    throw error;
  }
}
