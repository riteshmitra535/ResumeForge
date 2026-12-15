import Resume from '../models/Resume.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import cleanStrings from '../utils/cleanStrings.js';
import { renderResumePdf } from '../services/pdfService.js';

const MAX_RESUMES_PER_USER = 25;

// Whitelist: the client may change ONLY these fields (stops mass-assignment,
// e.g. someone sending {"user": "<another id>"}).
const EDITABLE_FIELDS = [
  'title',
  'templateId',
  'personal',
  'summary',
  'sectionOrder',
  'experience',
  'education',
  'skills',
  'projects',
  'certifications',
  'achievements',
  'languages',
];

// OWNERSHIP CHECK: the query needs BOTH the resume id AND the logged-in user's id.
// Someone else's resume looks exactly like a missing one (404).
async function findOwned(id, userId) {
  const resume = await Resume.findOne({ _id: id, user: userId });
  if (!resume) throw new AppError('Resume not found.', 404);
  return resume;
}

async function assertUnderLimit(userId) {
  const count = await Resume.countDocuments({ user: userId });
  if (count >= MAX_RESUMES_PER_USER) {
    throw new AppError(
      `You can keep up to ${MAX_RESUMES_PER_USER} resumes. Delete one to make room.`,
      403
    );
  }
}

// GET /api/resumes
export const listResumes = asyncHandler(async (req, res) => {
  const resumes = await Resume.find({ user: req.user._id })
    .select('title templateId createdAt updatedAt personal.fullName personal.headline')
    .sort({ updatedAt: -1 });
  res.json({ success: true, count: resumes.length, resumes });
});

// POST /api/resumes
export const createResume = asyncHandler(async (req, res) => {
  const { user } = req;
  await assertUnderLimit(user._id);

  const resume = await Resume.create({
    user: user._id,
    title: req.body.title || 'Untitled resume',
    // Pre-fill personal details from the account profile
    personal: {
      fullName: user.name,
      headline: user.headline,
      email: user.email,
      phone: user.phone,
      location: user.location,
    },
  });
  res.status(201).json({ success: true, resume });
});

// GET /api/resumes/:id
export const getResume = asyncHandler(async (req, res) => {
  const resume = await findOwned(req.params.id, req.user._id);
  res.json({ success: true, resume });
});

// PUT /api/resumes/:id
export const updateResume = asyncHandler(async (req, res) => {
  const resume = await findOwned(req.params.id, req.user._id);
  const data = cleanStrings(req.body);

  EDITABLE_FIELDS.forEach((field) => {
    if (data[field] !== undefined) resume.set(field, data[field]);
  });

  await resume.save(); // runs the schema validators
  res.json({ success: true, resume });
});

// DELETE /api/resumes/:id
export const deleteResume = asyncHandler(async (req, res) => {
  const result = await Resume.deleteOne({ _id: req.params.id, user: req.user._id });
  if (result.deletedCount === 0) throw new AppError('Resume not found.', 404);
  res.json({ success: true, message: 'Resume deleted.' });
});

// POST /api/resumes/:id/duplicate
export const duplicateResume = asyncHandler(async (req, res) => {
  const source = await findOwned(req.params.id, req.user._id);
  await assertUnderLimit(req.user._id);

  const copy = source.toObject();
  delete copy._id;
  delete copy.createdAt;
  delete copy.updatedAt;
  delete copy.__v;
  copy.title = `${source.title} (copy)`.slice(0, 100);

  const created = await Resume.create(copy);
  res.status(201).json({ success: true, resume: created });
});

// GET /api/resumes/:id/pdf
export const downloadResumePdf = asyncHandler(async (req, res) => {
  // Ownership is checked here, before anything is rendered
  const resume = await findOwned(req.params.id, req.user._id);
  const pdf = await renderResumePdf(resume.toObject());

  // Header-safe filename: letters, digits, spaces, dashes, underscores only
  const base =
    (resume.title || '')
      .replace(/[^A-Za-z0-9 _-]+/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .slice(0, 60) || 'resume';

  res.set({
    'Content-Type': 'application/pdf',
    'Content-Disposition': `attachment; filename="${base}.pdf"`,
    'Content-Length': pdf.length,
    'Cache-Control': 'no-store',
  });
  res.send(pdf);
});