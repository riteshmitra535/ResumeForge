// Injected only on the /print page (see PrintResume.jsx), so it never affects the app.
export const PRINT_CSS = `
  /* Page 1 has no top margin so full-bleed banners work. Later pages get breathing room. */
  @page { size: A4; margin: 12mm 0; }
  @page :first { margin-top: 0; }

  html, body { margin: 0; padding: 0; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }

  .resume-doc { width: 210mm; }

  /* The on-screen preview forces a minimum A4 height; in print, content decides. */
  .resume-doc [class*="min-h-"] { min-height: 0 !important; }

  /* Keep headings with their content, and entries/bullets in one piece */
  .resume-doc h2 { break-after: avoid; }
  .resume-doc li { break-inside: avoid; }
  .resume-doc [class*="space-y"] > div { break-inside: avoid; }
  .resume-doc p { orphans: 3; widows: 3; }
`;