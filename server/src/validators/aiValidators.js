import { body } from 'express-validator';
import { TONES } from '../models/CoverLetter.js';

const resumeId = body('resumeId').isString().bail().isMongoId().withMessage('Invalid resume id.');

const targetRole = body('targetRole')
  .optional()
  .isString().withMessage('Target role must be text.').bail()
  .trim()
  .isLength({ max: 100 }).withMessage('Target role must be at most 100 characters.');

const optionalShort = (field, max) =>
  body(field)
    .optional()
    .isString().withMessage(`${field} must be text.`).bail()
    .trim()
    .isLength({ max }).withMessage(`${field} must be at most ${max} characters.`);

export const resumeAiRules = [resumeId, targetRole];

export const improveBulletsRules = [
  body('bullets')
    .isArray({ min: 1, max: 10 })
    .withMessage('Add at least one bullet point first (up to 10).'),
  body('bullets.*')
    .isString().withMessage('Each bullet must be text.').bail()
    .trim()
    .isLength({ min: 1, max: 500 }).withMessage('Each bullet must be 1 to 500 characters.'),
  optionalShort('role', 100),
  optionalShort('company', 100),
  targetRole,
];

export const projectBulletsRules = [
  body('name')
    .isString().withMessage('Enter the project name first.').bail()
    .trim()
    .isLength({ min: 1, max: 100 }).withMessage('Project name must be 1 to 100 characters.'),
  optionalShort('techStack', 200),
  optionalShort('notes', 1500),
  body('notes').custom((value, { req }) => {
    if (!String(value || '').trim() && !String(req.body.techStack || '').trim()) {
      throw new Error('Add a tech stack or a few notes about the project first.');
    }
    return true;
  }),
];

export const grammarRules = [
  body('text')
    .isString().withMessage('Text is required.').bail()
    .trim()
    .isLength({ min: 1, max: 3000 }).withMessage('Text must be 1 to 3000 characters.'),
];

export const coverLetterAiRules = [
  body('jobTitle')
    .isString().withMessage('Enter the job title first.').bail()
    .trim()
    .isLength({ min: 1, max: 100 }).withMessage('Job title must be 1 to 100 characters.'),
  body('companyName')
    .isString().withMessage('Enter the company name first.').bail()
    .trim()
    .isLength({ min: 1, max: 100 }).withMessage('Company name must be 1 to 100 characters.'),
  optionalShort('hiringManager', 80),
  optionalShort('jobDescription', 8000),
  optionalShort('experienceNotes', 3000),
  body('tone').optional().isIn(TONES).withMessage('Unknown tone.'),
  body('resumeId')
    .optional()
    .custom((v) => v === null || v === '' || /^[a-f\d]{24}$/i.test(String(v)))
    .withMessage('Invalid resume id.'),
  body('experienceNotes').custom((value, { req }) => {
    if (!String(value || '').trim() && !req.body.resumeId) {
      throw new Error('Add a few notes about your experience, or choose a resume to draw from.');
    }
    return true;
  }),
];