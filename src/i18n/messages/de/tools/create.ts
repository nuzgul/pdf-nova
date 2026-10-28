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
};

export default tools;
