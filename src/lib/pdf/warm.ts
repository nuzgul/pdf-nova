/**
 * Starts the in-browser PDF engines before a file arrives: pdf.js (file check and page previews) and the PDF task
 * worker (analysis and processing), about 1.1 MB of code that would otherwise only start downloading once a file
 * is picked. Upload areas call it on hover, tap, keyboard focus or a dragged file, so the engines load while the
 * visitor is still choosing the file. Only dynamic imports here: nothing is added to any page bundle, and a visitor
 * who never reaches for a file downloads nothing extra. Safe to call any number of times.
 */
let started = false;

export function warmPdfEngines(): void {
  if (started) return;
  started = true;
  void import('./client').then((m) => m.startPdfWorker()).catch(() => {});
  void import('./render').then((m) => m.loadPdfJs()).catch(() => {});
}
