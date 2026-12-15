import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';

import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import resumeRoutes from './routes/resumeRoutes.js';
import coverLetterRoutes from './routes/coverLetterRoutes.js';
import atsRoutes from './routes/atsRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();
const production = process.env.NODE_ENV === 'production';

// Behind Render's load balancer every request arrives from the proxy. Trusting one
// hop makes req.ip the real client address, so rate limits are per user, not global.
if (production) app.set('trust proxy', 1);

// Security headers
app.use(helmet());

// Only allow our frontend(s) to call the API from a browser

const allowedOrigins = [
  'http://localhost:5173',
  'https://resume-forge-dun-nu.vercel.app',
  'https://resume-forge-kvzhgbdln-riteshmitra535s-projects.vercel.app',
];

app.use(cors({
  origin: allowedOrigins,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));


// Parse JSON bodies (with a size limit)
app.use(express.json({ limit: '1mb' }));

// Request log. Bodies and tokens are never logged.
app.use(morgan(production ? 'combined' : 'dev'));

// Health check for Render. 503 if the database connection is down.
app.get('/api/health', (req, res) => {
  const dbUp = mongoose.connection.readyState === 1;
  res.status(dbUp ? 200 : 503).json({
    success: dbUp,
    message: 'ResumeForge API',
    db: dbUp ? 'connected' : 'disconnected',
  });
});

// Broad safety net for the whole API (the auth, PDF and AI routes have stricter limits)
app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 600,
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => req.path === '/health',
    message: { success: false, message: 'Too many requests. Please slow down.' },
  })
);

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/resumes', resumeRoutes);
app.use('/api/cover-letters', coverLetterRoutes);
app.use('/api/ats', atsRoutes);
app.use('/api/ai', aiRoutes);

// Must come last
app.use(notFound);
app.use(errorHandler);

export default app;