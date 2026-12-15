import { body } from 'express-validator';
import { passwordRule } from './authValidators.js';

const optionalText = (field, max) =>
  body(field)
    .optional()
    .isString().withMessage(`${field} must be text.`).bail()
    .trim()
    .isLength({ max }).withMessage(`${field} must be at most ${max} characters.`);

export const updateProfileRules = [
  body('name')
    .optional()
    .isString().withMessage('Name must be text.').bail()
    .trim()
    .isLength({ min: 2, max: 60 }).withMessage('Name must be 2 to 60 characters.'),
  optionalText('headline', 100),
  optionalText('phone', 20),
  optionalText('location', 100),
];

export const changePasswordRules = [
  body('currentPassword')
    .isString().withMessage('Current password is required.').bail()
    .notEmpty().withMessage('Current password is required.'),
  passwordRule('newPassword'),
  body('newPassword').custom((value, { req }) => {
    if (value === req.body.currentPassword) {
      throw new Error('New password must be different from the current one.');
    }
    return true;
  }),
];