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
};

export default tools;
