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
    related: ['invoice-generator', 'resume-builder', 'pdf-editor', 'sign-pdf'],
  },
  {
    slug: 'resume-builder',
    name: 'Resume Builder',
    icon: 'article',
    category: 'create',
    feature: 'create.templates',
    processing: 'local',
    status: 'live',
    workspace: 'resume',
    summary: 'Build a resume section by section, check its ATS score and fix weak points with AI.',
    cta: 'Build My Resume',
    accept: '',
    seo: {
      title: 'Resume Builder with ATS Score & AI Review',
      description:
        'Build a clean resume from a simple form, download a print-ready PDF, rate an existing resume for ATS and let AI point out weak parts with rewrites.',
      h1: 'Resume Builder with ATS Check',
      intro:
        'Fill in your experience, education and skills, pick a design and download a PDF. Pro adds an ATS-safe design, an ATS score for any resume and an AI review that rewrites the weak parts.',
    },
    howTo: [
      'Fill in your details, or upload your current resume to rate it.',
      'Check the ATS score and apply the suggested fixes.',
      'Pick a design and download your PDF.',
    ],
    benefits: [
      {
        icon: 'fact_check',
        title: 'ATS score',
        body: 'Eight checks that applicant tracking systems care about: readable text, sections, dates, bullets, length and job-ad keywords.',
      },
      {
        icon: 'auto_awesome',
        title: 'AI weak-point review',
        body: 'AI finds the weak lines of your resume and writes a stronger version you can apply in one click.',
      },
      benefitLocal,
    ],
    faqs: [
      {
        q: 'What is an ATS score?',
        a: 'Many employers read resumes with an applicant tracking system (ATS). The score shows how easily such a system can read your resume and how well it matches a job ad you paste.',
      },
      {
        q: 'Is my resume sent anywhere?',
        a: 'The form, the designs and the ATS score work on your device. Only the AI review sends the resume text to our AI provider, when you ask for it.',
      },
      {
        q: 'What is free?',
        a: 'The form and the Free designs are free with no sign-up. The ATS-safe design, the ATS score and the AI review are part of the Pro plan.',
      },
    ],
    related: ['invoice-generator', 'create-pdf', 'pdf-to-word', 'ask-pdf'],
  },
  {
    slug: 'invoice-generator',
    name: 'Invoice Generator',
    icon: 'receipt_long',
    category: 'create',
    feature: 'create.templates',
    processing: 'local',
    status: 'live',
    workspace: 'invoice',
    summary: 'Make invoices with VAT per line, totals in your currency, your signature and stamp.',
    cta: 'Create an Invoice',
    accept: '',
    seo: {
      title: 'Free Invoice Generator with VAT & Signature',
      description:
        'Create a professional PDF invoice: VAT or sales tax per line, automatic totals, currency set for your country, signature drawn on screen and your company stamp.',
      h1: 'Invoice Generator',
      intro:
        'Add your items and the tax, totals and currency are worked out for you. Sign on screen and download a PDF. Pro saves your signature to your account and adds your company stamp.',
    },
    howTo: [
      'Enter your business, your client and the items.',
      'Check the VAT and totals, then sign the invoice.',
      'Download the PDF invoice.',
    ],
    benefits: [
      {
        icon: 'receipt',
        title: 'Tax worked out for you',
        body: 'VAT, TVA, GST or sales tax per line, a breakdown per rate, discount and shipping, rounded correctly.',
      },
      {
        icon: 'signature',
        title: 'Signature and stamp',
        body: 'Sign with your mouse or finger. Pro keeps your signature in your account and adds your stamp or seal.',
      },
      benefitLocal,
    ],
    faqs: [
      {
        q: 'How is the currency chosen?',
        a: 'We guess your country from your connection and preset its currency, tax name and standard rate. You can change them at any time and we remember your choice.',
      },
      {
        q: 'Where is my signature stored?',
        a: 'On your device unless you are on Pro and choose to save it to your account, so you can use it on any device. You can delete it at any time.',
      },
    ],
    related: ['resume-builder', 'create-pdf', 'sign-pdf', 'merge-pdf'],
  },
];
