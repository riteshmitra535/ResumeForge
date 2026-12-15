import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  listCoverLetters,
  createCoverLetter,
  getCoverLetter,
  updateCoverLetter,
  deleteCoverLetter,
  duplicateCoverLetter,
  downloadCoverLetterPdf,
} from '../controllers/coverLetterController.js';
import { protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { idRule } from '../validators/resumeValidators.js';
import { createCoverLetterRules, updateCoverLetterRules } from '../validators/coverLetterValidators.js';

const router = Router();

const pdfLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many PDF requests. Please wait a minute.' },
});

router.use(protect);

router.route('/').get(listCoverLetters).post(createCoverLetterRules, validate, createCoverLetter);

router
  .route('/:id')
  .get(idRule, validate, getCoverLetter)
  .put(idRule, updateCoverLetterRules, validate, updateCoverLetter)
  .delete(idRule, validate, deleteCoverLetter);

router.post('/:id/duplicate', idRule, validate, duplicateCoverLetter);
router.get('/:id/pdf', pdfLimiter, idRule, validate, downloadCoverLetterPdf);

export default router;