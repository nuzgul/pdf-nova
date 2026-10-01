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
    related: ['pdf-editor', 'pdf-form-builder', 'sign-pdf', 'merge-pdf'],
  },
];
