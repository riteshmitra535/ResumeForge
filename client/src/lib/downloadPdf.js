import api from './api.js';

// A plain <a href> can't send our Authorization header, so we fetch the file
// with Axios (which adds the token) and hand the blob to the browser.
export async function downloadPdf(path, title, fallbackName = 'document') {
  try {
    const res = await api.get(path, { responseType: 'blob', timeout: 60000 });

    const name =
      (title || '')
        .replace(/[^A-Za-z0-9 _-]+/g, '')
        .trim()
        .replace(/\s+/g, '-')
        .slice(0, 60) || fallbackName;

    const url = URL.createObjectURL(res.data);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${name}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  } catch (err) {
    // With responseType "blob", an error body arrives as a Blob. Turn it back
    // into JSON so getErrorMessage() can read the server's message.
    if (err.response?.data instanceof Blob) {
      try {
        err.response.data = JSON.parse(await err.response.data.text());
      } catch {
        // leave as is
      }
    }
    throw err;
  }
}

export const downloadResumePdf = (id, title) => downloadPdf(`/resumes/${id}/pdf`, title, 'resume');
export const downloadCoverLetterPdf = (id, title) =>
  downloadPdf(`/cover-letters/${id}/pdf`, title, 'cover-letter');