import type { ToolDictionary } from '@/i18n/tools';

/**
 * de: tool text for the "sign-forms" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/sign-forms.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'fill-pdf-form': {
    // Fill PDF Form
    name: 'PDF-Formular ausfüllen',
    // Complete fillable PDF forms: text fields, checkboxes and dropdowns.
    summary: 'Ausfüllbare PDF-Formulare vervollständigen: Textfelder, Kontrollkästchen und Dropdowns.',
    // Fill Form
    cta: 'Formular ausfüllen',
    seo: {
      // Fill PDF Forms Online — Free & Private
      title: 'PDF-Formulare online ausfüllen – kostenlos & privat',
      // Fill in PDF forms online: type into text fields, tick checkboxes and choose options, then save or flatten the completed form. No printing required.
      description:
        'Füllen Sie PDF-Formulare online aus: Textfelder, Kontrollkästchen und Optionen. Ausgefülltes Formular speichern oder auf eine Ebene reduzieren. Ohne Ausdruck.',
      // Fill PDF Forms Online
      h1: 'PDF-Formulare online ausfüllen',
      // Complete application forms, tax forms and contracts without printing. Interactive fields are detected automatically; type your answers and download the completed PDF.
      intro:
        'Füllen Sie Anträge, Steuerformulare und Verträge ohne Drucken aus. Interaktive Felder werden automatisch erkannt; geben Sie Ihre Antworten ein und laden Sie das ausgefüllte PDF herunter.',
    },
    howTo: [
      // Open a fillable PDF form.
      'Öffnen Sie ein ausfüllbares PDF-Formular.',
      // Fill in the detected text fields, checkboxes, radio buttons and dropdowns.
      'Füllen Sie die erkannten Textfelder, Kontrollkästchen, Optionsfelder und Dropdowns aus.',
      // Download the completed form — optionally flattened so it cannot be changed.
      'Laden Sie das ausgefüllte Formular herunter – optional auf eine Ebene reduziert, sodass es nicht mehr geändert werden kann.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Ihre Dateien bleiben auf Ihrem Gerät',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Die Verarbeitung erfolgt in Ihrem Browser. Ihr Dokument wird nie auf einen Server hochgeladen, sodass Sie danach nichts löschen müssen.',
      },
      {
        // Optional flattening
        title: 'Optionales Reduzieren auf eine Ebene',
        // Flatten the form to turn your answers into regular page content that recipients cannot edit.
        body: 'Reduzieren Sie das Formular auf eine Ebene, damit Ihre Antworten zu normalem Seiteninhalt werden, den Empfänger nicht bearbeiten können.',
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
        // Are my files uploaded anywhere?
        q: 'Werden meine Dateien irgendwohin hochgeladen?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Nein. Dieses Werkzeug läuft vollständig in Ihrem Webbrowser mit JavaScript und Web Workers. Die Datei wird von Ihrem Gerät gelesen, im Arbeitsspeicher verarbeitet und wieder auf Ihrem Gerät gespeichert.',
      },
      {
        // What if my PDF has no fillable fields?
        q: 'Was, wenn mein PDF keine ausfüllbaren Felder hat?',
        // Use Edit PDF to type text, add check marks and sign anywhere on the page.
        a: 'Nutzen Sie den „PDF-Editor“, um Text einzugeben, Häkchen zu setzen und an beliebiger Stelle der Seite zu signieren.',
      },
      {
        // Which forms are supported?
        q: 'Welche Formulare werden unterstützt?',
        // Standard interactive (AcroForm) PDF forms: text fields, checkboxes, radio buttons, dropdowns and lists. Dynamic XFA-only forms need Adobe Acrobat or Reader. Answers are written with a Latin font, so other scripts are not supported yet.
        a: 'Standardmäßige interaktive PDF-Formulare (AcroForm): Textfelder, Kontrollkästchen, Optionsfelder, Dropdowns und Listen. Dynamische reine XFA-Formulare erfordern Adobe Acrobat oder Reader. Antworten werden mit einer lateinischen Schriftart geschrieben, andere Schriftsysteme werden daher noch nicht unterstützt.',
      },
    ],
  },
  'sign-pdf': {
    // Sign PDF
    name: 'PDF signieren',
    // Draw, type or upload your signature and place it on the PDF.
    summary: 'Ihre Unterschrift zeichnen, tippen oder hochladen und im PDF platzieren.',
    // Sign Document
    cta: 'Dokument signieren',
    seo: {
      // Sign PDF Online — Add Your Signature Free
      title: 'PDF online signieren – Unterschrift kostenlos hinzufügen',
      // Sign PDF documents online. Draw, type or upload a signature, place it anywhere on the page, add the date, and download the signed PDF.
      description:
        'Signieren Sie PDFs online: Unterschrift zeichnen, tippen oder hochladen, beliebig platzieren, Datum hinzufügen und das signierte PDF herunterladen.',
      // Sign a PDF Online
      h1: 'Ein PDF online signieren',
      // Sign contracts, forms and letters without printing and scanning. Create your signature by drawing, typing or uploading an image, then drag it into place on the page.
      intro:
        'Signieren Sie Verträge, Formulare und Briefe, ohne zu drucken und zu scannen. Erstellen Sie Ihre Unterschrift durch Zeichnen, Tippen oder Hochladen eines Bildes und ziehen Sie sie dann auf der Seite an die richtige Stelle.',
    },
    howTo: [
      // Open the PDF you need to sign.
      'Öffnen Sie das PDF, das Sie signieren müssen.',
      // Create your signature — draw it, type it or upload an image.
      'Erstellen Sie Ihre Unterschrift – zeichnen Sie sie, tippen Sie sie oder laden Sie ein Bild hoch.',
      // Place and resize it on the page, add a date if needed and download the signed PDF.
      'Platzieren Sie sie auf der Seite und ändern Sie ihre Größe, fügen Sie bei Bedarf ein Datum hinzu und laden Sie das signierte PDF herunter.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Ihre Dateien bleiben auf Ihrem Gerät',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Die Verarbeitung erfolgt in Ihrem Browser. Ihr Dokument wird nie auf einen Server hochgeladen, sodass Sie danach nichts löschen müssen.',
      },
      {
        // Draw, type or upload
        title: 'Zeichnen, tippen oder hochladen',
        // Use a mouse, trackpad, stylus or finger — or type your name in a handwriting style.
        body: 'Verwenden Sie Maus, Trackpad, Stift oder Finger – oder tippen Sie Ihren Namen in einer Handschriftschrift.',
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
        // Are my files uploaded anywhere?
        q: 'Werden meine Dateien irgendwohin hochgeladen?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Nein. Dieses Werkzeug läuft vollständig in Ihrem Webbrowser mit JavaScript und Web Workers. Die Datei wird von Ihrem Gerät gelesen, im Arbeitsspeicher verarbeitet und wieder auf Ihrem Gerät gespeichert.',
      },
      {
        // Is an electronic signature legally binding?
        q: 'Ist eine elektronische Signatur rechtsverbindlich?',
        // In many jurisdictions (including under the US ESIGN Act and the EU eIDAS regulation) simple electronic signatures are legally valid for most agreements. Some documents require advanced or qualified signatures — check the requirements for your document.
        a: 'In vielen Rechtsordnungen (unter anderem nach dem US-amerikanischen ESIGN Act und der EU-eIDAS-Verordnung) sind einfache elektronische Signaturen für die meisten Vereinbarungen rechtlich gültig. Manche Dokumente erfordern fortgeschrittene oder qualifizierte Signaturen – prüfen Sie die Anforderungen für Ihr Dokument.',
      },
      {
        // What is the difference between a signature image and a digital signature?
        q: 'Was ist der Unterschied zwischen einem Signaturbild und einer digitalen Signatur?',
        // A signature image shows your signature on the page — that is what this tool adds. A cryptographic digital signature additionally proves the document has not changed since signing; certificate-based signing is not available yet.
        a: 'Ein Signaturbild zeigt Ihre Unterschrift auf der Seite – das fügt dieses Werkzeug hinzu. Eine kryptografische digitale Signatur belegt zusätzlich, dass sich das Dokument seit dem Signieren nicht verändert hat; zertifikatsbasiertes Signieren ist noch nicht verfügbar.',
      },
    ],
  },
  'pdf-form-builder': {
    // PDF Form Builder
    name: 'PDF-Formularersteller',
    // Add fillable text fields, checkboxes and dropdowns to any PDF.
    summary: 'Ausfüllbare Textfelder, Kontrollkästchen und Dropdowns zu jedem PDF hinzufügen.',
    // Build Form
    cta: 'Formular erstellen',
    seo: {
      // Create Fillable PDF Forms — Form Builder
      title: 'Ausfüllbare PDF-Formulare erstellen – Formularersteller',
      // Turn any PDF into a fillable form. Add text fields, checkboxes, radio buttons and dropdowns, then share a form anyone can complete.
      description:
        'Machen Sie aus jedem PDF ein ausfüllbares Formular. Fügen Sie Textfelder, Kontrollkästchen, Optionsfelder und Dropdowns hinzu und teilen Sie es mit anderen.',
      // Create a Fillable PDF Form
      h1: 'Ein ausfüllbares PDF-Formular erstellen',
      // Convert a flat PDF into an interactive form. Drag fields onto the page, name them, set required fields and defaults, and download a standard AcroForm that works in readers that support AcroForms.
      intro:
        'Wandeln Sie ein flaches PDF in ein interaktives Formular um. Ziehen Sie Felder auf die Seite, benennen Sie sie, legen Sie Pflichtfelder und Standardwerte fest und laden Sie ein standardmäßiges AcroForm herunter, das in Readern funktioniert, die AcroForms unterstützen.',
    },
    howTo: [
      // Open the PDF you want to turn into a form.
      'Öffnen Sie das PDF, das Sie in ein Formular umwandeln möchten.',
      // Drag text fields, checkboxes, radio groups and dropdowns onto the page.
      'Ziehen Sie Textfelder, Kontrollkästchen, Optionsgruppen und Dropdowns auf die Seite.',
      // Configure each field and download the fillable PDF.
      'Konfigurieren Sie jedes Feld und laden Sie das ausfüllbare PDF herunter.',
    ],
    benefits: [
      {
        // Standard AcroForms
        title: 'Standardmäßige AcroForms',
        // Fields are standard PDF form fields, compatible with Acrobat, Preview, browsers and mobile PDF apps.
        body: 'Die Felder sind standardmäßige PDF-Formularfelder, kompatibel mit Acrobat, Vorschau, Browsern und mobilen PDF-Apps.',
      },
      {
        // Files stay on your device
        title: 'Ihre Dateien bleiben auf Ihrem Gerät',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Die Verarbeitung erfolgt in Ihrem Browser. Ihr Dokument wird nie auf einen Server hochgeladen, sodass Sie danach nichts löschen müssen.',
      },
    ],
    faqs: [
      {
        // Are my files uploaded anywhere?
        q: 'Werden meine Dateien irgendwohin hochgeladen?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Nein. Dieses Werkzeug läuft vollständig in Ihrem Webbrowser mit JavaScript und Web Workers. Die Datei wird von Ihrem Gerät gelesen, im Arbeitsspeicher verarbeitet und wieder auf Ihrem Gerät gespeichert.',
      },
      {
        // Can recipients fill the form without special software?
        q: 'Können Empfänger das Formular ohne Spezialsoftware ausfüllen?',
        // Yes. Any modern PDF reader, including the one built into web browsers, can fill standard PDF forms.
        a: 'Ja. Jeder moderne PDF-Reader, auch der in Webbrowser integrierte, kann standardmäßige PDF-Formulare ausfüllen.',
      },
    ],
  },
};

export default tools;
