import { body, param } from 'express-validator';
import { SECTION_KEYS } from '../models/Resume.js';
import { TEMPLATE_IDS } from '../config/templates.js';

export const idRule = [param('id').isMongoId().withMessage('Invalid resume id.')];

export const createResumeRules = [
  body('title')
    .optional()
    .isString().withMessage('Title must be text.').bail()
    .trim()
    .isLength({ min: 1, max: 100 }).withMessage('Title must be 1 to 100 characters.'),
];

const listFields = [
  'experience',
  'education',
  'skills',
  'projects',
  'certifications',
  'achievements',
  'languages',
];

export const updateResumeRules = [
  body('title')
    .optional()
    .isString().withMessage('Title must be text.').bail()
    .trim()
    .isLength({ min: 1, max: 100 }).withMessage('Title must be 1 to 100 characters.'),
  body('templateId')
    .optional()
    .isString().withMessage('templateId must be text.').bail()
    .isIn(TEMPLATE_IDS).withMessage('Unknown template.'),
  body('personal').optional().isObject().withMessage('personal must be an object.'),
  body('summary')
    .optional()
    .isString().withMessage('Summary must be text.').bail()
    .isLength({ max: 1500 }).withMessage('Summary must be at most 1500 characters.'),
  body('sectionOrder')
    .optional()
    .isArray({ max: SECTION_KEYS.length }).withMessage('sectionOrder must be a list.')
    .bail()
    .custom((arr) => arr.every((k) => SECTION_KEYS.includes(k)) && new Set(arr).size === arr.length)
    .withMessage('sectionOrder has an unknown or repeated section.'),
  ...listFields.map((field) =>
    body(field).optional().isArray({ max: 50 }).withMessage(`${field} must be a list.`)
  ),
];