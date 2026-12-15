import mongoose from 'mongoose';

const { Schema } = mongoose;

export const TONES = ['professional', 'enthusiastic', 'concise'];

const text = (max) => ({
  type: String,
  trim: true,
  maxlength: [max, `Text is too long (max ${max} characters).`],
  default: '',
});

const coverLetterSchema = new Schema(
  {
    // Ownership: every query in the controller filters by this field
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: {
      type: String,
      trim: true,
      required: [true, 'Title is required'],
      maxlength: [100, 'Title must be at most 100 characters'],
      default: 'Untitled cover letter',
    },
    jobTitle: text(100),
    companyName: text(100),
    hiringManager: text(80),
    jobDescription: text(8000),
    experienceNotes: text(3000),
    // Optional resume to draw facts from. Ownership is checked in the controller.
    resumeId: { type: Schema.Types.ObjectId, ref: 'Resume', default: null },
    tone: { type: String, enum: TONES, default: 'professional' },
    sender: {
      name: text(80),
      email: text(120),
      phone: text(30),
      location: text(100),
    },
    date: text(40),
    body: text(6000),
    closing: { ...text(40), default: 'Sincerely,' },
  },
  { timestamps: true }
);

coverLetterSchema.index({ user: 1, updatedAt: -1 });

export default mongoose.model('CoverLetter', coverLetterSchema);