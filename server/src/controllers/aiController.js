import Resume from '../models/Resume.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import {
  fixGrammar,
  improveBullets,
  reviewResume,
  suggestSkills,
  writeCoverLetter,
  writeProjectBullets,
  writeSummary,
} from '../services/aiService.js';

// OWNERSHIP CHECK: same pattern as the resume controller (id AND user)
async function loadOwnedResume(req) {
  const resume = await Resume.findOne({ _id: req.body.resumeId, user: req.user._id });
  if (!resume) throw new AppError('Resume not found.', 404);
  return resume.toObject();
}

const role = (req) => req.body.targetRole || '';

// POST /api/ai/summary
export const summary = asyncHandler(async (req, res) => {
  const resume = await loadOwnedResume(req);
  res.json({ success: true, summary: await writeSummary(resume, role(req)) });
});

// POST /api/ai/improve-bullets
export const bullets = asyncHandler(async (req, res) => {
  const { bullets: list, role: jobRole, company } = req.body;
  res.json({
    success: true,
    bullets: await improveBullets({ bullets: list, role: jobRole, company, targetRole: role(req) }),
  });
});

// POST /api/ai/project-bullets
export const projectBullets = asyncHandler(async (req, res) => {
  const { name, techStack, notes } = req.body;
  res.json({ success: true, bullets: await writeProjectBullets({ name, techStack, notes }) });
});

// POST /api/ai/skills
export const skills = asyncHandler(async (req, res) => {
  const resume = await loadOwnedResume(req);
  res.json({ success: true, groups: await suggestSkills(resume, role(req)) });
});

// POST /api/ai/grammar
export const grammar = asyncHandler(async (req, res) => {
  const result = await fixGrammar(req.body.text);
  res.json({ success: true, ...result });
});

// POST /api/ai/review
export const review = asyncHandler(async (req, res) => {
  const resume = await loadOwnedResume(req);
  res.json({ success: true, ...(await reviewResume(resume, role(req))) });
});

// POST /api/ai/cover-letter
export const coverLetter = asyncHandler(async (req, res) => {
  // The resume is optional, but if given it must belong to this user
  const resume = req.body.resumeId ? await loadOwnedResume(req) : null;
  const { jobTitle, companyName, jobDescription, experienceNotes, tone } = req.body;
  const body = await writeCoverLetter({ jobTitle, companyName, jobDescription, experienceNotes, tone, resume });
  res.json({ success: true, body });
});