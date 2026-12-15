import { TEMPLATE_LAYOUT } from '../config/templates.js';

export const DISCLAIMER =
  "This is an estimated, heuristic score based on keyword overlap and common formatting rules. It is not how any particular employer's ATS scores resumes, and it does not guarantee that your resume will pass one.";

// ---- word lists -------------------------------------------------------------------
const STOPWORDS = new Set(
  (
    'a about above after again all also am an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further had has have having he her here hers him his how if in into is it its just me more most my no nor not of off on once only or other our out over own same she should so some such than that the their them then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your ' +
    'able across among around etc per via within without using use used ' +
    'experience experiences work working works team teams role roles job position candidate candidates ability abilities strong excellent good great years year plus including include includes required requirements requirement preferred responsibilities responsibility skills skill knowledge understanding looking join company opportunity opportunities ensure support help new related relevant various well best'
  ).split(/\s+/)
);

// Skills we always treat as keywords when they appear (even once)
const TECH_TERMS = new Set([
  'javascript', 'typescript', 'python', 'java', 'c', 'c++', 'c#', 'go', 'rust', 'php', 'ruby', 'swift', 'kotlin',
  'sql', 'nosql', 'html', 'css', 'sass', 'react', 'react native', 'redux', 'next.js', 'vue', 'angular', 'svelte',
  'node.js', 'express', 'nestjs', 'django', 'flask', 'fastapi', 'spring', 'spring boot', 'asp.net',
  'mongodb', 'postgresql', 'mysql', 'redis', 'firebase', 'graphql', 'rest', 'api', 'microservices',
  'docker', 'kubernetes', 'aws', 'azure', 'gcp', 'ci/cd', 'jenkins', 'github actions', 'git', 'github', 'gitlab',
  'linux', 'bash', 'terraform', 'ansible', 'agile', 'scrum', 'jira', 'tdd', 'jest', 'cypress', 'selenium',
  'junit', 'pytest', 'tailwind', 'bootstrap', 'figma', 'webpack', 'vite', 'jwt', 'oauth', 'websocket',
  'machine learning', 'deep learning', 'nlp', 'pandas', 'numpy', 'tensorflow', 'pytorch', 'scikit learn',
  'data analysis', 'power bi', 'tableau', 'excel', 'etl', 'spark', 'hadoop', 'kafka', 'rabbitmq', 'nginx',
  'devops', 'mvc', 'oop', 'data structures', 'algorithms', 'unit testing', 'responsive design',
  'communication', 'leadership', 'collaboration', 'problem solving', 'mentoring',
]);

// Different spellings of the same thing, mapped to one name
const ALIASES = {
  nodejs: 'node.js', node: 'node.js', 'react.js': 'react', reactjs: 'react', vuejs: 'vue', 'vue.js': 'vue',
  nextjs: 'next.js', expressjs: 'express', 'express.js': 'express', js: 'javascript', ts: 'typescript',
  golang: 'go', postgres: 'postgresql', k8s: 'kubernetes', mongo: 'mongodb', restful: 'rest', apis: 'api',
  tailwindcss: 'tailwind', cicd: 'ci/cd', websockets: 'websocket', 'c-sharp': 'c#',
};

const ACTION_VERBS = [
  'achieve', 'analyze', 'analyse', 'architect', 'assist', 'automate', 'build', 'collaborate', 'conduct',
  'configure', 'contribute', 'coordinate', 'craft', 'create', 'debug', 'deliver', 'deploy', 'design', 'develop',
  'drive', 'enhance', 'establish', 'evaluate', 'execute', 'facilitate', 'generate', 'guide', 'handle', 'identify',
  'implement', 'improve', 'increase', 'initiate', 'integrate', 'introduce', 'launch', 'lead', 'leverage',
  'maintain', 'manage', 'mentor', 'migrate', 'monitor', 'negotiate', 'optimize', 'organize', 'own',
  'participate', 'plan', 'prepare', 'present', 'produce', 'publish', 'reduce', 'refactor', 'research', 'resolve',
  'review', 'scale', 'secure', 'simplify', 'spearhead', 'streamline', 'support', 'test', 'train', 'transform',
  'troubleshoot', 'update', 'utilize', 'write',
  // irregular past tense
  'built', 'led', 'wrote', 'ran', 'drove', 'won', 'made', 'held', 'taught', 'grew',
];

// ---- text processing ----------------------------------------------------------------
const TOKEN_RE = /[a-z0-9][a-z0-9+#]*(?:[./][a-z0-9+#]+)*/g;
// Commas, line breaks, brackets and sentence ends break phrases apart
const SEGMENT_RE = /[,;:|•·\n\r()[\]{}]|[.!?]\s+/;

const canonical = (t) => ALIASES[t] ?? t;
const isStop = (t) =>
  STOPWORDS.has(t) || /^\d[\d+]*$/.test(t) || (t.length === 1 && t !== 'c');

// Very light stemming so "developed" and "developing" match. Not linguistically perfect.
function stem(word) {
  if (word.length <= 3 || /[0-9#+./]/.test(word)) return word;
  let s = word;
  if (/(sses|xes|zes|ches|shes)$/.test(s)) s = s.slice(0, -2);
  else if (/ies$/.test(s) && s.length > 4) s = `${s.slice(0, -3)}y`;
  else if (/ing$/.test(s) && s.length > 6) s = s.slice(0, -3);
  else if (/ed$/.test(s) && s.length > 5) s = s.slice(0, -2);
  else if (!/ss$/.test(s) && /s$/.test(s)) s = s.slice(0, -1);
  if (s.length > 4 && s.endsWith('e')) s = s.slice(0, -1);
  return s;
}

// Skills from the dictionary are compared as-is; other words are compared by stem
const keyFor = (c) => (TECH_TERMS.has(c) ? c : stem(c));

const ACTION_STEMS = new Set(ACTION_VERBS.map(stem));

function bump(map, key, display) {
  const entry = map.get(key);
  if (entry) entry.count += 1;
  else map.set(key, { count: 1, display });
}

// Counts single words and two-word phrases. Returns Maps: key -> { count, display }
export function analyzeText(text) {
  const uni = new Map();
  const bi = new Map();
  for (const segment of String(text).toLowerCase().split(SEGMENT_RE)) {
    const tokens = (segment.replace(/-/g, ' ').match(TOKEN_RE) || []).map(canonical);
    for (let i = 0; i < tokens.length; i += 1) {
      const c = tokens[i];
      if (isStop(c)) continue;
      bump(uni, keyFor(c), c);
      const next = tokens[i + 1];
      if (next !== undefined && !isStop(next)) {
        bump(bi, `${keyFor(c)} ${keyFor(next)}`, `${c} ${next}`);
      }
    }
  }
  return { uni, bi };
}

// ---- keywords from a job description -------------------------------------------------
const importanceOf = (weight) => (weight >= 4 ? 'high' : weight >= 3 ? 'medium' : 'low');

export function extractKeywords(jobDescription) {
  const { uni, bi } = analyzeText(jobDescription);
  const dictionary = [];
  const frequent = [];

  const consider = (map, phrase) => {
    for (const [key, v] of map) {
      const known = TECH_TERMS.has(v.display);
      if (!known && v.count < (phrase ? 2 : 3)) continue;
      const weight = (known ? 2 : 0) + Math.min(v.count, 3);
      const item = { key, term: v.display, count: v.count, phrase, weight, importance: importanceOf(weight) };
      (known ? dictionary : frequent).push(item);
    }
  };
  consider(uni, false);
  consider(bi, true);

  const byWeight = (a, b) => b.weight - a.weight || b.count - a.count || a.term.localeCompare(b.term);
  // Words that merely repeat in the posting are noisy, so keep only the top few
  return [...dictionary, ...frequent.sort(byWeight).slice(0, 8)].sort(byWeight).slice(0, 30);
}

// ---- resume as the ATS would read it ---------------------------------------------------
const clean = (v) => String(v ?? '').trim();

// Only sections that are switched on appear in the PDF, so only they are analyzed.
export function resumeToPlainText(resume) {
  const p = resume.personal || {};
  const on = new Set(resume.sectionOrder || []);
  const out = [p.fullName, p.headline, p.email, p.phone, p.location];
  (p.links || []).forEach((l) => out.push(l.label, l.url));

  if (on.has('summary')) out.push(resume.summary);
  if (on.has('experience')) {
    (resume.experience || []).forEach((e) => out.push(e.role, e.company, e.location, ...(e.bullets || [])));
  }
  if (on.has('education')) {
    (resume.education || []).forEach((e) => out.push(e.degree, e.field, e.school, e.location, e.grade));
  }
  if (on.has('skills')) (resume.skills || []).forEach((s) => out.push(s.category, ...(s.items || [])));
  if (on.has('projects')) {
    (resume.projects || []).forEach((pr) => out.push(pr.name, pr.techStack, ...(pr.bullets || [])));
  }
  if (on.has('certifications')) (resume.certifications || []).forEach((c) => out.push(c.name, c.issuer));
  if (on.has('achievements')) (resume.achievements || []).forEach((a) => out.push(a.text));
  if (on.has('languages')) (resume.languages || []).forEach((l) => out.push(l.name, l.level));
  return out.map(clean).filter(Boolean).join('\n');
}

const wordCount = (s) => clean(s).split(/\s+/).filter(Boolean).length;

const datePattern = (s) =>
  /^\d{4}$/.test(s) ? 'YYYY'
  : /^[A-Za-z]{3,9}\.? \d{4}$/.test(s) ? 'Mon YYYY'
  : /^\d{1,2}[/-]\d{4}$/.test(s) ? 'MM/YYYY'
  : /^\d{4}[/-]\d{1,2}$/.test(s) ? 'YYYY-MM'
  : 'other';

function hasMixedDates(items) {
  const seen = new Set();
  items.forEach((i) =>
    [i.startDate, i.endDate].forEach((d) => {
      const v = clean(d);
      if (v && !/^(present|current|now)$/i.test(v)) seen.add(datePattern(v));
    })
  );
  return seen.size > 1;
}

const startsWithActionVerb = (bullet) => {
  const first = (bullet.toLowerCase().match(/[a-z]+/) || [''])[0];
  return first !== '' && ACTION_STEMS.has(stem(first));
};

const LABELS = {
  keywords: 'Keyword match',
  contact: 'Contact details',
  sections: 'Section completeness',
  content: 'Content quality',
  layout: 'Template layout',
};
const PRIORITY = { high: 0, medium: 1, low: 2 };

// ---- the analysis ---------------------------------------------------------------------------
export function analyzeResume(resume, jobDescription = '') {
  const jd = clean(jobDescription);
  const on = new Set(resume.sectionOrder || []);
  const p = resume.personal || {};
  const text = resumeToPlainText(resume);
  const words = wordCount(text);

  const cats = {};
  const award = (cat, earned, max) => {
    cats[cat] ??= { earned: 0, max: 0 };
    cats[cat].earned += earned;
    cats[cat].max += max;
  };
  const tips = [];
  const tip = (priority, area, message) => tips.push({ priority, area, tip: message });
  const formatIssues = [];
  const issue = (severity, message) => formatIssues.push({ severity, message });

  // 1. Keywords (50 points, only with a job description)
  const keywords = { matched: [], missing: [], matchRate: null, note: '' };
  if (jd) {
    const extracted = extractKeywords(jd);
    if (extracted.length === 0) {
      keywords.note = 'No clear keywords were found. Paste the full job description for a meaningful check.';
    } else {
      const side = analyzeText(text);
      let total = 0;
      let got = 0;
      extracted.forEach((k) => {
        const found = (k.phrase ? side.bi : side.uni).has(k.key);
        total += k.weight;
        if (found) got += k.weight;
        (found ? keywords.matched : keywords.missing).push({
          term: k.term,
          count: k.count,
          importance: k.importance,
        });
      });
      keywords.matchRate = Math.round((100 * got) / total);
      award('keywords', (50 * got) / total, 50);

      const high = keywords.missing.filter((k) => k.importance === 'high').map((k) => k.term);
      const rest = keywords.missing.filter((k) => k.importance !== 'high').map((k) => k.term);
      if (high.length) {
        tip('high', 'Keywords',
          `Important terms from the job description that your resume does not mention: ${high.slice(0, 6).join(', ')}. If you genuinely have this experience, add it to Skills or to a relevant bullet. Do not add skills you do not have.`);
      }
      if (rest.length) {
        tip('medium', 'Keywords',
          `Other terms from the posting to consider (only where true): ${rest.slice(0, 8).join(', ')}. Using the posting's own wording helps both ATS and recruiters.`);
      }
    }
  } else {
    keywords.note = 'Paste a job description to check keyword match. Without one, only structure is scored.';
  }

  // 2. Contact details (10 points)
  const emailOk = /^\S+@\S+\.\S+$/.test(clean(p.email));
  const phoneDigits = clean(p.phone).replace(/\D/g, '').length;
  const phoneOk = phoneDigits >= 7 && phoneDigits <= 15;
  const linkOk = (p.links || []).some((l) => /^https?:\/\//i.test(clean(l.url)));
  award('contact',
    (clean(p.fullName) ? 2 : 0) + (emailOk ? 3 : 0) + (phoneOk ? 2 : 0) + (clean(p.location) ? 1 : 0) + (linkOk ? 2 : 0),
    10);
  if (!clean(p.fullName)) tip('high', 'Contact', 'Add your full name.');
  if (!emailOk) tip('high', 'Contact', 'Add a valid email address so recruiters can reach you.');
  if (!phoneOk) tip('medium', 'Contact', 'Add a phone number (7 to 15 digits).');
  if (!clean(p.location)) tip('low', 'Contact', 'Add your city. Many employers filter by location.');
  if (!linkOk) tip('low', 'Contact', 'Add a LinkedIn, GitHub or portfolio link starting with https://.');

  // 3. Section completeness (20 points)
  const exp = on.has('experience') ? (resume.experience || []).filter((e) => clean(e.role) || clean(e.company)) : [];
  const proj = on.has('projects') ? (resume.projects || []).filter((x) => clean(x.name)) : [];
  const edu = on.has('education') ? (resume.education || []).filter((e) => clean(e.school) || clean(e.degree)) : [];
  const skillItems = on.has('skills')
    ? (resume.skills || []).flatMap((s) => (s.items || []).filter((i) => clean(i)))
    : [];
  const summaryWords = on.has('summary') ? wordCount(resume.summary) : 0;

  award('sections', exp.length || proj.length ? 8 : 0, 8);
  award('sections', edu.length ? 5 : 0, 5);
  award('sections', skillItems.length >= 3 ? 4 : skillItems.length ? 2 : 0, 4);
  award('sections', summaryWords >= 20 ? 3 : summaryWords ? 1 : 0, 3);

  const sections = [
    {
      key: 'experience', label: 'Work experience',
      status: exp.length ? 'ok' : proj.length ? 'weak' : 'missing',
      note: exp.length ? `${exp.length} position(s)`
        : proj.length ? 'No work experience. Projects are listed, which is fine for freshers.'
        : 'Add work experience, internships or projects.',
    },
    {
      key: 'education', label: 'Education',
      status: edu.length ? 'ok' : 'missing',
      note: edu.length ? `${edu.length} entr${edu.length > 1 ? 'ies' : 'y'}` : 'Add your education.',
    },
    {
      key: 'skills', label: 'Skills',
      status: skillItems.length >= 3 ? 'ok' : skillItems.length ? 'weak' : 'missing',
      note: skillItems.length >= 3 ? `${skillItems.length} skills listed` : 'List at least 3 relevant skills.',
    },
    {
      key: 'summary', label: 'Summary',
      status: summaryWords >= 20 ? 'ok' : summaryWords ? 'weak' : 'missing',
      note: summaryWords >= 20 ? `${summaryWords} words` : 'Add a 2 to 3 sentence summary (about 30 to 70 words).',
    },
    {
      key: 'projects', label: 'Projects',
      status: proj.length ? 'ok' : 'missing',
      note: proj.length ? `${proj.length} project(s)` : 'Optional, but strong for students and career changers.',
    },
  ];
  if (!exp.length && !proj.length) {
    tip('high', 'Sections', 'Add work experience, internships or projects. They are the main thing recruiters scan.');
  }
  if (!edu.length) tip('high', 'Sections', 'Add an Education section.');
  if (skillItems.length < 3) tip('medium', 'Sections', 'Add a Skills section with at least 3 specific skills.');
  if (summaryWords === 0) tip('medium', 'Sections', 'Add a short professional summary.');
  else if (summaryWords < 20) tip('low', 'Sections', 'Your summary is very short. Aim for 2 to 3 sentences.');

  // 4. Content quality (15 points)
  const bullets = [
    ...(on.has('experience') ? (resume.experience || []).flatMap((e) => e.bullets || []) : []),
    ...(on.has('projects') ? (resume.projects || []).flatMap((x) => x.bullets || []) : []),
  ].map(clean).filter(Boolean);

  if (bullets.length) {
    const actionRatio = bullets.filter(startsWithActionVerb).length / bullets.length;
    award('content', 5 * actionRatio, 5);
    if (actionRatio < 0.6) {
      tip('medium', 'Bullets', `Only ${Math.round(actionRatio * 100)}% of your bullets start with an action verb (Built, Led, Reduced...). Lead each bullet with one.`);
    }

    const quantRatio = bullets.filter((b) => /\d|%|\$|₹/.test(b)).length / bullets.length;
    award('content', 4 * Math.min(1, quantRatio / 0.4), 4);
    if (quantRatio < 0.3) {
      tip('medium', 'Bullets', 'Few bullets include numbers. Where it is true, add scale or results (users, percentages, time saved, team size).');
    }

    const longOnes = bullets.filter((b) => wordCount(b) > 35).length;
    award('content', 2 * (1 - longOnes / bullets.length), 2);
    if (longOnes) {
      issue('medium', `${longOnes} bullet(s) are longer than 35 words. Shorter bullets are easier to scan and parse.`);
    }
  } else if (exp.length || proj.length) {
    tip('medium', 'Bullets', 'Add 2 to 4 bullet points under each experience or project to show what you did.');
  }

  const prose = [...bullets, ...(on.has('summary') ? [clean(resume.summary)] : [])].filter(Boolean);
  if (prose.length) {
    const pronouns = prose.join(' ').match(/\b(?:I|My|my|me|myself)\b/g) || [];
    award('content', pronouns.length ? 0 : 2, 2);
    if (pronouns.length) {
      tip('low', 'Wording', 'Avoid first-person words (I, my, me). Start bullets with verbs instead.');
    }
  }
  if (exp.length) {
    const dated = exp.filter((e) => clean(e.startDate)).length / exp.length;
    award('content', 2 * dated, 2);
    if (dated < 1) tip('medium', 'Experience', 'Add start dates to every position. ATS and recruiters use them to read your timeline.');
  }

  // 5. Layout (5 points)
  const layout = TEMPLATE_LAYOUT[resume.templateId] ?? 'single';
  award('layout', { single: 5, banner: 4, sidebar: 2 }[layout], 5);
  if (layout === 'sidebar') {
    issue('medium', 'Two-column layout: some ATS parsers read columns out of order. For online application portals, the ATS-Friendly or Chronological template is the safer choice.');
    tip('medium', 'Template', 'Switch to the ATS-Friendly or Chronological template when applying through an online portal.');
  } else if (layout === 'banner') {
    issue('low', 'Coloured header banner: the text stays selectable, but a plain header is the safest for parsers.');
  }

  // Other format checks (reported, not scored)
  if (/\p{Extended_Pictographic}/u.test(text)) {
    issue('medium', 'Emoji or decorative symbols found. Some ATS tools drop or garble them.');
  }
  if (hasMixedDates(exp) || hasMixedDates(edu)) {
    issue('low', 'Dates use mixed formats (for example "Jan 2025" and "2025-01"). Pick one style.');
  }
  if (words < 150) issue('medium', `Your resume is very short (${words} words). Add more detail.`);
  if (words > 900) issue('low', `Your resume is long (${words} words). Most recruiters prefer 1 to 2 pages.`);

  // Score = points earned / points available (so a missing job description does not hurt)
  let earned = 0;
  let max = 0;
  Object.values(cats).forEach((c) => {
    earned += c.earned;
    max += c.max;
  });
  const score = max ? Math.round((100 * earned) / max) : 0;
  const label = score >= 80 ? 'Strong' : score >= 60 ? 'Good' : score >= 40 ? 'Needs work' : 'Weak';

  const breakdown = Object.entries(cats)
    .filter(([, c]) => c.max > 0)
    .map(([key, c]) => ({
      key,
      label: LABELS[key],
      earned: Math.round(c.earned),
      max: c.max,
      percent: Math.round((100 * c.earned) / c.max),
    }));

  return {
    score,
    label,
    hasJobDescription: Boolean(jd),
    disclaimer: DISCLAIMER,
    breakdown,
    keywords,
    sections,
    formatIssues: formatIssues.sort((a, b) => PRIORITY[a.severity] - PRIORITY[b.severity]),
    suggestions: tips.sort((a, b) => PRIORITY[a.priority] - PRIORITY[b.priority]).slice(0, 12),
    stats: { words, bullets: bullets.length },
  };
}