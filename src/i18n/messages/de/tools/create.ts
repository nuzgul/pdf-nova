import type { ToolDictionary } from '@/i18n/tools';

/**
 * de: tool text for the "create" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/create.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'create-pdf': {
    // Create PDF
    name: 'PDF erstellen',
    // Create blank pages, invoices, resumes, letters and reports from templates.
    summary: 'Leere Seiten, Rechnungen, Lebensläufe, Briefe und Berichte aus Vorlagen erstellen.',
    // Browse Templates
    cta: 'Vorlagen durchsuchen',
    seo: {
      // Create PDF from Templates — Invoices, Resumes
      title: 'PDF aus Vorlagen erstellen – Rechnungen, Lebensläufe',
      // Create professional PDFs from ready-made templates: blank pages, invoices, resumes, letters and reports. Fill in the fields, preview and download instantly.
      description:
        'Erstellen Sie professionelle PDFs aus Vorlagen: Leerseiten, Rechnungen, Lebensläufe, Briefe, Berichte. Felder ausfüllen, Vorschau prüfen, sofort herunterladen.',
      // Create a PDF from a Template
      h1: 'Ein PDF aus einer Vorlage erstellen',
      // Start from a professionally designed template, fill in your details and download a polished PDF. No design software or word processor needed.
      intro:
        'Starten Sie mit einer professionell gestalteten Vorlage, tragen Sie Ihre Angaben ein und laden Sie ein ansprechendes PDF herunter. Weder Designsoftware noch Textverarbeitung nötig.',
    },
    howTo: [
      // Pick a template from the gallery.
      'Wählen Sie eine Vorlage aus der Galerie.',
      // Fill in the fields and adjust the design.
      'Füllen Sie die Felder aus und passen Sie das Design an.',
      // Download your PDF.
      'Laden Sie Ihr PDF herunter.',
    ],
    benefits: [
      {
        // Designed templates
        title: 'Gestaltete Vorlagen',
        // Invoices, resumes, cover letters, and reports with clean typography and layout.
        body: 'Rechnungen, Lebensläufe, Anschreiben und Berichte mit sauberer Typografie und sauberem Layout.',
      },
      {
        // Files stay on your device
        title: 'Ihre Dateien bleiben auf Ihrem Gerät',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Die Verarbeitung erfolgt in Ihrem Browser. Ihr Dokument wird nie auf einen Server hochgeladen, sodass Sie danach nichts löschen müssen.',
      },
      {
        // No sign-up, no watermark
        title: 'Ohne Anmeldung, ohne Wasserzeichen',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: 'Öffnen Sie die Seite und legen Sie los. Sie erhalten saubere PDFs, denen kein Branding hinzugefügt wird.',
      },
    ],
    faqs: [
      {
        // Can I save my own templates?
        q: 'Kann ich meine eigenen Vorlagen speichern?',
        // Download the generated PDF to keep it. Saving custom templates or syncing them across devices is not available.
        a: 'Laden Sie das erzeugte PDF herunter, um es zu behalten. Das Speichern eigener Vorlagen oder deren Synchronisierung zwischen Geräten ist nicht verfügbar.',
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
