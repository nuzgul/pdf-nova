import type { ToolBenefit, ToolFaq } from '../types';

/** Reusable, truthful copy blocks. Keep tool-specific copy in each registry file. */

export const ACCEPT_PDF = 'application/pdf,.pdf';
/** The editor: a PDF, or a picture that it opens as a one-page PDF (lib/files/image-as-pdf.ts). */
export const ACCEPT_PDF_OR_IMAGE = `${ACCEPT_PDF},image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp`;
export const ACCEPT_IMAGES =
  'image/jpeg,image/png,image/webp,image/gif,image/bmp,.jpg,.jpeg,.png,.webp,.gif,.bmp';
/** Photos the scanner takes; HEIC/HEIF only open in browsers that decode them (Safari). */
export const ACCEPT_SCAN_PHOTOS =
  'image/jpeg,image/png,image/webp,image/heic,image/heif,image/bmp,.jpg,.jpeg,.png,.webp,.heic,.heif,.bmp';
/** Images tesseract/our decoder can read for OCR. */
export const ACCEPT_OCR_IMAGES = 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp';
export const ACCEPT_WORD =
  '.doc,.docx,.odt,.rtf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document';
export const ACCEPT_EXCEL =
  '.xls,.xlsx,.ods,.csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
export const ACCEPT_POWERPOINT =
  '.ppt,.pptx,.odp,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation';

export const benefitLocal: ToolBenefit = {
  icon: 'lock',
  title: 'Files stay on your device',
  body: 'Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.',
};

export const benefitNoAccount: ToolBenefit = {
  icon: 'bolt',
  title: 'No sign-up, no watermark',
  body: 'Open the page and start working. Results are clean PDFs with no branding added.',
};

export const benefitCloud: ToolBenefit = {
  icon: 'cloud_sync',
  title: 'Secure cloud processing',
  body: 'This tool sends your file to a configured conversion service. PDF NOVA does not keep a document history; the selected provider has its own data-handling and retention terms.',
};

export const faqLocalPrivacy: ToolFaq = {
  q: 'Are my files uploaded anywhere?',
  a: 'No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.',
};

export const faqCloudPrivacy: ToolFaq = {
  q: 'Is it safe to upload my document?',
  a: 'Your file is sent to the configured conversion provider to produce the result. PDF NOVA does not save uploads to a document database or application logs. Its local conversion service removes temporary files after each request; external providers have their own retention terms.',
};

export const faqFree = (tool: string): ToolFaq => ({
  q: `Is ${tool} free?`,
  a: `Yes. ${tool} is free to use without an account and does not add a watermark to your file.`,
});
