import type { ToolDictionary } from '@/i18n/tools';

/**
 * de: tool text for the "edit" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/edit.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'pdf-editor': {
    // PDF Editor
    name: 'PDF-Editor',
    // Full workspace to annotate, add text, images, shapes and signatures.
    summary:
      'Vollständiger Arbeitsbereich zum Kommentieren sowie zum Einfügen von Text, Bildern, Formen und Signaturen.',
    // Open Editor
    cta: 'Editor öffnen',
    seo: {
      // Free Online PDF Editor — Edit PDF, Add Text & Sign
      title: 'Online-PDF-Editor – Kommentieren, Text & Signatur',
      // Edit PDF files online for free: change existing text, add text, images, shapes, highlights, comments and signatures. Runs in your browser — nothing to install.
      description:
        'Vollwertiger PDF-Editor im Browser: Text, Bilder, Formen, Markierungen, Kommentare, Links und Signaturen einfügen. Mit Zoom und Rückgängig, ohne Installation.',
      // Online PDF Editor
      h1: 'Online-PDF-Editor',
      // Open any PDF in a desktop-class editing workspace. Add text boxes, images, shapes, highlights, comments, links and signatures, move and resize them, then download the edited PDF — all on your device.
      intro:
        'Öffnen Sie ein beliebiges PDF in einem Arbeitsbereich auf Desktop-Niveau. Fügen Sie Textfelder, Bilder, Formen, Markierungen, Kommentare, Links und Signaturen hinzu, verschieben und skalieren Sie sie und laden Sie anschließend das bearbeitete PDF herunter – alles auf Ihrem Gerät.',
    },
    howTo: [
      // Open a PDF in the editor.
      'Öffnen Sie ein PDF im Editor.',
      // Choose a tool from the toolbar — text, highlight, draw, shape, image or signature — and click on the page.
      'Wählen Sie in der Werkzeugleiste ein Werkzeug aus – Text, Markierung, Zeichnen, Form, Bild oder Signatur – und klicken Sie auf die Seite.',
      // Export the edited PDF when you are done.
      'Exportieren Sie das bearbeitete PDF, sobald Sie fertig sind.',
    ],
    benefits: [
      {
        // Everything in one place
        title: 'Alles an einem Ort',
        // Text, images, shapes, highlights, comments, links, whiteout and signatures share one workspace with undo/redo.
        body: 'Text, Bilder, Formen, Markierungen, Kommentare, Links, Abdeckfelder und Signaturen teilen sich einen Arbeitsbereich mit Rückgängig und Wiederholen.',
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
        // Do I need to install software?
        q: 'Muss ich Software installieren?',
        // No. The editor runs in modern browsers on Windows, macOS, Linux, ChromeOS, iPad and Android tablets.
        a: 'Nein. Der Editor läuft in modernen Browsern unter Windows, macOS, Linux, ChromeOS sowie auf iPads und Android-Tablets.',
      },
      {
        // Can I edit the existing text in a PDF?
        q: 'Kann ich den vorhandenen Text in einem PDF bearbeiten?',
        // Yes. Click text to edit its whole paragraph. Your new text uses the PDF’s own font when it has every character, else a matching or the closest available font (the editor says which). When you save, the original text is removed from the page; where that is not safe (for example text inside a shared page object) it is covered instead and stays in the file underneath, and the editor tells you so.
        a: 'Ja. Klicken Sie auf einen Text, um den gesamten Absatz zu bearbeiten. Ihr neuer Text verwendet die Schriftart des PDFs, sofern sie alle Zeichen enthält, andernfalls eine passende oder die ähnlichste verfügbare Schriftart (der Editor zeigt an, welche). Beim Speichern wird der ursprüngliche Text von der Seite entfernt. Wo das nicht sicher möglich ist (zum Beispiel bei Text in einem gemeinsam genutzten Seitenobjekt), wird er stattdessen abgedeckt und bleibt darunter in der Datei erhalten – der Editor weist Sie darauf hin.',
      },
      {
        // Is PDF Editor free?
        q: 'Ist der PDF-Editor kostenlos?',
        // Yes. PDF Editor is free to use without an account and does not add a watermark to your file.
        a: 'Ja. Der PDF-Editor ist ohne Konto kostenlos nutzbar und fügt Ihrer Datei kein Wasserzeichen hinzu.',
      },
    ],
  },
  'edit-pdf': {
    // Edit PDF Text
    name: 'PDF-Text bearbeiten',
    // Edit or move existing paragraphs, add new text, fix typos and update details.
    summary:
      'Vorhandene Absätze bearbeiten oder verschieben, neuen Text hinzufügen, Tippfehler korrigieren und Angaben aktualisieren.',
    // Launch Editor
    cta: 'Editor starten',
    seo: {
      // Edit PDF Text Online — Change Words & Fonts
      title: 'PDF-Text online bearbeiten – Wörter & Schriften ändern',
      // Fix typos and update dates, names and prices in a PDF. Edit a whole paragraph, move it, add new text and adjust font, size and colour. Runs in your browser.
      description:
        'Korrigieren Sie Tippfehler, Daten, Namen und Preise im PDF. Text anklicken, Absatz ändern oder verschieben, Schrift, Größe und Farbe anpassen. Im Browser.',
      // Edit PDF Text
      h1: 'PDF-Text bearbeiten',
      // Correct a typo, update a price or change a name. Click any text to edit its whole paragraph, or drag it somewhere else — the editor keeps the original size, colour and line breaks and uses the closest available font.
      intro:
        'Korrigieren Sie einen Tippfehler, aktualisieren Sie einen Preis oder ändern Sie einen Namen. Klicken Sie auf einen beliebigen Text, um den ganzen Absatz zu bearbeiten, oder ziehen Sie ihn an eine andere Stelle – der Editor behält Originalgröße, Farbe und Zeilenumbrüche bei und verwendet die ähnlichste verfügbare Schriftart.',
    },
    howTo: [
      // Open the PDF you need to change.
      'Öffnen Sie das PDF, das Sie ändern möchten.',
      // With Edit Text selected, click text to edit its paragraph, or drag it to move it; adjust font, size and colour in the Inspector.
      'Klicken Sie bei aktivem Werkzeug „Text bearbeiten“ auf einen Text, um den Absatz zu bearbeiten, oder ziehen Sie ihn, um ihn zu verschieben. Schriftart, Größe und Farbe passen Sie im Inspektor an.',
      // Save and download the updated PDF.
      'Speichern Sie das aktualisierte PDF und laden Sie es herunter.',
    ],
    benefits: [
      {
        // Edit whole paragraphs
        title: 'Ganze Absätze bearbeiten',
        // Paragraphs are detected on the page; click one to edit it in place with its size, colour and line breaks, or drag it to move it.
        body: 'Absätze werden auf der Seite erkannt. Klicken Sie auf einen, um ihn direkt mit Größe, Farbe und Zeilenumbrüchen zu bearbeiten, oder ziehen Sie ihn, um ihn zu verschieben.',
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
        // Can every PDF be edited?
        q: 'Lässt sich jedes PDF bearbeiten?',
        // Most PDFs, yes. PDFs created from text (for example exported from Word) have paragraphs you can edit or move. On a scanned page, the editor reads the lines on your device (OCR): click a line to change it, and the new words are drawn to look like the scan while the words you leave alone keep their own pixels. The old words stay in the picture underneath, and OCR can misread, so check the line you change. Text converted to shapes (outlines) cannot be edited as text.
        a: 'Die meisten, ja. PDFs, die aus Text erstellt wurden (zum Beispiel aus Word exportiert), enthalten Absätze, die Sie bearbeiten oder verschieben können. Auf einer gescannten Seite liest der Editor die Zeilen auf Ihrem Gerät (OCR): Klicken Sie auf eine Zeile, um sie zu ändern; die neuen Wörter werden passend zum Scan gezeichnet, und Wörter, die Sie nicht ändern, behalten ihre eigenen Pixel. Die alten Wörter bleiben im Bild darunter, und OCR kann sich irren – prüfen Sie daher die geänderte Zeile. In Formen (Konturen) umgewandelter Text lässt sich nicht als Text bearbeiten.',
      },
      {
        // Is the old text removed?
        q: 'Wird der alte Text entfernt?',
        // Usually yes: when you save, the original text of a paragraph you replaced is removed from the page content, so it can no longer be selected, searched or extracted. Text the editor cannot rewrite safely (inside a shared page object, text that also clips the page, or fonts it cannot read) is covered in the page colour instead and stays in the file underneath — the editor says “Covered, original kept underneath” before you save. Use Redact PDF when content must be removed permanently from images too.
        a: 'In der Regel ja: Beim Speichern wird der ursprüngliche Text eines ersetzten Absatzes aus dem Seiteninhalt entfernt, sodass er sich nicht mehr markieren, durchsuchen oder extrahieren lässt. Text, den der Editor nicht sicher neu schreiben kann (in einem gemeinsam genutzten Seitenobjekt, Text, der zugleich die Seite beschneidet, oder nicht lesbare Schriftarten), wird stattdessen in der Seitenfarbe abgedeckt und bleibt darunter in der Datei erhalten – vor dem Speichern zeigt der Editor „Abgedeckt, Original bleibt darunter erhalten“ an. Nutzen Sie „PDF schwärzen“, wenn Inhalte auch aus Bildern endgültig entfernt werden müssen.',
      },
    ],
  },
  'annotate-pdf': {
    // Annotate PDF
    name: 'PDF annotieren',
    // Highlight, comment, draw, add shapes, arrows and text on PDF pages.
    summary: 'Markieren, kommentieren, zeichnen sowie Formen, Pfeile und Text auf PDF-Seiten einfügen.',
    // Annotate
    cta: 'Annotieren',
    seo: {
      // Annotate PDF — Highlight, Comment & Draw
      title: 'PDF annotieren – Markieren, Kommentieren, Zeichnen',
      // Highlight text, add sticky-note comments, draw freehand, and add arrows, shapes and text to PDFs. Comments are standard PDF annotations that open in any reader.
      description:
        'Markieren Sie Text, kommentieren Sie, zeichnen Sie frei und ergänzen Sie Pfeile, Formen und Text. Kommentare sind Standard-PDF-Annotationen für jeden Reader.',
      // Annotate PDF Online
      h1: 'PDF online annotieren',
      // Review documents the way you would on paper: highlight key passages, leave comments, point things out with arrows and sketch notes in the margin.
      intro:
        'Prüfen Sie Dokumente so, wie Sie es auf Papier tun würden: markieren Sie wichtige Passagen, hinterlassen Sie Kommentare, weisen Sie mit Pfeilen auf Stellen hin und skizzieren Sie Notizen am Rand.',
    },
    howTo: [
      // Open the PDF you want to review.
      'Öffnen Sie das PDF, das Sie prüfen möchten.',
      // Choose Highlight, Comment, Draw, Arrow or a shape, and mark up the page.
      'Wählen Sie Markieren, Kommentar, Zeichnen, Pfeil oder eine Form und versehen Sie die Seite mit Anmerkungen.',
      // Download the annotated PDF to share it.
      'Laden Sie das annotierte PDF herunter, um es weiterzugeben.',
    ],
    benefits: [
      {
        // Works in every reader
        title: 'Funktioniert in jedem Reader',
        // Comments are saved as standard PDF note annotations; highlights, drawings and shapes are drawn onto the page, so they look the same everywhere.
        body: 'Kommentare werden als standardmäßige PDF-Notizannotationen gespeichert. Markierungen, Zeichnungen und Formen werden direkt auf die Seite gezeichnet und sehen deshalb überall gleich aus.',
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
        // Can other people see my comments?
        q: 'Können andere Personen meine Kommentare sehen?',
        // Yes. Everything you add is saved in the downloaded PDF, so anyone who opens it sees your highlights, drawings and comments.
        a: 'Ja. Alles, was Sie hinzufügen, wird im heruntergeladenen PDF gespeichert. Jeder, der es öffnet, sieht Ihre Markierungen, Zeichnungen und Kommentare.',
      },
    ],
  },
  'add-page-numbers': {
    // Add Page Numbers
    name: 'Seitenzahlen hinzufügen',
    // Number pages and add headers or footers with custom formats.
    summary: 'Seiten nummerieren sowie Kopf- oder Fußzeilen mit eigenen Formaten einfügen.',
    // Add Numbers
    cta: 'Zahlen hinzufügen',
    seo: {
      // Add Page Numbers to PDF — Headers & Footers
      title: 'Seitenzahlen in PDF einfügen – Kopf- & Fußzeilen',
      // Insert page numbers into a PDF with your choice of position, format and starting number. Add header or footer text such as a title or date. Free.
      description:
        'Fügen Sie Seitenzahlen in ein PDF ein – mit wählbarer Position, Format und Startnummer. Ergänzen Sie Kopf- oder Fußzeilentext wie Titel oder Datum. Kostenlos.',
      // Add Page Numbers to a PDF
      h1: 'Seitenzahlen zu einem PDF hinzufügen',
      // Number pages for print, legal filings or reports. Choose where numbers appear, the format (1, Page 1, Page 1 of 10) and where numbering starts, and add optional header or footer text.
      intro:
        'Nummerieren Sie Seiten für den Druck, für Schriftsätze oder für Berichte. Legen Sie fest, wo die Zahlen erscheinen, welches Format gilt (1, Seite 1, Seite 1 von 10) und wo die Nummerierung beginnt, und fügen Sie optional Text in der Kopf- oder Fußzeile hinzu.',
    },
    howTo: [
      // Open the PDF you want to number.
      'Öffnen Sie das PDF, das Sie nummerieren möchten.',
      // Choose the position, format, font size, margin and the page to start from.
      'Wählen Sie Position, Format, Schriftgröße, Rand und die Seite, ab der gezählt wird.',
      // Select “Add page numbers” and download the result.
      'Wählen Sie „Seitenzahlen hinzufügen“ und laden Sie das Ergebnis herunter.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Ihre Dateien bleiben auf Ihrem Gerät',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Die Verarbeitung erfolgt in Ihrem Browser. Ihr Dokument wird nie auf einen Server hochgeladen, sodass Sie danach nichts löschen müssen.',
      },
      {
        // Flexible formats
        title: 'Flexible Formate',
        // Use plain numbers, “Page X”, “Page X of Y” or your own pattern, and skip the cover page if you need to.
        body: 'Verwenden Sie einfache Zahlen, „Seite X“, „Seite X von Y“ oder ein eigenes Muster und überspringen Sie bei Bedarf das Deckblatt.',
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
        // Is Add Page Numbers free?
        q: 'Ist „Seitenzahlen hinzufügen“ kostenlos?',
        // Yes. Add Page Numbers is free to use without an account and does not add a watermark to your file.
        a: 'Ja. „Seitenzahlen hinzufügen“ ist ohne Konto kostenlos nutzbar und fügt Ihrer Datei kein Wasserzeichen hinzu.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Werden meine Dateien irgendwohin hochgeladen?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Nein. Dieses Werkzeug läuft vollständig in Ihrem Webbrowser mit JavaScript und Web Workers. Die Datei wird von Ihrem Gerät gelesen, im Arbeitsspeicher verarbeitet und wieder auf Ihrem Gerät gespeichert.',
      },
      {
        // Can I start numbering from a page other than 1?
        q: 'Kann ich die Nummerierung mit einer anderen Seite als 1 beginnen?',
        // Yes. Choose the first page to number and the number to start counting from — useful when a document has a cover or table of contents.
        a: 'Ja. Wählen Sie die erste zu nummerierende Seite und die Zahl, ab der gezählt wird – praktisch, wenn ein Dokument ein Deckblatt oder ein Inhaltsverzeichnis hat.',
      },
    ],
  },
  'add-header-footer': {
    // Add Header & Footer
    name: 'Kopf- & Fußzeile hinzufügen',
    // Add headers and footers with text, page numbers, dates or a logo.
    summary: 'Kopf- und Fußzeilen mit Text, Seitenzahlen, Datum oder Logo hinzufügen.',
    // Add Header & Footer
    cta: 'Kopf- & Fußzeile hinzufügen',
    seo: {
      // Add Header and Footer to PDF — Free & Private
      title: 'Kopf- und Fußzeile zu PDF hinzufügen — kostenlos & privat',
      // Add headers and footers to a PDF: text, page numbers, title, date, file name or a logo in six positions. Skip the first page or pick a page range. Free.
      description:
        'Fügen Sie einem PDF Kopf- und Fußzeilen hinzu: Text, Seitenzahlen, Titel, Datum, Dateiname oder Logo an sechs Positionen. Erste Seite auslassen oder Seitenbereich wählen. Kostenlos.',
      // Add a Header and Footer to a PDF
      h1: 'Kopf- und Fußzeile zu einem PDF hinzufügen',
      // Put a title, company name, confidentiality notice, date or logo at the top or bottom of every page. Choose left, centre or right, a different first page, and which pages get it.
      intro:
        'Setzen Sie einen Titel, Firmennamen, Vertraulichkeitshinweis, ein Datum oder Logo oben oder unten auf jede Seite. Wählen Sie links, Mitte oder rechts, eine abweichende erste Seite und welche Seiten sie erhalten.',
    },
    howTo: [
      // Open the PDF you want to add a header or footer to.
      'Öffnen Sie das PDF, das eine Kopf- oder Fußzeile erhalten soll.',
      // Fill the header and footer zones with text, page numbers, the date or a logo, or start from a preset.
      'Füllen Sie die Kopf- und Fußzeilenbereiche mit Text, Seitenzahlen, Datum oder Logo, oder beginnen Sie mit einer Vorlage.',
      // Select “Apply header & footer” and download the result.
      'Wählen Sie „Kopf- & Fußzeile anwenden“ und laden Sie das Ergebnis herunter.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Ihre Dateien bleiben auf Ihrem Gerät',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Die Verarbeitung erfolgt in Ihrem Browser. Ihr Dokument wird nie auf einen Server hochgeladen, sodass Sie danach nichts löschen müssen.',
      },
      {
        // Six zones, full control
        title: 'Sechs Bereiche, volle Kontrolle',
        // Left, centre and right in the header and footer, each with its own text, font, size and colour, plus a different first page and page ranges.
        body: 'Links, Mitte und rechts in Kopf- und Fußzeile, jeweils mit eigenem Text, eigener Schrift, Größe und Farbe, dazu eine abweichende erste Seite und Seitenbereiche.',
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
        // Is Add Header & Footer free?
        q: 'Ist Kopf- & Fußzeile hinzufügen kostenlos?',
        // Yes. Add Header & Footer is free to use without an account and does not add a watermark to your file.
        a: 'Ja. Kopf- & Fußzeile hinzufügen ist ohne Konto kostenlos nutzbar und fügt Ihrer Datei kein Wasserzeichen hinzu.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Werden meine Dateien irgendwohin hochgeladen?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Nein. Dieses Werkzeug läuft vollständig in Ihrem Webbrowser mit JavaScript und Web Workers. Die Datei wird von Ihrem Gerät gelesen, im Arbeitsspeicher verarbeitet und wieder auf Ihrem Gerät gespeichert.',
      },
      {
        // Can I leave the cover page without a header?
        q: 'Kann ich das Deckblatt ohne Kopfzeile lassen?',
        // Yes. Turn on a different first page and leave its zones empty, or choose a page range so only some pages get the header and footer.
        a: 'Ja. Aktivieren Sie eine abweichende erste Seite und lassen Sie deren Bereiche leer, oder wählen Sie einen Seitenbereich, damit nur bestimmte Seiten Kopf- und Fußzeile erhalten.',
      },
    ],
  },
};

export default tools;
