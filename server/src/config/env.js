// Called once at startup. Stops the server early, with a clear message,
// instead of failing later with a confusing error.
export function validateEnv() {
  const problems = [];
  const production = process.env.NODE_ENV === 'production';

  ['MONGO_URI', 'JWT_SECRET'].forEach((key) => {
    if (!process.env[key]) problems.push(`${key} is missing`);
  });

  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) {
    problems.push('JWT_SECRET must be at least 32 characters (use a long random value)');
  }

  if (production) {
    const clientUrl = process.env.CLIENT_URL || '';
    if (!clientUrl) problems.push('CLIENT_URL is required in production (your Vercel URL)');
    else if (/localhost|127\.0\.0\.1/.test(clientUrl)) {
      problems.push('CLIENT_URL must not point to localhost in production');
    }
    if (!process.env.GEMINI_API_KEY) {
      console.warn('Warning: GEMINI_API_KEY is not set. AI features will return 503.');
    }
  }

  if (problems.length) {
    console.error(`Invalid environment:\n - ${problems.join('\n - ')}`);
    process.exit(1);
  }
}