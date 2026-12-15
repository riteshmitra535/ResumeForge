import CoverLetter from '../models/CoverLetter.js';
import Resume from '../models/Resume.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { renderCoverLetterPdf } from '../services/pdfService.js';

const MAX_PER_USER = 25;

// Whitelist: the client may change ONLY these fields
const EDITABLE = [
  'title', 'jobTitle', 'companyName', 'hiringManager', 'jobDescription', 'experienceNotes',
  'resumeId', 'tone', 'sender', 'date', 'body', 'closing',
];

// OWNERSHIP CHECK: id AND user
async function findOwned(id, userId) {
  const letter = await CoverLetter.findOne({ _id: id, user: userId });
  if (!letter) throw new AppError('Cover letter not found.', 404);
  return letter;
}

async function assertUnderLimit(userId) {
  const count = await CoverLetter.countDocuments({ user: userId });
  if (count >= MAX_PER_USER) {
    throw new AppError(`You can keep up to ${MAX_PER_USER} cover letters. Delete one to make room.`, 403);
  }
}

const today = () =>
  new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

// GET /api/cover-letters
export const listCoverLetters = asyncHandler(async (req, res) => {
  const coverLetters = await CoverLetter.find({ user: req.user._id })
    .select('title jobTitle companyName createdAt updatedAt')
    .sort({ updatedAt: -1 });
  res.json({ success: true, count: coverLetters.length, coverLetters });
});

// POST /api/cover-letters
export const createCoverLetter = asyncHandler(async (req, res) => {
  const { user } = req;
  await assertUnderLimit(user._id);
  const coverLetter = await CoverLetter.create({
    user: user._id,
    title: req.body.title || 'Untitled cover letter',
    date: today(),
    sender: { name: user.name, email: user.email, phone: user.phone, location: user.location },
  });
  res.status(201).json({ success: true, coverLetter });
});

// GET /api/cover-letters/:id
export const getCoverLetter = asyncHandler(async (req, res) => {
  res.json({ success: true, coverLetter: await findOwned(req.params.id, req.user._id) });
});

// PUT /api/cover-letters/:id
export const updateCoverLetter = asyncHandler(async (req, res) => {
  const letter = await findOwned(req.params.id, req.user._id);
  const data = { ...req.body };
  if (data.resumeId === '') data.resumeId = null;

  // A linked resume must belong to the same user
  if (data.resumeId) {
    const owned = await Resume.exists({ _id: data.resumeId, user: req.user._id });
    if (!owned) throw new AppError('Resume not found.', 404);
  }

  EDITABLE.forEach((field) => {
    if (data[field] !== undefined) letter.set(field, data[field]);
  });
  await letter.save();
  res.json({ success: true, coverLetter: letter });
});

// DELETE /api/cover-letters/:id
export const deleteCoverLetter = asyncHandler(async (req, res) => {
  const result = await CoverLetter.deleteOne({ _id: req.params.id, user: req.user._id });
  if (result.deletedCount === 0) throw new AppError('Cover letter not found.', 404);
  res.json({ success: true, message: 'Cover letter deleted.' });
});

// POST /api/cover-letters/:id/duplicate
export const duplicateCoverLetter = asyncHandler(async (req, res) => {
  const source = await findOwned(req.params.id, req.user._id);
  await assertUnderLimit(req.user._id);

  const copy = source.toObject();
  delete copy._id;
  delete copy.createdAt;
  delete copy.updatedAt;
  delete copy.__v;
  copy.title = `${source.title} (copy)`.slice(0, 100);

  res.status(201).json({ success: true, coverLetter: await CoverLetter.create(copy) });
});

// GET /api/cover-letters/:id/pdf
export const downloadCoverLetterPdf = asyncHandler(async (req, res) => {
  const letter = await findOwned(req.params.id, req.user._id);
  const pdf = await renderCoverLetterPdf(letter.toObject());

  const base =
    (letter.title || '').replace(/[^A-Za-z0-9 _-]+/g, '').trim().replace(/\s+/g, '-').slice(0, 60) ||
    'cover-letter';

  res.set({
    'Content-Type': 'application/pdf',
    'Content-Disposition': `attachment; filename="${base}.pdf"`,
    'Content-Length': pdf.length,
    'Cache-Control': 'no-store',
  });
  res.send(pdf);
});