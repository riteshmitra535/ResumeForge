import { GoogleGenAI } from '@google/genai';
import AppError from '../utils/AppError.js';

const TIMEOUT_MS = 30000;
let client = null;

function getClient() {
  if (!process.env.GEMINI_API_KEY) {
    throw new AppError('AI features are not configured on this server.', 503);
  }
  if (!client) client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  return client;
}

const getModel = () => process.env.GEMINI_MODEL || 'gemini-2.5-flash';

// Turns SDK errors into safe messages. Details go to the server log only.
function mapError(err) {
  if (err instanceof AppError) return err;
  const status = err?.status ?? err?.code;
  const message = String(err?.message || '');
  console.error('Gemini error:', status, message.slice(0, 300));

  if (status === 429) {
    return new AppError(
      "The AI service is busy, or today's free quota is used up. Please try again in a minute.",
      429
    );
  }
  if (status === 401 || status === 403 || (status === 400 && /api key/i.test(message))) {
    return new AppError('AI is not configured correctly on the server.', 503);
  }
  if (status === 404) {
    return new AppError('AI is temporarily unavailable.', 503); // log says: check GEMINI_MODEL
  }
  return new AppError('The AI service is temporarily unavailable. Please try again.', 502);
}

function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(
      () => reject(new AppError('The AI took too long to respond. Please try again.', 504)),
      ms
    );
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

// Wraps user text in a tag and strips any tag-like text from it, so the user's
// content cannot close our tag or fake a new one.
export const fence = (tag, value) =>
  `<${tag}>\n${String(value ?? '').replace(/<\/?[a-z_]+>/gi, '')}\n</${tag}>`;

// Calls Gemini in JSON mode and returns the parsed object.
export async function generateJson({ system, prompt, temperature = 0.5, maxOutputTokens = 2048 }) {
  const ai = getClient();
  let response;
  try {
    response = await withTimeout(
      ai.models.generateContent({
        model: getModel(),
        contents: prompt,
        config: {
          systemInstruction: system,
          responseMimeType: 'application/json',
          temperature,
          maxOutputTokens,
        },
      }),
      TIMEOUT_MS
    );
  } catch (err) {
    throw mapError(err);
  }

  const raw = (response.text || '').trim();
  if (!raw) {
    throw new AppError('The AI returned no answer (it may have been blocked). Please try again.', 502);
  }
  try {
    return JSON.parse(raw.replace(/^```(?:json)?\s*|\s*```$/g, ''));
  } catch {
    throw new AppError('The AI returned an unreadable answer. Please try again.', 502);
  }
}