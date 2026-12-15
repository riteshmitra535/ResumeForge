import puppeteer from 'puppeteer';
import AppError from '../utils/AppError.js';

// ---- one shared browser ----------------------------------------------------
let browserPromise = null;

function getBrowser() {
  if (!browserPromise) {
    browserPromise = puppeteer
      .launch({
        headless: true,
        // Needed inside containers/Linux hosts (Render). Harmless on Windows.
                args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
      })
      .then((browser) => {
        // If Chrome crashes or closes, the next request launches a fresh one
        browser.on('disconnected', () => {
          browserPromise = null;
        });
        return browser;
      })
      .catch((err) => {
        browserPromise = null;
        throw err;
      });
  }
  return browserPromise;
}

export async function closeBrowser() {
  if (!browserPromise) return;
  try {
    const browser = await browserPromise;
    await browser.close();
  } catch {
    // already closed
  } finally {
    browserPromise = null;
  }
}

// ---- tiny queue: at most MAX_CONCURRENT renders at once ----------------------
// On a small host (512 MB) set PDF_MAX_CONCURRENT=1 so two Chrome tabs can't run at once
const MAX_CONCURRENT = Number(process.env.PDF_MAX_CONCURRENT) || 2;
const MAX_WAITING = 10;
let active = 0;
const waiting = [];

function acquire() {
  return new Promise((resolve, reject) => {
    if (active < MAX_CONCURRENT) {
      active += 1;
      resolve();
    } else if (waiting.length >= MAX_WAITING) {
      reject(new AppError('The PDF service is busy. Please try again in a moment.', 503));
    } else {
      waiting.push(resolve);
    }
  });
}

function release() {
  const next = waiting.shift();
  if (next) next(); // hand our slot to the next waiting request
  else active -= 1;
}

// ---- rendering ---------------------------------------------------------------
const clientBaseUrl = () =>
  (process.env.PDF_CLIENT_URL || process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')[0]
    .trim()
    .replace(/\/$/, '');

// `globals` are put on window before the page's own scripts run. The /print page
// reads window.__RESUME_DATA__ or window.__LETTER_DATA__.
async function renderPrintPage(globals) {
  await acquire();
  let page;
  try {
    const browser = await getBrowser();
    page = await browser.newPage();
    await page.setViewport({ width: 794, height: 1123 });
    await page.emulateMediaType('print');

    await page.evaluateOnNewDocument((payload) => {
      Object.assign(window, payload);
    }, globals);

    await page.goto(`${clientBaseUrl()}/print`, { waitUntil: 'load', timeout: 30000 });
    // The print page sets this flag after render and font loading
    await page.waitForFunction('window.__PRINT_READY__ === true', { timeout: 20000 });

    const pdf = await page.pdf({
      preferCSSPageSize: true, // page size and margins come from @page in printStyles.js
      printBackground: true, // keep banner/sidebar colours
    });
    return Buffer.from(pdf);
  } catch (err) {
    if (err instanceof AppError) throw err;
    console.error('PDF generation failed:', err);
    throw new AppError('Could not generate the PDF. Please try again.', 500);
  } finally {
    if (page) await page.close().catch(() => {});
    release();
  }
}

// Mongoose documents -> plain JSON. The owner's id is not needed on the print page.
function plain(doc) {
  const data = JSON.parse(JSON.stringify(doc));
  delete data.user;
  return data;
}

export const renderResumePdf = (resume) => renderPrintPage({ __RESUME_DATA__: plain(resume) });
export const renderCoverLetterPdf = (letter) => renderPrintPage({ __LETTER_DATA__: plain(letter) });