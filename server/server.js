// dotenv MUST load before any file that reads process.env
import 'dotenv/config';
import mongoose from 'mongoose';
import app from './src/app.js';
import connectDB from './src/config/db.js';
import { validateEnv } from './src/config/env.js';
import { closeBrowser } from './src/services/pdfService.js';

validateEnv();

const PORT = process.env.PORT || 5000;
let server;

async function start() {
  await connectDB();
  server = app.listen(PORT, () => {
    console.log(`API running on port ${PORT} (${process.env.NODE_ENV})`);
  });
}

start();

// Stop accepting requests, close Chrome and the database, then exit.
async function cleanup() {
  const force = setTimeout(() => process.exit(1), 10000); // never hang forever
  force.unref();
  if (server) {
    await new Promise((resolve) => {
      server.close(resolve);
      server.closeIdleConnections?.();
    });
  }
  await closeBrowser();
  await mongoose.connection.close().catch(() => {});
}

let stopping = false;
async function shutdown(signal) {
  if (stopping) return;
  stopping = true;
  console.log(`${signal} received: shutting down`);
  await cleanup();
  process.exit(0);
}
process.once('SIGINT', () => shutdown('SIGINT'));
process.once('SIGTERM', () => shutdown('SIGTERM')); // what Render sends on deploys

// nodemon restarts the server with SIGUSR2
process.once('SIGUSR2', async () => {
  await cleanup();
  process.kill(process.pid, 'SIGUSR2');
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection:', reason);
});
process.on('uncaughtException', (err) => {
  console.error('Uncaught exception:', err);
  process.exit(1); // the host restarts us
});