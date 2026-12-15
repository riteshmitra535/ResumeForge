import { body } from 'express-validator';

// .isString() first blocks object payloads like {"email": {"$ne": null}}
// (a NoSQL injection attempt) before they reach MongoDB.
export const emailRule = () =>
  body('email')
    .isString().withMessage('Email is required.').bail()
    .trim()
    .toLowerCase()
    .isEmail().withMessage('Enter a valid email address.');

// bcrypt only uses the first 72 bytes, hence the max length.
export const passwordRule = (field = 'password') =>
  body(field)
    .isString().withMessage('Password is required.').bail()
    .isLength({ min: 8, max: 72 }).withMessage('Password must be 8 to 72 characters.')
    .matches(/[A-Za-z]/).withMessage('Password must contain at least one letter.')
    .matches(/\d/).withMessage('Password must contain at least one number.');

export const registerRules = [
  body('name')
    .isString().withMessage('Name is required.').bail()
    .trim()
    .isLength({ min: 2, max: 60 }).withMessage('Name must be 2 to 60 characters.'),
  emailRule(),
  passwordRule(),
];

export const loginRules = [
  emailRule(),
  body('password').isString().withMessage('Password is required.').bail().notEmpty().withMessage('Password is required.'),
];