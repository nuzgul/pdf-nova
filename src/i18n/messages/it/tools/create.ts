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
  'resume-invoice-report-maker': {
    // Resume, Invoice & Report Maker
    name: 'Generatore di CV, fatture e report',
    // Make a resume, an invoice or a report from ready designs with sample text, then download a PDF.
    summary:
      'Crea un CV, una fattura o un report da modelli pronti con testo di esempio, poi scarica un PDF.',
    // Start a Document
    cta: 'Inizia un documento',
    seo: {
      // Resume, Invoice & Report Maker — PDF Templates
      title: 'Generatore di CV, fatture e report — modelli PDF',
      // Make a resume, an invoice or a business report in minutes: pick one of 36 designs, replace the sample text and download a clean PDF. Free designs need no sign-up.
      description:
        'Crea un CV, una fattura o un report aziendale in pochi minuti: scegli uno dei 36 modelli, sostituisci il testo di esempio e scarica un PDF pulito. I modelli gratuiti non richiedono registrazione.',
      // Make a Resume, Invoice or Report
      h1: 'Crea un CV, una fattura o un report',
      // Pick a design, replace the sample text with your own and download a print-ready PDF. 15 designs are free; 21 Pro designs add cover pages, photos, sidebars and premium fonts.
      intro:
        'Scegli un modello, sostituisci il testo di esempio con il tuo e scarica un PDF pronto per la stampa. 15 modelli sono gratuiti; i 21 modelli Pro aggiungono copertine, foto, colonne laterali e font premium.',
    },
    howTo: [
      // Choose Resume, Invoice or Report and pick a design.
      'Scegli CV, Fattura o Report e un modello.',
      // Replace the sample text with your own details.
      'Sostituisci il testo di esempio con i tuoi dati.',
      // Preview it and download your PDF.
      'Controlla l’anteprima e scarica il PDF.',
    ],
    benefits: [
      {
        // 36 ready designs
        title: '36 modelli pronti',
        // Resumes, invoices and reports with sample text written for real jobs and businesses, ready to edit.
        body: 'CV, fatture e report con testo di esempio scritto per lavori e aziende reali, pronti da modificare.',
      },
      {
        // Files stay on your device
        title: 'I file restano sul tuo dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'L’elaborazione avviene nel tuo browser. Il documento non viene mai caricato su un server, quindi non c’è nulla da eliminare in seguito.',
      },
      {
        // Free and Pro designs
        title: 'Modelli gratuiti e Pro',
        // 15 designs are free with no sign-up. Pro designs add cover pages, photos, two-column layouts and premium fonts.
        body: '15 modelli sono gratuiti e senza registrazione. I modelli Pro aggiungono copertine, foto, impaginazioni a due colonne e font premium.',
      },
    ],
    faqs: [
      {
        // Are the templates free?
        q: 'I modelli sono gratuiti?',
        // Five designs of each type are free and need no account. The other seven of each type are part of the Pro plan; you can preview them for free.
        a: 'Cinque modelli per ogni tipo sono gratuiti e non richiedono un account. Gli altri sette di ogni tipo fanno parte del piano Pro; puoi vederne l’anteprima gratis.',
      },
      {
        // Can I add my photo or logo?
        q: 'Posso aggiungere la mia foto o il mio logo?',
        // Yes. Designs with a photo or logo area take a PNG or JPG of up to 5 MB. The picture stays on your device.
        a: 'Sì. I modelli con un’area per foto o logo accettano un PNG o JPG fino a 5 MB. L’immagine resta sul tuo dispositivo.',
      },
    ],
  },
};

export default tools;
