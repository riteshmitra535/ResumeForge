import { useEffect, useState } from 'react';
import ResumeRenderer from '../templates/ResumeRenderer.jsx';
import CoverLetterDocument from '../components/resume/CoverLetterDocument.jsx';
import { getTemplate } from '../templates/registry.js';
import { PRINT_CSS } from '../templates/printStyles.js';

// Not linked anywhere in the app. The server's headless Chrome opens this page
// and hands it the document through window.__RESUME_DATA__ or window.__LETTER_DATA__
// (see pdfService.js). Without injected data there is nothing to show.
export default function PrintResume() {
  const [resume] = useState(() => window.__RESUME_DATA__ ?? null);
  const [letter] = useState(() => window.__LETTER_DATA__ ?? null);
  const hasData = Boolean(resume || letter);

  useEffect(() => {
    if (!hasData) return undefined;

    const root = document.documentElement;

    // The page background is painted on every printed page, including the margins.
    // Sidebar resume templates use it so the coloured column runs down every page.
    if (resume) {
      const template = getTemplate(resume.templateId);
      if (template.layout === 'sidebar') {
        root.style.background = `linear-gradient(to right, ${template.theme.sidebarBg} 250px, #ffffff 250px)`;
      }
    }

    let cancelled = false;
    (async () => {
      try {
        // Make sure the web font is really loaded before the server prints
        await Promise.all(['400', '500', '600', '700', '800'].map((w) => document.fonts.load(`${w} 13px Inter`)));
        await document.fonts.ready;
      } catch {
        // Offline or font blocked: fall back to the system font
      }
      // Wait two frames so React's DOM is laid out
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (!cancelled) window.__PRINT_READY__ = true;
        })
      );
    })();

    return () => {
      cancelled = true;
      root.style.background = '';
      window.__PRINT_READY__ = false;
    };
  }, [hasData, resume]);

  if (!hasData) {
    return <p className="p-8 text-sm text-slate-500">No document data. This page is used for PDF export.</p>;
  }

  return (
    <>
      <style>{PRINT_CSS}</style>
      <div className="resume-doc">
        {letter ? <CoverLetterDocument letter={letter} /> : <ResumeRenderer resume={resume} />}
      </div>
    </>
  );
}