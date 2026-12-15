export const SECTION_TITLES = {
  summary: 'Summary',
  experience: 'Experience',
  education: 'Education',
  skills: 'Skills',
  projects: 'Projects',
  certifications: 'Certifications',
  achievements: 'Achievements',
  languages: 'Languages',
};

export const titleFor = (key, theme) => theme.titles?.[key] ?? SECTION_TITLES[key];

// True if any value (string, or array of strings) has visible text
export const has = (...values) =>
  values.some((v) =>
    Array.isArray(v) ? v.some((x) => String(x ?? '').trim()) : String(v ?? '').trim() !== ''
  );

export const dateRange = (start, end, current) =>
  [start, current ? 'Present' : end].filter(Boolean).join(' – ');

// Only http(s) links are allowed to become clickable
export const safeUrl = (url) => (/^https?:\/\/\S+$/i.test(url || '') ? url : '');
export const prettyUrl = (url) => (url || '').replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');

// Which entries of each section are worth showing (skips blank placeholders)
const KEEP = {
  experience: (i) => has(i.role, i.company),
  education: (i) => has(i.school, i.degree, i.field),
  skills: (s) => has(s.category, s.items),
  projects: (p) => has(p.name),
  certifications: (c) => has(c.name),
  achievements: (a) => has(a.text),
  languages: (l) => has(l.name),
};

// Returns the section's displayable content, or null if there is nothing to show
export function getContent(key, resume) {
  if (key === 'summary') return resume.summary.trim() || null;
  const list = (resume[key] || []).filter(KEEP[key]);
  return list.length ? list : null;
}

// User's order wins. `pin` sections move to the front, but only if the user kept them.
export function orderSections(order, pin = []) {
  const pinned = pin.filter((k) => order.includes(k));
  return [...pinned, ...order.filter((k) => !pinned.includes(k))];
}

export function contactParts(personal) {
  const parts = [personal.email, personal.phone, personal.location]
    .filter(Boolean)
    .map((text) => ({ text }));
  personal.links
    .filter((l) => has(l.label, l.url))
    .forEach((l) => parts.push({ text: l.label || prettyUrl(l.url), url: l.url }));
  return parts;
}