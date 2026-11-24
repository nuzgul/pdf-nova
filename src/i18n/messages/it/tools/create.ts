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
    name: 'Creatore di CV',
    // Build a resume section by section, check its ATS score and fix weak points with AI.
    summary: 'Crea un CV sezione per sezione, controlla il punteggio ATS e correggi i punti deboli con l’IA.',
    // Build My Resume
    cta: 'Crea il mio CV',
    seo: {
      // Resume Builder with ATS Score & AI Review
      title: 'Creatore di CV con punteggio ATS e revisione IA',
      // Build a clean resume from a simple form, download a print-ready PDF, rate an existing resume for ATS and let AI point out weak parts with rewrites.
      description: 'Crea un CV pulito da un semplice modulo, scarica un PDF pronto per la stampa, valuta un CV esistente per gli ATS e lascia che l’IA indichi le parti deboli con proposte di riscrittura.',
      // Resume Builder with ATS Check
      h1: 'Creatore di CV con controllo ATS',
      // Fill in your experience, education and skills, pick a design and download a PDF. Pro adds an ATS-safe design, an ATS score for any resume and an AI review that rewrites the weak parts.
      intro: 'Inserisci esperienza, formazione e competenze, scegli un design e scarica un PDF. Pro aggiunge un design compatibile con gli ATS, un punteggio ATS per qualsiasi CV e una revisione IA che riscrive le parti deboli.',
    },
    howTo: [
      // Fill in your details, or upload your current resume to rate it.
      'Inserisci i tuoi dati oppure carica il tuo CV attuale per valutarlo.',
      // Check the ATS score and apply the suggested fixes.
      'Controlla il punteggio ATS e applica le correzioni suggerite.',
      // Pick a design and download your PDF.
      'Scegli un design e scarica il tuo PDF.',
    ],
    benefits: [
      {
        // ATS score
        title: 'Punteggio ATS',
        // Eight checks that applicant tracking systems care about: readable text, sections, dates, bullets, length and job-ad keywords.
        body: 'Otto controlli che contano per i sistemi di gestione delle candidature: testo leggibile, sezioni, date, elenchi puntati, lunghezza e parole chiave dell’annuncio.',
      },
      {
        // AI weak-point review
        title: 'Revisione IA dei punti deboli',
        // AI finds the weak lines of your resume and writes a stronger version you can apply in one click.
        body: 'L’IA individua le righe deboli del tuo CV e scrive una versione più efficace che puoi applicare con un clic.',
      },
      {
        // Files stay on your device
        title: 'I tuoi file restano sul tuo dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'L’elaborazione avviene nel tuo browser. Il tuo documento non viene mai caricato su un server, quindi non c’è nulla da eliminare in seguito.',
      },
    ],
    faqs: [
      {
        // What is an ATS score?
        q: 'Che cos’è un punteggio ATS?',
        // Many employers read resumes with an applicant tracking system (ATS). The score shows how easily such a system can read your resume and how well it matches a job ad you paste.
        a: 'Molti datori di lavoro leggono i CV con un sistema di gestione delle candidature (ATS). Il punteggio mostra quanto facilmente un sistema simile legge il tuo CV e quanto corrisponde all’annuncio di lavoro che incolli.',
      },
      {
        // Is my resume sent anywhere?
        q: 'Il mio CV viene inviato da qualche parte?',
        // The form, the designs and the ATS score work on your device. Only the AI review sends the resume text to our AI provider, when you ask for it.
        a: 'Il modulo, i design e il punteggio ATS funzionano sul tuo dispositivo. Solo la revisione IA invia il testo del CV al nostro fornitore di IA, e solo quando la richiedi.',
      },
      {
        // What is free?
        q: 'Che cosa è gratuito?',
        // The form and the Free designs are free with no sign-up. The ATS-safe design, the ATS score and the AI review are part of the Pro plan.
        a: 'Il modulo e i design gratuiti sono gratuiti e senza registrazione. Il design compatibile con gli ATS, il punteggio ATS e la revisione IA fanno parte del piano Pro.',
      },
    ],
  },
  'invoice-generator': {
    // Invoice Generator
    name: 'Generatore di fatture',
    // Make invoices with VAT per line, totals in your currency, your signature and stamp.
    summary: 'Crea fatture con IVA per riga, totali nella tua valuta, la tua firma e il tuo timbro.',
    // Create an Invoice
    cta: 'Crea una fattura',
    seo: {
      // Free Invoice Generator with VAT & Signature
      title: 'Generatore di fatture gratuito con IVA e firma',
      // Create a professional PDF invoice: VAT or sales tax per line, automatic totals, currency set for your country, signature drawn on screen and your company stamp.
      description: 'Crea una fattura PDF professionale: IVA o imposta sulle vendite per riga, totali automatici, valuta impostata per il tuo paese, firma disegnata sullo schermo e timbro aziendale.',
      // Invoice Generator
      h1: 'Generatore di fatture',
      // Add your items and the tax, totals and currency are worked out for you. Sign on screen and download a PDF. Pro saves your signature to your account and adds your company stamp.
      intro: 'Aggiungi le voci e l’imposta, i totali e la valuta vengono calcolati per te. Firma sullo schermo e scarica un PDF. Pro salva la tua firma nel tuo account e aggiunge il timbro della tua azienda.',
    },
    howTo: [
      // Enter your business, your client and the items.
      'Inserisci la tua attività, il cliente e le voci.',
      // Check the VAT and totals, then sign the invoice.
      'Controlla l’IVA e i totali, poi firma la fattura.',
      // Download the PDF invoice.
      'Scarica la fattura in PDF.',
    ],
    benefits: [
      {
        // Tax worked out for you
        title: 'Imposte calcolate per te',
        // VAT, TVA, GST or sales tax per line, a breakdown per rate, discount and shipping, rounded correctly.
        body: 'IVA, GST o imposta sulle vendite per riga, riepilogo per aliquota, sconto e spedizione, con arrotondamenti corretti.',
      },
      {
        // Signature and stamp
        title: 'Firma e timbro',
        // Sign with your mouse or finger. Pro keeps your signature in your account and adds your stamp or seal.
        body: 'Firma con il mouse o con il dito. Pro conserva la tua firma nel tuo account e aggiunge il tuo timbro o sigillo.',
      },
      {
        // Files stay on your device
        title: 'I tuoi file restano sul tuo dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'L’elaborazione avviene nel tuo browser. Il tuo documento non viene mai caricato su un server, quindi non c’è nulla da eliminare in seguito.',
      },
    ],
    faqs: [
      {
        // How is the currency chosen?
        q: 'Come viene scelta la valuta?',
        // We guess your country from your connection and preset its currency, tax name and standard rate. You can change them at any time and we remember your choice.
        a: 'Deduciamo il tuo paese dalla connessione e preimpostiamo valuta, nome dell’imposta e aliquota standard. Puoi modificarli in qualsiasi momento e ricordiamo la tua scelta.',
      },
      {
        // Where is my signature stored?
        q: 'Dove viene conservata la mia firma?',
        // On your device unless you are on Pro and choose to save it to your account, so you can use it on any device. You can delete it at any time.
        a: 'Sul tuo dispositivo, a meno che tu non abbia Pro e scelga di salvarla nel tuo account per usarla su qualsiasi dispositivo. Puoi eliminarla in qualsiasi momento.',
      },
    ],
  },
};

export default tools;
