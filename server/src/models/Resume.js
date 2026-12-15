import mongoose from 'mongoose';

const { Schema } = mongoose;

export const SECTION_KEYS = [
  'summary',
  'experience',
  'education',
  'skills',
  'projects',
  'certifications',
  'achievements',
  'languages',
];
const DEFAULT_ORDER = ['summary', 'experience', 'education', 'skills', 'projects'];

// ---- small schema helpers -------------------------------------------------
const text = (max) => ({
  type: String,
  trim: true,
  maxlength: [max, `Text is too long (max ${max} characters).`],
  default: '',
});

// Empty is fine. Otherwise it must start with http:// or https://
const url = () => ({
  type: String,
  trim: true,
  maxlength: [300, 'Link is too long.'],
  default: '',
  validate: {
    validator: (v) => !v || /^https?:\/\/\S+$/i.test(v),
    message: 'Links must start with http:// or https://',
  },
});

const maxItems = (n) => ({
  validator: (arr) => arr.length <= n,
  message: `Too many entries (max ${n}).`,
});

const stringList = (maxEach, maxCount) => ({
  type: [{ type: String, trim: true, maxlength: [maxEach, `Each item must be at most ${maxEach} characters.`] }],
  validate: maxItems(maxCount),
});

// ---- sub-documents (each item gets its own _id automatically) -------------
const linkSchema = new Schema({ label: text(40), url: url() });

const personalSchema = new Schema(
  {
    fullName: text(80),
    headline: text(100),
    email: text(120),
    phone: text(30),
    location: text(100),
    links: { type: [linkSchema], validate: maxItems(10) },
  },
  { _id: false }
);

const experienceSchema = new Schema({
  role: text(100),
  company: text(100),
  location: text(100),
  startDate: text(30),
  endDate: text(30),
  current: { type: Boolean, default: false },
  bullets: stringList(500, 20),
});

const educationSchema = new Schema({
  school: text(120),
  degree: text(100),
  field: text(100),
  location: text(100),
  startDate: text(30),
  endDate: text(30),
  grade: text(40),
});

const skillGroupSchema = new Schema({
  category: text(60),
  items: stringList(60, 40),
});

const projectSchema = new Schema({
  name: text(100),
  link: url(),
  techStack: text(200),
  bullets: stringList(500, 20),
});

const certificationSchema = new Schema({
  name: text(120),
  issuer: text(100),
  date: text(30),
  link: url(),
});

const achievementSchema = new Schema({ text: text(300) });

const languageSchema = new Schema({ name: text(50), level: text(40) });

// ---- the resume itself ----------------------------------------------------
const resumeSchema = new Schema(
  {
    // Ownership: every query in the controller filters by this field
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: {
      type: String,
      trim: true,
      required: [true, 'Title is required'],
      maxlength: [100, 'Title must be at most 100 characters'],
      default: 'Untitled resume',
    },
    templateId: { type: String, trim: true, maxlength: 40, default: 'chronological' },
    personal: { type: personalSchema, default: () => ({}) },
    summary: text(1500),
    sectionOrder: {
      type: [{ type: String, enum: { values: SECTION_KEYS, message: 'Unknown section: {VALUE}' } }],
      default: DEFAULT_ORDER,
    },
    experience: { type: [experienceSchema], validate: maxItems(30) },
    education: { type: [educationSchema], validate: maxItems(20) },
    skills: { type: [skillGroupSchema], validate: maxItems(20) },
    projects: { type: [projectSchema], validate: maxItems(30) },
    certifications: { type: [certificationSchema], validate: maxItems(30) },
    achievements: { type: [achievementSchema], validate: maxItems(30) },
    languages: { type: [languageSchema], validate: maxItems(20) },
  },
  { timestamps: true }
);

// Dashboard query: "my resumes, newest first"
resumeSchema.index({ user: 1, updatedAt: -1 });

export default mongoose.model('Resume', resumeSchema);