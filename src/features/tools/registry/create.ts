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
    status: 'planned',
    workspace: 'unavailable',
    summary: 'Create invoices, resumes, letters and more from templates.',
    cta: 'Browse Templates',
    accept: '',
    stitchScreen: 'pdf_now_create_pdf_template_studio',
    featured: 14,
    seo: {
      title: 'Create PDF from Templates — Invoices, Resumes',
      description:
        'Create professional PDFs from ready-made templates: invoices, resumes, letters, NDAs and more. Fill in the fields, preview and download instantly.',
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
        body: 'Invoices, resumes, cover letters, agreements and reports with clean typography and layout.',
      },
      benefitLocal,
      benefitNoAccount,
    ],
    faqs: [
      {
        q: 'Can I save my own templates?',
        a: 'Saving templates to your library requires a free account so they can sync across your devices.',
      },
    ],
    related: ['pdf-editor', 'pdf-form-builder', 'sign-pdf', 'merge-pdf'],
  },
];
