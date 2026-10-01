/**
 * Every gated capability in the product. Tools, API routes and UI reference
 * these keys; which plan includes them is decided in ./plans.ts only.
 */
export const FEATURES = [
  // Local, in-browser tools
  'pages.basic', // merge, split, organize, rotate, crop, resize, remove blank pages
  'pages.advanced', // duplex collation, split by bookmarks
  'stamp.basic', // page numbers, watermark
  'convert.image', // PDF ↔ image, PDF → text
  'compress.local',
  'metadata.local',
  'ocr.local', // OCR in the browser (tesseract.js)
  'convert.word-local', // PDF → Word in the browser
  'convert.office-local', // PDF → Excel / PowerPoint in the browser
  'redact.local', // redaction in the browser (pages flattened)
  // Backend-dependent
  'convert.to-pdf', // Word/Excel/PowerPoint/HTML → PDF
  'convert.from-pdf', // PDF → Word/Excel/PowerPoint
  'convert.pdfa',
  'ocr',
  'security.protect',
  'security.redact',
  'repair',
  'compare',
  'edit.text',
  'forms.fill',
  'forms.build',
  'sign.simple',
  'sign.certified',
  'create.templates',
  'ai.chat',
  'ai.multi-document',
  'ai.summarize',
  'ai.translate',
  'ai.study',
  'batch',
  'cloud.storage',
] as const;

export type FeatureKey = (typeof FEATURES)[number];

export function isFeatureKey(value: string): value is FeatureKey {
  return (FEATURES as readonly string[]).includes(value);
}
