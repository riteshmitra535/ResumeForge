import Resume from '../models/Resume.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { analyzeResume } from '../services/atsService.js';

// POST /api/ats/analyze
export const analyze = asyncHandler(async (req, res) => {
  // OWNERSHIP CHECK: id AND user
  const resume = await Resume.findOne({ _id: req.body.resumeId, user: req.user._id });
  if (!resume) throw new AppError('Resume not found.', 404);

  const analysis = analyzeResume(resume.toObject(), req.body.jobDescription || '');
  res.json({ success: true, analysis });
});