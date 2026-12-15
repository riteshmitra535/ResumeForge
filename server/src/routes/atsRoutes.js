import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { atsRules } from '../validators/atsValidators.js';
import { analyze } from '../controllers/atsController.js';

const router = Router();

const limiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  keyGenerator: (req) => String(req.user._id),
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many analyses. Please wait a minute.' },
});

router.use(protect, limiter);
router.post('/analyze', atsRules, validate, analyze);

export default router;