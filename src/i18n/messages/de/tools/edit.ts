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
      // Edit PDF files online for free: change text, move or replace images, clean up scans, add shapes and signatures. Runs in your browser, nothing to install.
      description:
        'PDF online kostenlos bearbeiten: Text ändern, Bilder verschieben oder ersetzen, Scans bereinigen, Formen und Signaturen einfügen. Im Browser, ohne Installation.',
      // Online PDF Editor
      h1: 'Online-PDF-Editor',
      // Open a PDF in a desktop-class editing workspace. Add text boxes, images, shapes, highlights, comments, links and signatures, move and resize them, and move, replace or delete the pictures already on the page, even on scans. Then download the edited PDF — all on your device.
      intro:
        'Öffnen Sie ein PDF in einem Arbeitsbereich auf Desktop-Niveau. Fügen Sie Textfelder, Bilder, Formen, Markierungen, Kommentare, Links und Signaturen hinzu, verschieben und skalieren Sie sie und verschieben, ersetzen oder löschen Sie die Bilder, die schon auf der Seite sind, auch bei Scans. Laden Sie anschließend das bearbeitete PDF herunter – alles auf Ihrem Gerät.',
    },
    howTo: [
      // Open a PDF in the editor.
      'Öffnen Sie ein PDF im Editor.',
      // Choose a tool from the toolbar — text, highlight, draw, shape, image or signature — and click on the page.
      'Wählen Sie in der Werkzeugleiste ein Werkzeug aus – Text, Markierung, Zeichnen, Form, Bild oder Signatur – und klicken Sie auf die Seite.',
      // To change a picture already in the PDF, click it with Select & Move, then move, resize, replace or delete it. On a scanned page, the click takes the picture off the page first.
      'Um ein Bild zu ändern, das schon im PDF ist, klicken Sie es mit „Auswählen & verschieben“ an und verschieben, skalieren, ersetzen oder löschen Sie es. Auf einer gescannten Seite löst der Klick das Bild zuerst von der Seite.',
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
        // Works on scans and pictures
        title: 'Funktioniert auch bei Scans und Bildern',
        // Click a picture already in the PDF to move, resize, replace or delete it. On a scanned page, Whiteout rebuilds the paper from the paper around the area instead of leaving a white box, and ruled lines that cross it are kept.
        body: 'Klicken Sie ein Bild an, das schon im PDF ist, um es zu verschieben, zu skalieren, zu ersetzen oder zu löschen. Auf einer gescannten Seite baut „Weiß abdecken“ das Papier aus dem Papier rund um den Bereich neu auf, statt ein weißes Feld zu hinterlassen; Linien, die durch den Bereich laufen, bleiben erhalten.',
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
        // Can I move or replace an image in a PDF?
        q: 'Kann ich ein Bild in einem PDF verschieben oder ersetzen?',
        // Yes. With Select & Move, click one of the page’s own images, then move, resize, replace or delete it. A moved image is saved as the same image, not compressed again. On a scanned page, clicking a photo, logo or stamp takes it off the page so you can do the same.
        a: 'Ja. Klicken Sie mit „Auswählen & verschieben“ eines der Bilder der Seite an und verschieben, skalieren, ersetzen oder löschen Sie es. Ein verschobenes Bild wird als dasselbe Bild gespeichert, nicht erneut komprimiert. Auf einer gescannten Seite löst ein Klick auf ein Foto, Logo oder einen Stempel das Element von der Seite, sodass Sie dasselbe tun können.',
      },
      {
        // Can I remove something from a scanned PDF?
        q: 'Kann ich etwas aus einem gescannten PDF entfernen?',
        // Yes. Whiteout clears an area and rebuilds the paper from the paper around it, with no white box, and ruled lines that cross the area are kept. Changes on a scan are drawn over the scan and the original stays in the file underneath, so this is not a redaction: use Redact PDF to remove content for good. Text recognition can misread, so check what you change.
        a: 'Ja. „Weiß abdecken“ räumt einen Bereich und baut das Papier aus dem Papier rundherum neu auf, ohne weißes Feld; Linien, die durch den Bereich laufen, bleiben erhalten. Änderungen an einem Scan werden über den Scan gezeichnet, und das Original bleibt darunter in der Datei, daher ist das keine Schwärzung: Nutzen Sie „PDF schwärzen“, um Inhalte endgültig zu entfernen. Die Texterkennung kann sich irren, prüfen Sie deshalb, was Sie ändern.',
      },
      {
        // What if the PDF’s font lacks a letter I type?
        q: 'Was, wenn der Schrift des PDFs ein Buchstabe fehlt, den ich eingebe?',
        // A close look-alike font is used. In desktop Chrome and Edge you can let the editor use the same font from your computer instead: choose “Use this computer’s fonts” and allow the permission the browser asks for.
        a: 'Es wird eine sehr ähnliche Schrift verwendet. In Chrome und Edge am Desktop können Sie den Editor stattdessen dieselbe Schrift von Ihrem Computer nutzen lassen: Wählen Sie „Schriften dieses Computers verwenden“ und erlauben Sie die Berechtigung, die der Browser abfragt.',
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
      // Fix typos and update dates, names and prices in a PDF, scans included. Edit a whole paragraph, move it, add text, adjust font and colour. Runs in your browser.
      description:
        'Tippfehler korrigieren, Daten, Namen und Preise in einem PDF ändern, auch in Scans. Ganzen Absatz bearbeiten, verschieben, Text ergänzen, Schrift und Farbe anpassen. Im Browser.',
      // Edit PDF Text
      h1: 'PDF-Text bearbeiten',
      // Correct a typo, update a price or change a name. Click any text to edit its whole paragraph, or drag it somewhere else — the editor keeps the original size, colour and line breaks and uses the closest available font. Scanned pages work too: the editor reads them on your device.
      intro:
        'Korrigieren Sie einen Tippfehler, aktualisieren Sie einen Preis oder ändern Sie einen Namen. Klicken Sie auf einen Text, um den ganzen Absatz zu bearbeiten, oder ziehen Sie ihn an eine andere Stelle – der Editor behält Größe, Farbe und Zeilenumbrüche bei und verwendet die ähnlichste verfügbare Schrift. Gescannte Seiten funktionieren auch: Der Editor liest sie auf Ihrem Gerät.',
    },
    howTo: [
      // Open the PDF you need to change.
      'Öffnen Sie das PDF, das Sie ändern möchten.',
      // With Edit Text selected, click text to edit its paragraph, or drag it to move it; adjust font, size and colour in the Inspector.
      'Klicken Sie bei aktivem Werkzeug „Text bearbeiten“ auf einen Text, um den Absatz zu bearbeiten, oder ziehen Sie ihn, um ihn zu verschieben. Schriftart, Größe und Farbe passen Sie im Inspektor an.',
      // On a scan, click a line of text to change it, or click a picture to take it off the page and move, replace or delete it.
      'Klicken Sie bei einem Scan auf eine Textzeile, um sie zu ändern, oder auf ein Bild, um es von der Seite zu lösen und zu verschieben, zu ersetzen oder zu löschen.',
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
        // Works on scanned pages too
        title: 'Funktioniert auch auf gescannten Seiten',
        // On a scan, click a line to change it, click a picture to move or replace it, or use Whiteout to clear an area: the paper is rebuilt from the paper around it, so there is no white box.
        body: 'Klicken Sie bei einem Scan auf eine Zeile, um sie zu ändern, auf ein Bild, um es zu verschieben oder zu ersetzen, oder räumen Sie mit „Weiß abdecken“ einen Bereich: Das Papier wird aus dem Papier rundherum neu aufgebaut, also ohne weißes Feld.',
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
      {
        // Can I edit text inside a scanned picture on a normal page?
        q: 'Kann ich Text in einem gescannten Bild auf einer normalen Seite bearbeiten?',
        // Yes. On a page that has real text and a scanned picture, click the text inside the picture: the editor reads it on your device, and you then edit it like the text of a scan. It can misread, so check the line you change.
        a: 'Ja. Auf einer Seite mit echtem Text und einem gescannten Bild klicken Sie auf den Text im Bild: Der Editor liest ihn auf Ihrem Gerät, und Sie bearbeiten ihn dann wie den Text eines Scans. Er kann sich verlesen, prüfen Sie also die geänderte Zeile.',
      },
      {
        // Can I move or remove a picture in a scanned PDF?
        q: 'Kann ich in einem gescannten PDF ein Bild verschieben oder entfernen?',
        // Yes. Click a photo, logo or stamp on a scanned page and it comes off the page, so you can move it, resize it, replace it with another picture or delete it. In a text-based PDF, click one of the page’s images with Select & Move for the same choices; a moved image is saved as the same image, not compressed again.
        a: 'Ja. Klicken Sie auf einer gescannten Seite ein Foto, Logo oder einen Stempel an: Es löst sich von der Seite, und Sie können es verschieben, skalieren, durch ein anderes Bild ersetzen oder löschen. In einem textbasierten PDF klicken Sie mit „Auswählen & verschieben“ eines der Bilder der Seite an und haben dieselben Möglichkeiten; ein verschobenes Bild wird als dasselbe Bild gespeichert, nicht erneut komprimiert.',
      },
      {
        // Is the original removed when I change a scan?
        q: 'Wird das Original entfernt, wenn ich einen Scan ändere?',
        // No. Changes on a scan are drawn over the scan, and the original stays in the file underneath, so this is not a redaction. Use Redact PDF when content must be removed for good.
        a: 'Nein. Änderungen an einem Scan werden über den Scan gezeichnet, und das Original bleibt darunter in der Datei, daher ist das keine Schwärzung. Nutzen Sie „PDF schwärzen“, wenn Inhalte endgültig entfernt werden müssen.',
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
