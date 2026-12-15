import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import {
  resumeAiRules,
  improveBulletsRules,
  projectBulletsRules,
  grammarRules,
  coverLetterAiRules,
} from '../validators/aiValidators.js';
import {
  summary,
  bullets,
  projectBullets,
  skills,
  grammar,
  review,
  coverLetter,
} from '../controllers/aiController.js';

const router = Router();

// Limits are per logged-in user (not per IP). They run after `protect`.
// The counters live in memory, so they reset when the server restarts and
// are not shared between multiple server instances.
const keyByUser = (req) => String(req.user._id);

const perMinute = rateLimit({
  windowMs: 60 * 1000,
  limit: 8,
  keyGenerator: keyByUser,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many AI requests. Please wait a minute.' },
});

const perDay = rateLimit({
  windowMs: 24 * 60 * 60 * 1000,
  limit: 100,
  keyGenerator: keyByUser,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'You have reached the daily AI limit. Try again tomorrow.' },
});

router.use(protect, perMinute, perDay);

router.post('/summary', resumeAiRules, validate, summary);
router.post('/improve-bullets', improveBulletsRules, validate, bullets);
router.post('/project-bullets', projectBulletsRules, validate, projectBullets);
router.post('/skills', resumeAiRules, validate, skills);
router.post('/grammar', grammarRules, validate, grammar);
router.post('/review', resumeAiRules, validate, review);
router.post('/cover-letter', coverLetterAiRules, validate, coverLetter);

export default router;