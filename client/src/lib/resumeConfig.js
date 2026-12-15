import {
  AlignLeft,
  Award,
  Briefcase,
  GraduationCap,
  Languages,
  Rocket,
  Trophy,
  Wrench,
} from 'lucide-react';

// Section keys in the order we offer them. Must match SECTION_KEYS on the server.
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

// New items get a client-made id that is a valid MongoDB ObjectId (24 hex chars),
// so React has a stable key right away and the server accepts it as _id.
export const newId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join('');

/*
 * One config object describes each section: its label, how to create an empty
 * item, how to title an item in the editor, and which fields to show.
 * Field types: text (default), textarea, checkbox, lines (one per line),
 * tags (comma separated). `wide` makes a field span both columns.
 * "links" is not a section: it lives inside personal details.
 */
export const SECTION_META = {
  summary: { label: 'Professional summary', icon: AlignLeft, kind: 'text' },

  experience: {
    label: 'Work experience',
    icon: Briefcase,
    kind: 'list',
    itemName: 'position',
    newItem: () => ({
      role: '', company: '', location: '', startDate: '', endDate: '', current: false, bullets: [],
    }),
    itemTitle: (i) => [i.role, i.company].filter(Boolean).join(' at '),
    fields: [
      { name: 'role', label: 'Job title', placeholder: 'Web Development Intern' },
      { name: 'company', label: 'Company' },
      { name: 'location', label: 'Location' },
      { name: 'startDate', label: 'Start date', placeholder: 'Jan 2025' },
      { name: 'endDate', label: 'End date', placeholder: 'Jun 2025' },
      { name: 'current', label: 'I currently work here', type: 'checkbox', wide: true },
      { name: 'bullets', label: 'What you did (one point per line)', type: 'lines', wide: true,
        placeholder: 'Built REST APIs with Express and MongoDB...' },
    ],
  },

  education: {
    label: 'Education',
    icon: GraduationCap,
    kind: 'list',
    itemName: 'entry',
    newItem: () => ({ school: '', degree: '', field: '', location: '', startDate: '', endDate: '', grade: '' }),
    itemTitle: (i) => [i.degree, i.school].filter(Boolean).join(', '),
    fields: [
      { name: 'school', label: 'School / university', wide: true },
      { name: 'degree', label: 'Degree', placeholder: 'B.Tech' },
      { name: 'field', label: 'Field of study', placeholder: 'Computer Science' },
      { name: 'location', label: 'Location' },
      { name: 'grade', label: 'Grade / CGPA' },
      { name: 'startDate', label: 'Start date', placeholder: '2023' },
      { name: 'endDate', label: 'End date', placeholder: '2027' },
    ],
  },

  skills: {
    label: 'Technical skills',
    icon: Wrench,
    kind: 'list',
    itemName: 'group',
    newItem: () => ({ category: '', items: [] }),
    itemTitle: (i) => i.category,
    fields: [
      { name: 'category', label: 'Category', placeholder: 'Languages', wide: true },
      { name: 'items', label: 'Skills (comma separated)', type: 'tags', wide: true,
        placeholder: 'JavaScript, Python, SQL' },
    ],
  },

  projects: {
    label: 'Projects',
    icon: Rocket,
    kind: 'list',
    itemName: 'project',
    newItem: () => ({ name: '', link: '', techStack: '', bullets: [] }),
    itemTitle: (i) => i.name,
    fields: [
      { name: 'name', label: 'Project name' },
      { name: 'link', label: 'Link', placeholder: 'https://github.com/you/project' },
      { name: 'techStack', label: 'Tech stack', placeholder: 'React, Node.js, MongoDB', wide: true },
      { name: 'bullets', label: 'Description (one point per line)', type: 'lines', wide: true },
    ],
  },

  certifications: {
    label: 'Certifications',
    icon: Award,
    kind: 'list',
    itemName: 'certification',
    newItem: () => ({ name: '', issuer: '', date: '', link: '' }),
    itemTitle: (i) => i.name,
    fields: [
      { name: 'name', label: 'Certification', wide: true },
      { name: 'issuer', label: 'Issued by' },
      { name: 'date', label: 'Date', placeholder: 'Mar 2026' },
      { name: 'link', label: 'Credential link', placeholder: 'https://...', wide: true },
    ],
  },

  achievements: {
    label: 'Achievements',
    icon: Trophy,
    kind: 'list',
    itemName: 'achievement',
    newItem: () => ({ text: '' }),
    itemTitle: (i) => i.text.slice(0, 40),
    fields: [{ name: 'text', label: 'Achievement', type: 'textarea', wide: true }],
  },

  languages: {
    label: 'Languages',
    icon: Languages,
    kind: 'list',
    itemName: 'language',
    newItem: () => ({ name: '', level: '' }),
    itemTitle: (i) => i.name,
    fields: [
      { name: 'name', label: 'Language' },
      { name: 'level', label: 'Level', placeholder: 'Fluent' },
    ],
  },

  links: {
    kind: 'list',
    itemName: 'link',
    newItem: () => ({ label: '', url: '' }),
    itemTitle: (i) => i.label || i.url,
    fields: [
      { name: 'label', label: 'Label', placeholder: 'GitHub' },
      { name: 'url', label: 'URL', placeholder: 'https://github.com/you' },
    ],
  },
};

// Lists normally live at resume[key]; links live at resume.personal.links
export const readList = (resume, key) => (key === 'links' ? resume.personal.links : resume[key]);

export const writeList = (resume, key, list) =>
  key === 'links'
    ? { ...resume, personal: { ...resume.personal, links: list } }
    : { ...resume, [key]: list };

// Swap an element with its neighbour (dir = -1 up, +1 down). Returns a new array.
export function moveInList(list, index, dir) {
  const target = index + dir;
  if (index < 0 || target < 0 || target >= list.length) return list;
  const next = [...list];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

const EDITABLE = [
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

// Only send fields the server accepts
export function toPayload(resume) {
  const payload = {};
  EDITABLE.forEach((key) => {
    payload[key] = resume[key];
  });
  payload.title = (resume.title || '').trim() || 'Untitled resume';
  return payload;
}