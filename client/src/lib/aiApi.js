import api from './api.js';

// AI calls can take several seconds, so they get a longer timeout than normal requests
const post = (path, body) => api.post(`/ai/${path}`, body, { timeout: 45000 }).then((res) => res.data);

export const generateSummary = (resumeId, targetRole) => post('summary', { resumeId, targetRole });
export const improveBullets = (payload) => post('improve-bullets', payload);
export const writeProjectBullets = (payload) => post('project-bullets', payload);
export const suggestSkills = (resumeId, targetRole) => post('skills', { resumeId, targetRole });
export const fixGrammar = (text) => post('grammar', { text });
export const reviewResume = (resumeId, targetRole) => post('review', { resumeId, targetRole });
export const generateCoverLetter = (payload) => post('cover-letter', payload);