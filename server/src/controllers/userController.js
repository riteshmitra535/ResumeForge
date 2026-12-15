import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import generateToken from '../utils/generateToken.js';

// GET /api/users/profile
export const getProfile = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

// PUT /api/users/profile
export const updateProfile = asyncHandler(async (req, res) => {
  // Whitelist: only these fields may be changed (blocks mass-assignment attacks)
  const allowed = ['name', 'headline', 'phone', 'location'];
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) req.user[field] = req.body[field];
  });

  await req.user.save();
  res.json({ success: true, user: req.user });
});

// PUT /api/users/password
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword))) {
    throw new AppError('Current password is incorrect.', 400);
  }

  user.password = newPassword; // re-hashed by the pre-save hook, which also sets passwordChangedAt
  await user.save();

  // Older tokens (other devices, stolen tokens) stop working. This device gets a new one.
  res.json({
    success: true,
    message: 'Password updated successfully.',
    token: generateToken(user._id),
  });
});