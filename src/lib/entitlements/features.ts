/**
 * Every gated capability in the product. Tools, API routes and UI reference
 * these keys; which plan includes them is decided in ./plans.ts only.
 * @public Exported so the list stays a value (only its FeatureKey type is imported).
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
  'create.templates-pro', // the 28 Pro designs of Create PDF (everyone can preview them; download needs Pro)
  'resume.ats', // Resume Builder: ATS-safe design and the ATS score (browser-side gate)
  'resume.ai-review', // Resume Builder: AI weak-point review and import (enforced by /api/ai/resume)
  'invoice.signature-cloud', // Invoice Generator: signature saved to the account (enforced by /api/account/signature)
  'invoice.stamp', // Invoice Generator: stamp / seal image on the invoice (browser-side gate)
  'ai.chat',
  'ai.multi-document',
  'ai.summarize',
  'ai.translate',
  'ai.study',
  'batch',
  'providers.metered', // conversion providers billed per use (CloudConvert): a Free subject never reaches one
  'cloud.storage', // PDF NOVA-hosted storage (not built)
  'cloud.drives', // open from / save to the visitor's own Google Drive, Dropbox, OneDrive (browser ↔ drive)
  'ads.none', // no advertising on the website (paid benefit; decided per request by /api/ads/config)
] as const;

export type FeatureKey = (typeof FEATURES)[number];
