import {
  Sparkles,
  Target,
  Mail,
  LayoutTemplate,
  Download,
  ShieldCheck,
  Layers,
  FileText,
  Pencil,
  Palette,
} from 'lucide-react';

export const navLinks = [
  { id: 'features', label: 'Features' },
  { id: 'templates', label: 'Templates' },
  { id: 'how-it-works', label: 'How it works' },
  { id: 'pricing', label: 'Pricing' },
];

// Defined at module level so the array identity is stable (used by useScrollSpy)
export const sectionIds = navLinks.map((l) => l.id);

export const features = [
  {
    icon: Sparkles,
    title: 'AI writing assistant',
    description:
      'Generate professional summaries, sharpen experience bullets and fix grammar with one click.',
  },
  {
    icon: Target,
    title: 'ATS resume analyzer',
    description:
      'Compare your resume with a job description, spot missing keywords and get an estimated match score.',
  },
  {
    icon: Mail,
    title: 'Cover letter generator',
    description:
      'Turn a job description and your experience into a tailored, fully editable cover letter.',
  },
  {
    icon: LayoutTemplate,
    title: '10+ polished templates',
    description:
      'From ATS-friendly to creative, switch templates instantly without retyping anything.',
  },
  {
    icon: Layers,
    title: 'Resumes, CVs and more',
    description:
      'Academic, research and professional CVs with customizable, reorderable sections.',
  },
  {
    icon: Download,
    title: 'One-click PDF export',
    description:
      'Download crisp, print-ready PDFs that match your live preview exactly.',
  },
  {
    icon: ShieldCheck,
    title: 'Private by design',
    description:
      'Your documents are tied to your account and only visible to you.',
  },
  {
    icon: FileText,
    title: 'Live preview',
    description:
      'See every change reflected in the document as you type, no refresh needed.',
  },
];

export const templates = [
  { id: 1, name: 'Chronological', tag: 'Classic', layout: 'classic', accent: '#7c3aed' },
  { id: 2, name: 'Functional', tag: 'Skills-first', layout: 'sidebar', accent: '#0891b2' },
  { id: 3, name: 'Combination', tag: 'Balanced', layout: 'banner', accent: '#4f46e5' },
  { id: 4, name: 'Modern Minimal', tag: 'Clean', layout: 'minimal', accent: '#0f172a' },
  { id: 5, name: 'Executive', tag: 'Leadership', layout: 'classic', accent: '#1e293b' },
  { id: 6, name: 'Creative', tag: 'Design', layout: 'banner', accent: '#db2777' },
  { id: 7, name: 'Student / Fresher', tag: 'Entry level', layout: 'sidebar', accent: '#16a34a' },
  { id: 8, name: 'Software Developer', tag: 'Tech', layout: 'sidebar', accent: '#6d28d9' },
  { id: 9, name: 'Academic CV', tag: 'Research', layout: 'minimal', accent: '#92400e' },
  { id: 10, name: 'ATS-Friendly', tag: 'Plain & safe', layout: 'classic', accent: '#334155' },
];

export const steps = [
  {
    icon: Pencil,
    title: 'Add your details',
    description:
      'Fill in your experience, education and skills, or let AI draft the wording for you.',
  },
  {
    icon: Palette,
    title: 'Pick a template',
    description:
      'Preview your document live in any template and switch styles in a click.',
  },
  {
    icon: Download,
    title: 'Analyze and download',
    description:
      'Check your ATS match against a job description, then export a polished PDF.',
  },
];

// NOTE: placeholder pricing for the portfolio demo
export const plans = [
  {
    name: 'Free',
    price: '₹0',
    period: 'forever',
    description: 'Everything you need to build your first resume.',
    features: ['1 resume', '3 basic templates', 'Live preview', 'PDF export'],
    cta: 'Get started',
    highlighted: false,
  },
  {
    name: 'Pro',
    price: '₹299',
    period: '/month',
    description: 'For active job seekers who want every advantage.',
    features: [
      'Unlimited documents',
      'All 10+ templates',
      'AI writing assistant',
      'ATS analyzer',
      'Cover letter generator',
    ],
    cta: 'Start with Pro',
    highlighted: true,
  },
  {
    name: 'Career+',
    price: '₹799',
    period: '/month',
    description: 'For professionals managing multiple applications.',
    features: [
      'Everything in Pro',
      'Multiple CV types',
      'Priority AI usage',
      'Document duplication',
      'Priority support',
    ],
    cta: 'Go Career+',
    highlighted: false,
  },
];

export const footerLinks = {
  Product: [
    { label: 'Features', href: '#features' },
    { label: 'Templates', href: '#templates' },
    { label: 'Pricing', href: '#pricing' },
  ],
  Resources: [
    { label: 'How it works', href: '#how-it-works' },
    { label: 'Resume tips', href: '#' },
    { label: 'ATS guide', href: '#' },
  ],
  Company: [
    { label: 'About', href: '#' },
    { label: 'Privacy', href: '#' },
    { label: 'Terms', href: '#' },
  ],
};