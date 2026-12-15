// Data only (no JSX). `layout` picks the engine, `theme` tweaks it,
// `thumb` picks the gallery thumbnail drawn by TemplateThumbnail.
export const TEMPLATES = [
  {
    id: 'chronological', name: 'Chronological', tag: 'Classic',
    layout: 'single', thumb: 'classic', accent: '#7c3aed',
    theme: { font: 'font-sans', heading: 'rule', align: 'left', pin: [] },
  },
  {
    id: 'functional', name: 'Functional', tag: 'Skills-first',
    layout: 'single', thumb: 'classic', accent: '#0891b2',
    theme: {
      font: 'font-sans', heading: 'bar', align: 'left',
      pin: ['skills', 'achievements'], skillStyle: 'chips',
    },
  },
  {
    id: 'combination', name: 'Combination', tag: 'Balanced',
    layout: 'banner', thumb: 'banner', accent: '#4f46e5',
    theme: { font: 'font-sans', heading: 'accent', pin: ['summary', 'skills'] },
  },
  {
    id: 'modern-minimal', name: 'Modern Minimal', tag: 'Clean',
    layout: 'single', thumb: 'minimal', accent: '#0f172a',
    theme: { font: 'font-sans', heading: 'minimal', align: 'center', pin: [] },
  },
  {
    id: 'executive', name: 'Executive', tag: 'Leadership',
    layout: 'single', thumb: 'classic', accent: '#1e293b',
    theme: { font: 'font-serif', heading: 'rule', align: 'center', headerRule: true, pin: [] },
  },
  {
    id: 'creative', name: 'Creative', tag: 'Design',
    layout: 'banner', thumb: 'banner', accent: '#db2777',
    theme: { font: 'font-sans', heading: 'bar', skillStyle: 'chips', pin: [] },
  },
  {
    id: 'student', name: 'Student / Fresher', tag: 'Entry level',
    layout: 'sidebar', thumb: 'sidebar', accent: '#16a34a',
    theme: {
      font: 'font-sans', heading: 'rule', sidebarBg: '#f0fdf4', sidebarDark: false,
      pin: ['summary', 'education', 'projects'],
    },
  },
  {
    id: 'developer', name: 'Software Developer', tag: 'Tech',
    layout: 'sidebar', thumb: 'sidebar', accent: '#6d28d9',
    theme: {
      font: 'font-sans', heading: 'accent', sidebarBg: '#1e1b4b', sidebarDark: true,
      pin: ['summary', 'projects'],
    },
  },
  {
    id: 'academic', name: 'Academic CV', tag: 'Research',
    layout: 'single', thumb: 'minimal', accent: '#92400e',
    theme: {
      font: 'font-serif', heading: 'rule', align: 'left', headerRule: true,
      pin: ['education'],
      titles: { projects: 'Research & Projects', achievements: 'Honors & Awards' },
    },
  },
  {
    id: 'ats', name: 'ATS-Friendly', tag: 'Plain & safe',
    layout: 'single', thumb: 'classic', accent: '#111827',
    theme: { font: 'font-sans', heading: 'plain', align: 'left', pin: [] },
  },
];

export const getTemplate = (id) => TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];