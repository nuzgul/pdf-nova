import type { ToolDictionary } from '@/i18n/tools';

/**
 * de: tool text for the "create" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/create.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'create-pdf': {
    // Create PDF
    name: '',
    // Create blank pages, invoices, resumes, letters and reports from templates.
    summary: '',
    // Browse Templates
    cta: '',
    seo: {
      // Create PDF from Templates — Invoices, Resumes
      title: '',
      // Create professional PDFs from ready-made templates: blank pages, invoices, resumes, letters and reports. Fill in the fields, preview and download instantly.
      description: '',
      // Create a PDF from a Template
      h1: '',
      // Start from a professionally designed template, fill in your details and download a polished PDF. No design software or word processor needed.
      intro: '',
    },
    howTo: [
      // Pick a template from the gallery.
      '',
      // Fill in the fields and adjust the design.
      '',
      // Download your PDF.
      '',
    ],
    benefits: [
      {
        // Designed templates
        title: '',
        // Invoices, resumes, cover letters, and reports with clean typography and layout.
        body: '',
      },
      {
        // Files stay on your device
        title: '',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: '',
      },
      {
        // No sign-up, no watermark
        title: '',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: '',
      },
    ],
    faqs: [
      {
        // Can I save my own templates?
        q: '',
        // Download the generated PDF to keep it. Saving custom templates or syncing them across devices is not available.
        a: '',
      },
    ],
  },
};

export default tools;
