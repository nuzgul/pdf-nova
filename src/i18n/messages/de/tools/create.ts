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
    name: 'Lebenslauf-Ersteller',
    // Build a resume section by section, check its ATS score and fix weak points with AI.
    summary: 'Erstellen Sie Ihren Lebenslauf Abschnitt für Abschnitt, prüfen Sie den ATS-Score und verbessern Sie Schwachstellen mit KI.',
    // Build My Resume
    cta: 'Lebenslauf erstellen',
    seo: {
      // Resume Builder with ATS Score & AI Review
      title: 'Lebenslauf-Ersteller mit ATS-Score und KI-Prüfung',
      // Build a clean resume from a simple form, download a print-ready PDF, rate an existing resume for ATS and let AI point out weak parts with rewrites.
      description: 'Erstellen Sie mit einem einfachen Formular einen sauberen Lebenslauf, laden Sie ein druckfertiges PDF herunter, bewerten Sie einen bestehenden Lebenslauf für ATS und lassen Sie die KI schwache Stellen samt Umformulierungen aufzeigen.',
      // Resume Builder with ATS Check
      h1: 'Lebenslauf-Ersteller mit ATS-Check',
      // Fill in your experience, education and skills, pick a design and download a PDF. Pro adds an ATS-safe design, an ATS score for any resume and an AI review that rewrites the weak parts.
      intro: 'Tragen Sie Berufserfahrung, Ausbildung und Kenntnisse ein, wählen Sie ein Design und laden Sie ein PDF herunter. Pro bietet ein ATS-sicheres Design, einen ATS-Score für jeden Lebenslauf und eine KI-Prüfung, die schwache Stellen umschreibt.',
    },
    howTo: [
      // Fill in your details, or upload your current resume to rate it.
      'Tragen Sie Ihre Daten ein oder laden Sie Ihren aktuellen Lebenslauf zur Bewertung hoch.',
      // Check the ATS score and apply the suggested fixes.
      'Prüfen Sie den ATS-Score und übernehmen Sie die vorgeschlagenen Verbesserungen.',
      // Pick a design and download your PDF.
      'Wählen Sie ein Design und laden Sie Ihr PDF herunter.',
    ],
    benefits: [
      {
        // ATS score
        title: 'ATS-Score',
        // Eight checks that applicant tracking systems care about: readable text, sections, dates, bullets, length and job-ad keywords.
        body: 'Acht Prüfungen, auf die Bewerbermanagementsysteme achten: lesbarer Text, Abschnitte, Datumsangaben, Aufzählungen, Länge und Schlüsselwörter der Stellenanzeige.',
      },
      {
        // AI weak-point review
        title: 'KI-Prüfung der Schwachstellen',
        // AI finds the weak lines of your resume and writes a stronger version you can apply in one click.
        body: 'Die KI findet die schwachen Zeilen Ihres Lebenslaufs und schreibt eine stärkere Version, die Sie mit einem Klick übernehmen können.',
      },
      {
        // Files stay on your device
        title: 'Ihre Dateien bleiben auf Ihrem Gerät',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Die Verarbeitung erfolgt in Ihrem Browser. Ihr Dokument wird nie auf einen Server hochgeladen, daher gibt es danach nichts zu löschen.',
      },
    ],
    faqs: [
      {
        // What is an ATS score?
        q: 'Was ist ein ATS-Score?',
        // Many employers read resumes with an applicant tracking system (ATS). The score shows how easily such a system can read your resume and how well it matches a job ad you paste.
        a: 'Viele Arbeitgeber lesen Lebensläufe mit einem Bewerbermanagementsystem (ATS). Der Score zeigt, wie leicht ein solches System Ihren Lebenslauf lesen kann und wie gut er zu einer eingefügten Stellenanzeige passt.',
      },
      {
        // Is my resume sent anywhere?
        q: 'Wird mein Lebenslauf irgendwohin gesendet?',
        // The form, the designs and the ATS score work on your device. Only the AI review sends the resume text to our AI provider, when you ask for it.
        a: 'Das Formular, die Designs und der ATS-Score funktionieren auf Ihrem Gerät. Nur die KI-Prüfung sendet den Lebenslauftext an unseren KI-Anbieter, und zwar nur auf Ihren Wunsch.',
      },
      {
        // What is free?
        q: 'Was ist kostenlos?',
        // The form and the Free designs are free with no sign-up. The ATS-safe design, the ATS score and the AI review are part of the Pro plan.
        a: 'Das Formular und die kostenlosen Designs sind ohne Anmeldung kostenlos. Das ATS-sichere Design, der ATS-Score und die KI-Prüfung sind Teil des Pro-Tarifs.',
      },
    ],
  },
  'invoice-generator': {
    // Invoice Generator
    name: 'Rechnungsgenerator',
    // Make invoices with VAT per line, totals in your currency, your signature and stamp.
    summary: 'Erstellen Sie Rechnungen mit MwSt. je Position, Summen in Ihrer Währung, Ihrer Unterschrift und Ihrem Stempel.',
    // Create an Invoice
    cta: 'Rechnung erstellen',
    seo: {
      // Free Invoice Generator with VAT & Signature
      title: 'Kostenloser Rechnungsgenerator mit MwSt. und Unterschrift',
      // Create a professional PDF invoice: VAT or sales tax per line, automatic totals, currency set for your country, signature drawn on screen and your company stamp.
      description: 'Erstellen Sie eine professionelle PDF-Rechnung: MwSt. oder Umsatzsteuer je Position, automatische Summen, Währung passend zu Ihrem Land, am Bildschirm gezeichnete Unterschrift und Ihr Firmenstempel.',
      // Invoice Generator
      h1: 'Rechnungsgenerator',
      // Add your items and the tax, totals and currency are worked out for you. Sign on screen and download a PDF. Pro saves your signature to your account and adds your company stamp.
      intro: 'Fügen Sie Ihre Positionen hinzu, Steuer, Summen und Währung werden für Sie berechnet. Unterschreiben Sie am Bildschirm und laden Sie ein PDF herunter. Pro speichert Ihre Unterschrift in Ihrem Konto und fügt Ihren Firmenstempel hinzu.',
    },
    howTo: [
      // Enter your business, your client and the items.
      'Geben Sie Ihr Unternehmen, Ihren Kunden und die Positionen ein.',
      // Check the VAT and totals, then sign the invoice.
      'Prüfen Sie MwSt. und Summen und unterschreiben Sie die Rechnung.',
      // Download the PDF invoice.
      'Laden Sie die Rechnung als PDF herunter.',
    ],
    benefits: [
      {
        // Tax worked out for you
        title: 'Steuer automatisch berechnet',
        // VAT, TVA, GST or sales tax per line, a breakdown per rate, discount and shipping, rounded correctly.
        body: 'MwSt., GST oder Umsatzsteuer je Position, Aufschlüsselung nach Steuersatz, Rabatt und Versand, korrekt gerundet.',
      },
      {
        // Signature and stamp
        title: 'Unterschrift und Stempel',
        // Sign with your mouse or finger. Pro keeps your signature in your account and adds your stamp or seal.
        body: 'Unterschreiben Sie mit Maus oder Finger. Pro speichert Ihre Unterschrift in Ihrem Konto und fügt Ihren Stempel oder Ihr Siegel hinzu.',
      },
      {
        // Files stay on your device
        title: 'Ihre Dateien bleiben auf Ihrem Gerät',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Die Verarbeitung erfolgt in Ihrem Browser. Ihr Dokument wird nie auf einen Server hochgeladen, daher gibt es danach nichts zu löschen.',
      },
    ],
    faqs: [
      {
        // How is the currency chosen?
        q: 'Wie wird die Währung gewählt?',
        // We guess your country from your connection and preset its currency, tax name and standard rate. You can change them at any time and we remember your choice.
        a: 'Wir erkennen Ihr Land anhand Ihrer Verbindung und stellen Währung, Steuerbezeichnung und Normalsatz vorab ein. Sie können sie jederzeit ändern, und wir merken uns Ihre Auswahl.',
      },
      {
        // Where is my signature stored?
        q: 'Wo wird meine Unterschrift gespeichert?',
        // On your device unless you are on Pro and choose to save it to your account, so you can use it on any device. You can delete it at any time.
        a: 'Auf Ihrem Gerät, es sei denn, Sie nutzen Pro und speichern sie in Ihrem Konto, um sie auf jedem Gerät zu verwenden. Sie können sie jederzeit löschen.',
      },
    ],
  },
};

export default tools;
