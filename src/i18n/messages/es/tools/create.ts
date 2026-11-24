import type { ToolDictionary } from '@/i18n/tools';

/**
 * es: tool text for the "create" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/create.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'create-pdf': {
    // Create PDF
    name: 'Crear PDF',
    // Create blank pages, invoices, resumes, letters and reports from templates.
    summary: 'Cree páginas en blanco, facturas, currículos, cartas e informes a partir de plantillas.',
    // Browse Templates
    cta: 'Ver plantillas',
    seo: {
      // Create PDF from Templates — Invoices, Resumes
      title: 'Crear PDF desde plantillas: facturas y currículos',
      // Create professional PDFs from ready-made templates: blank pages, invoices, resumes, letters and reports. Fill in the fields, preview and download instantly.
      description:
        'Cree PDF profesionales a partir de plantillas: páginas en blanco, facturas, currículos, cartas e informes. Rellene, previsualice y descargue al instante.',
      // Create a PDF from a Template
      h1: 'Crear un PDF a partir de una plantilla',
      // Start from a professionally designed template, fill in your details and download a polished PDF. No design software or word processor needed.
      intro:
        'Empiece con una plantilla de diseño profesional, rellene sus datos y descargue un PDF pulido. No necesita software de diseño ni un procesador de textos.',
    },
    howTo: [
      // Pick a template from the gallery.
      'Elija una plantilla de la galería.',
      // Fill in the fields and adjust the design.
      'Rellene los campos y ajuste el diseño.',
      // Download your PDF.
      'Descargue su PDF.',
    ],
    benefits: [
      {
        // Designed templates
        title: 'Plantillas con diseño profesional',
        // Invoices, resumes, cover letters, and reports with clean typography and layout.
        body: 'Facturas, currículos, cartas de presentación e informes con una tipografía y una maquetación limpias.',
      },
      {
        // Files stay on your device
        title: 'Los archivos permanecen en su dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'El procesamiento se realiza en su navegador. Su documento nunca se sube a un servidor, así que después no hay nada que borrar.',
      },
      {
        // No sign-up, no watermark
        title: 'Sin registro y sin marcas de agua',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: 'Abra la página y empiece a trabajar. Los resultados son PDF limpios, sin ninguna marca añadida.',
      },
    ],
    faqs: [
      {
        // Can I save my own templates?
        q: '¿Puedo guardar mis propias plantillas?',
        // Download the generated PDF to keep it. Saving custom templates or syncing them across devices is not available.
        a: 'Descargue el PDF generado para conservarlo. No es posible guardar plantillas personalizadas ni sincronizarlas entre dispositivos.',
      },
    ],
  },
  'resume-builder': {
    // Resume Builder
    name: '',
    // Build a resume section by section, check its ATS score and fix weak points with AI.
    summary: '',
    // Build My Resume
    cta: '',
    seo: {
      // Resume Builder with ATS Score & AI Review
      title: '',
      // Build a clean resume from a simple form, download a print-ready PDF, rate an existing resume for ATS and let AI point out weak parts with rewrites.
      description: '',
      // Resume Builder with ATS Check
      h1: '',
      // Fill in your experience, education and skills, pick a design and download a PDF. Pro adds an ATS-safe design, an ATS score for any resume and an AI review that rewrites the weak parts.
      intro: '',
    },
    howTo: [
      // Fill in your details, or upload your current resume to rate it.
      '',
      // Check the ATS score and apply the suggested fixes.
      '',
      // Pick a design and download your PDF.
      '',
    ],
    benefits: [
      {
        // ATS score
        title: '',
        // Eight checks that applicant tracking systems care about: readable text, sections, dates, bullets, length and job-ad keywords.
        body: '',
      },
      {
        // AI weak-point review
        title: '',
        // AI finds the weak lines of your resume and writes a stronger version you can apply in one click.
        body: '',
      },
      {
        // Files stay on your device
        title: '',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: '',
      },
    ],
    faqs: [
      {
        // What is an ATS score?
        q: '',
        // Many employers read resumes with an applicant tracking system (ATS). The score shows how easily such a system can read your resume and how well it matches a job ad you paste.
        a: '',
      },
      {
        // Is my resume sent anywhere?
        q: '',
        // The form, the designs and the ATS score work on your device. Only the AI review sends the resume text to our AI provider, when you ask for it.
        a: '',
      },
      {
        // What is free?
        q: '',
        // The form and the Free designs are free with no sign-up. The ATS-safe design, the ATS score and the AI review are part of the Pro plan.
        a: '',
      },
    ],
  },
  'invoice-generator': {
    // Invoice Generator
    name: '',
    // Make invoices with VAT per line, totals in your currency, your signature and stamp.
    summary: '',
    // Create an Invoice
    cta: '',
    seo: {
      // Free Invoice Generator with VAT & Signature
      title: '',
      // Create a professional PDF invoice: VAT or sales tax per line, automatic totals, currency set for your country, signature drawn on screen and your company stamp.
      description: '',
      // Invoice Generator
      h1: '',
      // Add your items and the tax, totals and currency are worked out for you. Sign on screen and download a PDF. Pro saves your signature to your account and adds your company stamp.
      intro: '',
    },
    howTo: [
      // Enter your business, your client and the items.
      '',
      // Check the VAT and totals, then sign the invoice.
      '',
      // Download the PDF invoice.
      '',
    ],
    benefits: [
      {
        // Tax worked out for you
        title: '',
        // VAT, TVA, GST or sales tax per line, a breakdown per rate, discount and shipping, rounded correctly.
        body: '',
      },
      {
        // Signature and stamp
        title: '',
        // Sign with your mouse or finger. Pro keeps your signature in your account and adds your stamp or seal.
        body: '',
      },
      {
        // Files stay on your device
        title: '',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: '',
      },
    ],
    faqs: [
      {
        // How is the currency chosen?
        q: '',
        // We guess your country from your connection and preset its currency, tax name and standard rate. You can change them at any time and we remember your choice.
        a: '',
      },
      {
        // Where is my signature stored?
        q: '',
        // On your device unless you are on Pro and choose to save it to your account, so you can use it on any device. You can delete it at any time.
        a: '',
      },
    ],
  },
};

export default tools;
