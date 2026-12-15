import { body } from 'express-validator';

export const atsRules = [
  body('resumeId').isString().bail().isMongoId().withMessage('Invalid resume id.'),
  body('jobDescription')
    .optional()
    .isString().withMessage('Job description must be text.').bail()
    .trim()
    .isLength({ max: 8000 }).withMessage('Job description must be at most 8000 characters.'),
];