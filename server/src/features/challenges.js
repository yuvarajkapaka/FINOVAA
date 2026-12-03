// "What would you do?" challenges. Answering never changes your money. It's practice.
// You can answer again any time; your latest answer is the one that counts.
import { Router } from 'express';
import { getDb } from '../db.js';
import { UserError, now } from '../helpers.js';
import { findChallenge, RATINGS } from '../content/challenges.js';
import { reply } from './state.js';

function getChallenge(id) {
  const challenge = findChallenge(id);
  if (!challenge) throw new UserError('That challenge does not exist.', 404);
  return challenge;
}

const describe = (choice) => ({ ...choice, label: RATINGS[choice.rating].label, points: RATINGS[choice.rating].points });

export const router = Router();

// The challenge and its choices, without revealing which is best
router.get('/challenges/:id', (req, res) => {
  const { choices, ...challenge } = getChallenge(req.params.id);
  res.json({ ...challenge, choices: choices.map(({ id, text }) => ({ id, text })) });
});

// Pick a choice: { choiceId: "emergency" }
router.post('/challenges/:id', (req, res) => {
  const challenge = getChallenge(req.params.id);
  const choice = challenge.choices.find((c) => c.id === req.body.choiceId);
  if (!choice) throw new UserError('Please pick one of the choices.');

  getDb()
    .prepare(
      `INSERT INTO challenge_answers (challenge_id, choice_id, rating, answered_at) VALUES (?, ?, ?, ?)
       ON CONFLICT(challenge_id) DO UPDATE SET choice_id = excluded.choice_id, rating = excluded.rating, answered_at = excluded.answered_at`
    )
    .run(challenge.id, choice.id, choice.rating, now());

  reply(res, RATINGS[choice.rating].label, {
    result: {
      picked: describe(choice),
      others: challenge.choices.filter((c) => c.id !== choice.id).map(describe),
    },
  });
});
