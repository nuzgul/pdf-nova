import type { ToolDictionary } from '@/i18n/tools';

/**
 * it: tool text for the "create" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/create.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'create-pdf': {
    // Create PDF
    name: 'Crea PDF',
    // Create blank pages, invoices, resumes, letters and reports from templates.
    summary: 'Crea pagine vuote, fatture, curriculum, lettere e report a partire da modelli.',
    // Browse Templates
    cta: 'Sfoglia i modelli',
    seo: {
      // Create PDF from Templates — Invoices, Resumes
      title: 'Crea PDF da modelli — Fatture e curriculum',
      // Create professional PDFs from ready-made templates: blank pages, invoices, resumes, letters and reports. Fill in the fields, preview and download instantly.
      description:
        'Crea PDF professionali da modelli pronti: pagine vuote, fatture, curriculum, lettere e report. Compila i campi, visualizza l’anteprima e scarica subito.',
      // Create a PDF from a Template
      h1: 'Crea un PDF da un modello',
      // Start from a professionally designed template, fill in your details and download a polished PDF. No design software or word processor needed.
      intro:
        'Parti da un modello progettato professionalmente, inserisci i tuoi dati e scarica un PDF curato. Non servono software di grafica né programmi di videoscrittura.',
    },
    howTo: [
      // Pick a template from the gallery.
      'Scegli un modello dalla galleria.',
      // Fill in the fields and adjust the design.
      'Compila i campi e regola il design.',
      // Download your PDF.
      'Scarica il tuo PDF.',
    ],
    benefits: [
      {
        // Designed templates
        title: 'Modelli progettati con cura',
        // Invoices, resumes, cover letters, and reports with clean typography and layout.
        body: 'Fatture, curriculum, lettere di presentazione e report con tipografia e impaginazione pulite.',
      },
      {
        // Files stay on your device
        title: 'I file restano sul tuo dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'L’elaborazione avviene nel tuo browser. Il documento non viene mai caricato su un server, quindi non c’è nulla da eliminare in seguito.',
      },
      {
        // No sign-up, no watermark
        title: 'Nessuna registrazione, nessuna filigrana',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: 'Apri la pagina e inizia a lavorare. I risultati sono PDF puliti, senza alcun marchio aggiunto.',
      },
    ],
    faqs: [
      {
        // Can I save my own templates?
        q: 'Posso salvare i miei modelli?',
        // Download the generated PDF to keep it. Saving custom templates or syncing them across devices is not available.
        a: 'Scarica il PDF generato per conservarlo. Il salvataggio di modelli personalizzati o la loro sincronizzazione tra dispositivi non è disponibile.',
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
