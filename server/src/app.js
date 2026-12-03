// The Express app: settings, then every feature's routes, then error handling.
import express from 'express';
import cors from 'cors';
import { CLIENT_ORIGIN } from './config.js';
import { getDb } from './db.js';
import { UserError } from './helpers.js';
import { router as stateRoutes } from './features/state.js';
import { router as moneyRoutes } from './features/money.js';
import { router as goalRoutes } from './features/goals.js';
import { router as investRoutes } from './features/invest.js';
import { router as learnRoutes } from './features/learn.js';
import { router as challengeRoutes } from './features/challenges.js';
import { router as coachRoutes } from './features/coach.js';
import { router as planRoutes } from './features/plan.js';

const allowedOrigins = CLIENT_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean);

export const app = express();

// With no CLIENT_ORIGIN set, any website may call the API (handy for local development).
app.use(cors({ origin: allowedOrigins.length ? [...allowedOrigins, /^http:\/\/(localhost|127\.0\.0\.1):\d+$/] : true }));
app.use(express.json({ limit: '20kb' }));

app.get('/api/health', (req, res) => {
  getDb().prepare('SELECT 1').get();
  res.json({ ok: true, app: 'FINOVA', time: new Date().toISOString() });
});

app.use('/api', stateRoutes, moneyRoutes, goalRoutes, investRoutes, planRoutes, learnRoutes, challengeRoutes, coachRoutes);

app.use((req, res) => {
  res.status(404).json({ error: `Nothing here: ${req.method} ${req.path}` });
});

// User mistakes get a friendly message; anything else is logged and gets a generic one.
app.use((error, req, res, next) => {
  if (error instanceof UserError) {
    return res.status(error.status).json({ error: error.message });
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'The request was not valid JSON.' });
  }
  console.error(error);
  res.status(500).json({ error: 'Something went wrong on our side. Please try again.' });
});
