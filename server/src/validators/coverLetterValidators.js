import { body } from 'express-validator';
import { TONES } from '../models/CoverLetter.js';

const text = (field, max) =>
  body(field)
    .optional()
    .isString().withMessage(`${field} must be text.`).bail()
    .isLength({ max }).withMessage(`${field} is too long (max ${max} characters).`);

export const createCoverLetterRules = [
  body('title')
    .optional()
    .isString().withMessage('Title must be text.').bail()
    .trim()
    .isLength({ min: 1, max: 100 }).withMessage('Title must be 1 to 100 characters.'),
];

export const updateCoverLetterRules = [
  body('title')
    .optional()
    .isString().withMessage('Title must be text.').bail()
    .trim()
    .isLength({ min: 1, max: 100 }).withMessage('Title must be 1 to 100 characters.'),
  text('jobTitle', 100),
  text('companyName', 100),
  text('hiringManager', 80),
  text('jobDescription', 8000),
  text('experienceNotes', 3000),
  text('date', 40),
  text('body', 6000),
  text('closing', 40),
  body('tone').optional().isIn(TONES).withMessage('Unknown tone.'),
  body('resumeId')
    .optional()
    .custom((v) => v === null || v === '' || /^[a-f\d]{24}$/i.test(String(v)))
    .withMessage('Invalid resume id.'),
  body('sender').optional().isObject().withMessage('sender must be an object.'),
  text('sender.name', 80),
  text('sender.email', 120),
  text('sender.phone', 30),
  text('sender.location', 100),
];