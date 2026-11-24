import type { ToolDefinition } from '../types';
import { benefitLocal, benefitNoAccount } from './shared';

export const createTools: ToolDefinition[] = [
  {
    slug: 'create-pdf',
    name: 'Create PDF',
    icon: 'library_books',
    category: 'create',
    feature: 'create.templates',
    processing: 'local',
    status: 'live',
    workspace: 'create',
    summary: 'Create blank pages, invoices, resumes, letters and reports from templates.',
    cta: 'Browse Templates',
    accept: '',
    stitchScreen: 'pdf_now_create_pdf_template_studio',
    featured: 14,
    seo: {
      title: 'Create PDF from Templates — Invoices, Resumes',
      description:
        'Create professional PDFs from ready-made templates: blank pages, invoices, resumes, letters and reports. Fill in the fields, preview and download instantly.',
      h1: 'Create a PDF from a Template',
      intro:
        'Start from a professionally designed template, fill in your details and download a polished PDF. No design software or word processor needed.',
    },
    howTo: [
      'Pick a template from the gallery.',
      'Fill in the fields and adjust the design.',
      'Download your PDF.',
    ],
    benefits: [
      {
        icon: 'dashboard_customize',
        title: 'Designed templates',
        body: 'Invoices, resumes, cover letters, and reports with clean typography and layout.',
      },
      benefitLocal,
      benefitNoAccount,
    ],
    faqs: [
      {
        q: 'Can I save my own templates?',
        a: 'Download the generated PDF to keep it. Saving custom templates or syncing them across devices is not available.',
      },
    ],
    related: ['resume-invoice-report-maker', 'pdf-editor', 'pdf-form-builder', 'sign-pdf'],
  },
  {
    // The same studio as Create PDF (workspace 'create'), opened on the three business documents only.
    slug: 'resume-invoice-report-maker',
    name: 'Resume, Invoice & Report Maker',
    icon: 'article',
    category: 'create',
    feature: 'create.templates',
    processing: 'local',
    status: 'live',
    workspace: 'create',
    summary:
      'Make a resume, an invoice or a report from ready designs with sample text, then download a PDF.',
    cta: 'Start a Document',
    accept: '',
    seo: {
      title: 'Resume, Invoice & Report Maker — PDF Templates',
      description:
        'Make a resume, an invoice or a business report in minutes: pick one of 36 designs, replace the sample text and download a clean PDF. Free designs need no sign-up.',
      h1: 'Make a Resume, Invoice or Report',
      intro:
        'Pick a design, replace the sample text with your own and download a print-ready PDF. 15 designs are free; 21 Pro designs add cover pages, photos, sidebars and premium fonts.',
    },
    howTo: [
      'Choose Resume, Invoice or Report and pick a design.',
      'Replace the sample text with your own details.',
      'Preview it and download your PDF.',
    ],
    benefits: [
      {
        icon: 'dashboard_customize',
        title: '36 ready designs',
        body: 'Resumes, invoices and reports with sample text written for real jobs and businesses, ready to edit.',
      },
      benefitLocal,
      {
        icon: 'workspace_premium',
        title: 'Free and Pro designs',
        body: '15 designs are free with no sign-up. Pro designs add cover pages, photos, two-column layouts and premium fonts.',
      },
    ],
    faqs: [
      {
        q: 'Are the templates free?',
        a: 'Five designs of each type are free and need no account. The other seven of each type are part of the Pro plan; you can preview them for free.',
      },
      {
        q: 'Can I add my photo or logo?',
        a: 'Yes. Designs with a photo or logo area take a PNG or JPG of up to 5 MB. The picture stays on your device.',
      },
    ],
    related: ['create-pdf', 'sign-pdf', 'merge-pdf', 'pdf-editor'],
  },
];
