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
  'resume-invoice-report-maker': {
    // Resume, Invoice & Report Maker
    name: 'Lebenslauf-, Rechnungs- & Berichtsgenerator',
    // Make a resume, an invoice or a report from ready designs with sample text, then download a PDF.
    summary:
      'Erstellen Sie einen Lebenslauf, eine Rechnung oder einen Bericht aus fertigen Designs mit Beispieltext und laden Sie ein PDF herunter.',
    // Start a Document
    cta: 'Dokument beginnen',
    seo: {
      // Resume, Invoice & Report Maker — PDF Templates
      title: 'Lebenslauf-, Rechnungs- & Berichtsgenerator — PDF-Vorlagen',
      // Make a resume, an invoice or a business report in minutes: pick one of 36 designs, replace the sample text and download a clean PDF. Free designs need no sign-up.
      description:
        'Erstellen Sie in wenigen Minuten einen Lebenslauf, eine Rechnung oder einen Geschäftsbericht: Wählen Sie eines von 36 Designs, ersetzen Sie den Beispieltext und laden Sie ein sauberes PDF herunter. Kostenlose Designs ohne Anmeldung.',
      // Make a Resume, Invoice or Report
      h1: 'Lebenslauf, Rechnung oder Bericht erstellen',
      // Pick a design, replace the sample text with your own and download a print-ready PDF. 15 designs are free; 21 Pro designs add cover pages, photos, sidebars and premium fonts.
      intro:
        'Wählen Sie ein Design, ersetzen Sie den Beispieltext durch Ihren eigenen und laden Sie ein druckfertiges PDF herunter. 15 Designs sind kostenlos; 21 Pro-Designs bieten Deckblätter, Fotos, Seitenleisten und Premium-Schriften.',
    },
    howTo: [
      // Choose Resume, Invoice or Report and pick a design.
      'Wählen Sie Lebenslauf, Rechnung oder Bericht und ein Design.',
      // Replace the sample text with your own details.
      'Ersetzen Sie den Beispieltext durch Ihre Angaben.',
      // Preview it and download your PDF.
      'Prüfen Sie die Vorschau und laden Sie Ihr PDF herunter.',
    ],
    benefits: [
      {
        // 36 ready designs
        title: '36 fertige Designs',
        // Resumes, invoices and reports with sample text written for real jobs and businesses, ready to edit.
        body: 'Lebensläufe, Rechnungen und Berichte mit Beispieltext für echte Berufe und Unternehmen, sofort bearbeitbar.',
      },
      {
        // Files stay on your device
        title: 'Ihre Dateien bleiben auf Ihrem Gerät',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Die Verarbeitung erfolgt in Ihrem Browser. Ihr Dokument wird nie auf einen Server hochgeladen, sodass Sie danach nichts löschen müssen.',
      },
      {
        // Free and Pro designs
        title: 'Kostenlose und Pro-Designs',
        // 15 designs are free with no sign-up. Pro designs add cover pages, photos, two-column layouts and premium fonts.
        body: '15 Designs sind kostenlos und ohne Anmeldung. Pro-Designs bieten Deckblätter, Fotos, zweispaltige Layouts und Premium-Schriften.',
      },
    ],
    faqs: [
      {
        // Are the templates free?
        q: 'Sind die Vorlagen kostenlos?',
        // Five designs of each type are free and need no account. The other seven of each type are part of the Pro plan; you can preview them for free.
        a: 'Fünf Designs jedes Typs sind kostenlos und brauchen kein Konto. Die anderen sieben jedes Typs gehören zum Pro-Tarif; die Vorschau ist kostenlos.',
      },
      {
        // Can I add my photo or logo?
        q: 'Kann ich mein Foto oder Logo einfügen?',
        // Yes. Designs with a photo or logo area take a PNG or JPG of up to 5 MB. The picture stays on your device.
        a: 'Ja. Designs mit Foto- oder Logobereich nehmen ein PNG oder JPG bis 5 MB an. Das Bild bleibt auf Ihrem Gerät.',
      },
    ],
  },
};

export default tools;
