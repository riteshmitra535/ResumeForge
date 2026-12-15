import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  listResumes,
  createResume,
  getResume,
  updateResume,
  deleteResume,
  duplicateResume,
  downloadResumePdf,
} from '../controllers/resumeController.js';
import { protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { idRule, createResumeRules, updateResumeRules } from '../validators/resumeValidators.js';

const router = Router();

// PDF rendering is the most expensive endpoint, so it gets its own limit
const pdfLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many PDF requests. Please wait a minute.' },
});

router.use(protect); // every resume route needs a logged-in user

router.route('/').get(listResumes).post(createResumeRules, validate, createResume);

router
  .route('/:id')
  .get(idRule, validate, getResume)
  .put(idRule, updateResumeRules, validate, updateResume)
  .delete(idRule, validate, deleteResume);

router.post('/:id/duplicate', idRule, validate, duplicateResume);
router.get('/:id/pdf', pdfLimiter, idRule, validate, downloadResumePdf);

export default router;