// Lessons and quizzes.
// The app checks each answer one at a time (so you get instant feedback), then sends all answers
// at the end. The server grades them again and saves your best result.
import { Router } from 'express';
import { getDb } from '../db.js';
import { UserError, now } from '../helpers.js';
import { findLesson } from '../content/lessons.js';
import { reply } from './state.js';

function getLesson(id) {
  const lesson = findLesson(id);
  if (!lesson) throw new UserError('That lesson does not exist.', 404);
  return lesson;
}

export const router = Router();

// The lesson, with quiz questions but without the answers
router.get('/lessons/:id', (req, res) => {
  const lesson = getLesson(req.params.id);
  res.json({
    ...lesson,
    quiz: lesson.quiz.map(({ question, options }) => ({ question, options })),
  });
});

// Check a single answer: { question: 0, choice: 2 }
router.post('/lessons/:id/check', (req, res) => {
  const lesson = getLesson(req.params.id);
  const item = lesson.quiz[Number(req.body.question)];
  if (!item) throw new UserError('That question does not exist.');
  res.json({ correct: Number(req.body.choice) === item.answer, answer: item.answer, why: item.why });
});

// Finish the quiz: { answers: [1, 0, 2] }
router.post('/lessons/:id/finish', (req, res) => {
  const lesson = getLesson(req.params.id);
  const answers = Array.isArray(req.body.answers) ? req.body.answers : [];
  if (answers.length !== lesson.quiz.length) throw new UserError('Please answer every question first.');

  const correct = lesson.quiz.filter((item, i) => Number(answers[i]) === item.answer).length;
  const total = lesson.quiz.length;

  const db = getDb();
  const previous = db.prepare('SELECT best_correct FROM lesson_results WHERE lesson_id = ?').get(lesson.id);
  const best = Math.max(correct, previous?.best_correct ?? 0);
  db.prepare(
    `INSERT INTO lesson_results (lesson_id, best_correct, total, finished_at) VALUES (?, ?, ?, ?)
     ON CONFLICT(lesson_id) DO UPDATE SET best_correct = excluded.best_correct, finished_at = excluded.finished_at`
  ).run(lesson.id, best, total, now());

  const message = correct === total ? `Perfect! ${correct} out of ${total}.` : `You got ${correct} out of ${total}.`;
  reply(res, message, { result: { correct, total, best } });
});
