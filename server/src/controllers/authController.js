import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import generateToken from '../utils/generateToken.js';

// POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const exists = await User.findOne({ email });
  if (exists) throw new AppError('An account with this email already exists.', 409);

  const user = await User.create({ name, email, password }); // password hashed in pre-save hook
  res.status(201).json({ success: true, token: generateToken(user._id), user });
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // password has select:false, so we must ask for it explicitly
  const user = await User.findOne({ email }).select('+password');

  // Same message for "no such user" and "wrong password" so attackers can't probe emails
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password.', 401);
  }

  res.json({ success: true, token: generateToken(user._id), user });
});

// GET /api/auth/me   (protected)
export const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});