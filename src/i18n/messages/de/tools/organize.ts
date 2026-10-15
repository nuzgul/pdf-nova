import type { ToolDictionary } from '@/i18n/tools';

/**
 * de: tool text for the "organize" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/organize.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'merge-pdf': {
    // Merge PDF
    name: 'PDF zusammenfügen',
    // Combine multiple PDFs into a single document in the order you choose.
    summary: 'Mehrere PDFs in der von Ihnen gewählten Reihenfolge zu einem einzigen Dokument kombinieren.',
    // Merge Files
    cta: 'Dateien zusammenfügen',
    seo: {
      // Merge PDF Files Online — Free & Private
      title: 'PDF-Dateien online zusammenfügen – kostenlos & privat',
      // Combine multiple PDF files into one document in seconds. Reorder files, pick page ranges and merge in your browser — no upload, no sign-up, no watermark.
      description:
        'Fügen Sie mehrere PDFs in Sekunden zu einer Datei zusammen. Dateien sortieren, Seitenbereiche wählen – im Browser, ohne Upload, Anmeldung und Wasserzeichen.',
      // Merge PDF Files Online
      h1: 'PDF-Dateien online zusammenfügen',
      // Combine contracts, reports, scans and receipts into one tidy PDF. Drop in your files, drag them into the right order, choose which pages to include and download a single merged document.
      intro:
        'Führen Sie Verträge, Berichte, Scans und Belege zu einem übersichtlichen PDF zusammen. Ziehen Sie Ihre Dateien hinein, bringen Sie sie per Ziehen in die richtige Reihenfolge, wählen Sie die Seiten aus und laden Sie ein einziges zusammengefügtes Dokument herunter.',
    },
    howTo: [
      // Add two or more PDF files, or drop them onto the page.
      'Fügen Sie zwei oder mehr PDF-Dateien hinzu oder ziehen Sie sie auf die Seite.',
      // Drag the files into the order you want. Optionally limit each file to a page range such as 1-3, 5.
      'Ziehen Sie die Dateien in die gewünschte Reihenfolge. Optional können Sie jede Datei auf einen Seitenbereich wie 1-3, 5 beschränken.',
      // Select “Merge PDF” and download the combined file.
      'Wählen Sie „PDF zusammenfügen“ und laden Sie die kombinierte Datei herunter.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Ihre Dateien bleiben auf Ihrem Gerät',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Die Verarbeitung erfolgt in Ihrem Browser. Ihr Dokument wird nie auf einen Server hochgeladen, sodass Sie danach nichts löschen müssen.',
      },
      {
        // Pick exactly which pages
        title: 'Genau die gewünschten Seiten auswählen',
        // Use page ranges per file to leave out cover sheets, blank backs or appendices without a separate split step.
        body: 'Mit Seitenbereichen pro Datei lassen Sie Deckblätter, leere Rückseiten oder Anhänge weg – ohne separaten Teilungsschritt.',
      },
      {
        // Keeps pages intact
        title: 'Seiten bleiben unverändert',
        // Pages are copied as-is, so text stays selectable and vector graphics stay sharp. Nothing is re-rendered or re-compressed.
        body: 'Seiten werden unverändert kopiert, sodass Text markierbar bleibt und Vektorgrafiken scharf bleiben. Es wird nichts neu gerendert oder erneut komprimiert.',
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
        // Is Merge PDF free?
        q: 'Ist „PDF zusammenfügen“ kostenlos?',
        // Yes. Merge PDF is free to use without an account and does not add a watermark to your file.
        a: 'Ja. „PDF zusammenfügen“ ist ohne Konto kostenlos nutzbar und fügt Ihrer Datei kein Wasserzeichen hinzu.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Werden meine Dateien irgendwohin hochgeladen?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Nein. Dieses Werkzeug läuft vollständig in Ihrem Webbrowser mit JavaScript und Web Workers. Die Datei wird von Ihrem Gerät gelesen, im Arbeitsspeicher verarbeitet und wieder auf Ihrem Gerät gespeichert.',
      },
      {
        // How many PDFs can I merge at once?
        q: 'Wie viele PDFs kann ich auf einmal zusammenfügen?',
        // There is no fixed limit. Because merging happens in your browser, the practical limit is your device memory — dozens of typical documents merge in a few seconds.
        a: 'Es gibt kein festes Limit. Da das Zusammenfügen in Ihrem Browser erfolgt, ist der Arbeitsspeicher Ihres Geräts die praktische Grenze – Dutzende typischer Dokumente sind in wenigen Sekunden zusammengefügt.',
      },
      {
        // Can I merge only some pages of each PDF?
        q: 'Kann ich von jedem PDF nur einige Seiten zusammenfügen?',
        // Yes. Enter a page range for any file (for example 1-4, 7, 10-12) and only those pages are added to the merged document.
        a: 'Ja. Geben Sie für eine beliebige Datei einen Seitenbereich ein (zum Beispiel 1-4, 7, 10-12), und nur diese Seiten werden dem zusammengefügten Dokument hinzugefügt.',
      },
      {
        // Will merging reduce the quality of my PDFs?
        q: 'Verringert das Zusammenfügen die Qualität meiner PDFs?',
        // No. Pages are copied without re-rendering, so text, images and fonts are preserved exactly as they were.
        a: 'Nein. Die Seiten werden ohne erneutes Rendern kopiert, sodass Text, Bilder und Schriftarten exakt so erhalten bleiben, wie sie waren.',
      },
    ],
  },
  'split-pdf': {
    // Split PDF
    name: 'PDF teilen',
    // Extract page ranges or split every page into its own PDF.
    summary: 'Seitenbereiche extrahieren oder jede Seite in ein eigenes PDF aufteilen.',
    // Split Pages
    cta: 'Seiten teilen',
    seo: {
      // Split PDF — Separate Pages Online for Free
      title: 'PDF teilen – Seiten online kostenlos trennen',
      // Split a PDF into multiple files by page range, into fixed-size chunks or into single pages. Runs in your browser, so your document is never uploaded.
      description:
        'Teilen Sie ein PDF nach Seitenbereich, in Abschnitte fester Größe oder in einzelne Seiten auf. Läuft in Ihrem Browser, Ihr Dokument wird also nie hochgeladen.',
      // Split PDF Online
      h1: 'PDF online teilen',
      // Break a large PDF into smaller documents. Split by custom page ranges, into equal chunks, or burst every page into its own file — then download the parts individually or as a ZIP.
      intro:
        'Zerlegen Sie ein großes PDF in kleinere Dokumente. Teilen Sie nach eigenen Seitenbereichen, in gleich große Abschnitte oder machen Sie aus jeder Seite eine eigene Datei – und laden Sie die Teile einzeln oder als ZIP herunter.',
    },
    howTo: [
      // Choose the PDF you want to split.
      'Wählen Sie das PDF aus, das Sie teilen möchten.',
      // Pick a strategy: custom ranges (e.g. 1-5, 8, 12-24), every N pages, or one file per page.
      'Wählen Sie eine Methode: eigene Bereiche (z. B. 1-5, 8, 12-24), alle N Seiten oder eine Datei pro Seite.',
      // Select “Split PDF” and download the resulting files or a ZIP archive.
      'Wählen Sie „PDF teilen“ und laden Sie die entstandenen Dateien oder ein ZIP-Archiv herunter.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Ihre Dateien bleiben auf Ihrem Gerät',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Die Verarbeitung erfolgt in Ihrem Browser. Ihr Dokument wird nie auf einen Server hochgeladen, sodass Sie danach nichts löschen müssen.',
      },
      {
        // Flexible split modes
        title: 'Flexible Teilungsmodi',
        // Custom ranges, fixed-size chunks, odd/even pages or single pages — covering the common ways people need to break up a document.
        body: 'Eigene Bereiche, Abschnitte fester Größe, ungerade/gerade Seiten oder einzelne Seiten – damit decken Sie die gängigen Arten ab, ein Dokument aufzuteilen.',
      },
      {
        // One-click ZIP download
        title: 'ZIP-Download mit einem Klick',
        // When a split produces several files, download them together as a single ZIP archive with clear file names.
        body: 'Wenn beim Teilen mehrere Dateien entstehen, laden Sie sie gemeinsam als ein ZIP-Archiv mit eindeutigen Dateinamen herunter.',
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
        // Is Split PDF free?
        q: 'Ist „PDF teilen“ kostenlos?',
        // Yes. Split PDF is free to use without an account and does not add a watermark to your file.
        a: 'Ja. „PDF teilen“ ist ohne Konto kostenlos nutzbar und fügt Ihrer Datei kein Wasserzeichen hinzu.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Werden meine Dateien irgendwohin hochgeladen?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Nein. Dieses Werkzeug läuft vollständig in Ihrem Webbrowser mit JavaScript und Web Workers. Die Datei wird von Ihrem Gerät gelesen, im Arbeitsspeicher verarbeitet und wieder auf Ihrem Gerät gespeichert.',
      },
      {
        // How do I write page ranges?
        q: 'Wie gebe ich Seitenbereiche an?',
        // Separate ranges with commas. Use a hyphen for a range: “1-3, 5, 9-12” creates three files containing pages 1–3, page 5 and pages 9–12.
        a: 'Trennen Sie Bereiche durch Kommas. Verwenden Sie einen Bindestrich für einen Bereich: „1-3, 5, 9-12“ erzeugt drei Dateien mit den Seiten 1–3, Seite 5 und den Seiten 9–12.',
      },
      {
        // Does splitting change the content of my pages?
        q: 'Verändert das Teilen den Inhalt meiner Seiten?',
        // No. Pages are copied without modification, so text remains searchable and images keep their original quality.
        a: 'Nein. Die Seiten werden unverändert kopiert, sodass Text durchsuchbar bleibt und Bilder ihre ursprüngliche Qualität behalten.',
      },
    ],
  },
  'organize-pdf': {
    // Organize PDF
    name: 'PDF organisieren',
    // Reorder, rotate and delete pages with a visual thumbnail grid.
    summary: 'Seiten über ein visuelles Miniaturraster neu anordnen, drehen und löschen.',
    // Organize Pages
    cta: 'Seiten organisieren',
    seo: {
      // Organize PDF Pages — Reorder, Rotate & Delete
      title: 'PDF-Seiten organisieren – Sortieren, Drehen, Löschen',
      // Rearrange PDF pages by drag and drop, rotate sideways scans and remove pages you do not need. Visual page manager that runs privately in your browser.
      description:
        'Ordnen Sie PDF-Seiten per Drag-and-drop neu an, drehen Sie seitlich gescannte Seiten und entfernen Sie unnötige. Visueller Seitenmanager, privat im Browser.',
      // Organize PDF Pages
      h1: 'PDF-Seiten organisieren',
      // See every page as a thumbnail, then drag pages into a new order, rotate the ones that are sideways and delete the ones you do not need. Save the result as a new PDF.
      intro:
        'Sehen Sie jede Seite als Miniatur, ziehen Sie die Seiten in eine neue Reihenfolge, drehen Sie seitlich liegende Seiten und löschen Sie die, die Sie nicht brauchen. Speichern Sie das Ergebnis als neues PDF.',
    },
    howTo: [
      // Open your PDF — every page appears as a thumbnail.
      'Öffnen Sie Ihr PDF – jede Seite erscheint als Miniatur.',
      // Drag pages to reorder them, use the rotate buttons to fix orientation and remove any page you do not need.
      'Ziehen Sie Seiten, um sie neu zu ordnen, korrigieren Sie die Ausrichtung mit den Drehen-Schaltflächen und entfernen Sie alle Seiten, die Sie nicht brauchen.',
      // Select “Save PDF” to download the reorganized document.
      'Wählen Sie „PDF speichern“, um das neu organisierte Dokument herunterzuladen.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Ihre Dateien bleiben auf Ihrem Gerät',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Die Verarbeitung erfolgt in Ihrem Browser. Ihr Dokument wird nie auf einen Server hochgeladen, sodass Sie danach nichts löschen müssen.',
      },
      {
        // Visual page grid
        title: 'Visuelles Seitenraster',
        // Work with real page previews instead of page numbers, so it is obvious what you are moving or deleting.
        body: 'Arbeiten Sie mit echten Seitenvorschauen statt mit Seitenzahlen, sodass klar ist, was Sie verschieben oder löschen.',
      },
      {
        // Keyboard accessible
        title: 'Per Tastatur bedienbar',
        // Every action — move, rotate, delete — is available from the keyboard as well as by drag and drop.
        body: 'Jede Aktion – Verschieben, Drehen, Löschen – steht per Tastatur ebenso zur Verfügung wie per Drag-and-drop.',
      },
    ],
    faqs: [
      {
        // Is Organize PDF free?
        q: 'Ist „PDF organisieren“ kostenlos?',
        // Yes. Organize PDF is free to use without an account and does not add a watermark to your file.
        a: 'Ja. „PDF organisieren“ ist ohne Konto kostenlos nutzbar und fügt Ihrer Datei kein Wasserzeichen hinzu.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Werden meine Dateien irgendwohin hochgeladen?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Nein. Dieses Werkzeug läuft vollständig in Ihrem Webbrowser mit JavaScript und Web Workers. Die Datei wird von Ihrem Gerät gelesen, im Arbeitsspeicher verarbeitet und wieder auf Ihrem Gerät gespeichert.',
      },
      {
        // Can I undo a change?
        q: 'Kann ich eine Änderung rückgängig machen?',
        // Yes. Nothing is written until you save, and you can reset the page order at any time before downloading.
        a: 'Ja. Es wird nichts geschrieben, bevor Sie speichern, und Sie können die Seitenreihenfolge vor dem Herunterladen jederzeit zurücksetzen.',
      },
    ],
  },
  'rotate-pdf': {
    // Rotate PDF
    name: 'PDF drehen',
    // Rotate all pages or individual pages by 90°, 180° or 270°.
    summary: 'Alle Seiten oder einzelne Seiten um 90°, 180° oder 270° drehen.',
    // Rotate Pages
    cta: 'Seiten drehen',
    seo: {
      // Rotate PDF Pages Online — Free & Permanent
      title: 'PDF-Seiten online drehen – kostenlos & dauerhaft',
      // Rotate PDF pages permanently. Turn every page or just the sideways ones by 90° or 180°, preview the result and download — all in your browser.
      description:
        'Drehen Sie PDF-Seiten dauerhaft: alle oder nur die seitlich liegenden um 90° oder 180°. Ergebnis in der Vorschau prüfen und herunterladen – alles im Browser.',
      // Rotate PDF Pages
      h1: 'PDF-Seiten drehen',
      // Fix sideways or upside-down scans for good. Rotate the whole document at once or click individual pages to turn them, then save a PDF that opens the right way up everywhere.
      intro:
        'Korrigieren Sie seitlich oder auf dem Kopf liegende Scans endgültig. Drehen Sie das ganze Dokument auf einmal oder klicken Sie einzelne Seiten an, und speichern Sie ein PDF, das überall richtig herum geöffnet wird.',
    },
    howTo: [
      // Open the PDF with the pages you want to rotate.
      'Öffnen Sie das PDF mit den Seiten, die Sie drehen möchten.',
      // Rotate all pages at once, or select individual pages and rotate them left or right.
      'Drehen Sie alle Seiten auf einmal oder wählen Sie einzelne Seiten aus und drehen Sie sie nach links oder rechts.',
      // Select “Save PDF” to download the corrected file.
      'Wählen Sie „PDF speichern“, um die korrigierte Datei herunterzuladen.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Ihre Dateien bleiben auf Ihrem Gerät',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Die Verarbeitung erfolgt in Ihrem Browser. Ihr Dokument wird nie auf einen Server hochgeladen, sodass Sie danach nichts löschen müssen.',
      },
      {
        // Permanent rotation
        title: 'Dauerhafte Drehung',
        // The rotation is saved in the file itself, so the pages display correctly in every PDF reader and when printed.
        body: 'Die Drehung wird in der Datei selbst gespeichert, sodass die Seiten in jedem PDF-Reader und beim Drucken korrekt angezeigt werden.',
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
        // Is Rotate PDF free?
        q: 'Ist „PDF drehen“ kostenlos?',
        // Yes. Rotate PDF is free to use without an account and does not add a watermark to your file.
        a: 'Ja. „PDF drehen“ ist ohne Konto kostenlos nutzbar und fügt Ihrer Datei kein Wasserzeichen hinzu.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Werden meine Dateien irgendwohin hochgeladen?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Nein. Dieses Werkzeug läuft vollständig in Ihrem Webbrowser mit JavaScript und Web Workers. Die Datei wird von Ihrem Gerät gelesen, im Arbeitsspeicher verarbeitet und wieder auf Ihrem Gerät gespeichert.',
      },
      {
        // Is the rotation permanent?
        q: 'Ist die Drehung dauerhaft?',
        // Yes. The page rotation is written into the PDF you download, unlike the temporary “rotate view” option in most readers.
        a: 'Ja. Die Seitendrehung wird in das heruntergeladene PDF geschrieben – anders als bei der vorübergehenden Option „Ansicht drehen“ in den meisten Readern.',
      },
    ],
  },
  'delete-pdf-pages': {
    // Delete PDF Pages
    name: 'PDF-Seiten löschen',
    // Remove unwanted pages from a PDF and save the rest.
    summary: 'Unerwünschte Seiten aus einem PDF entfernen und den Rest speichern.',
    // Delete Pages
    cta: 'Seiten löschen',
    seo: {
      // Delete Pages from PDF — Remove Pages Online
      title: 'Seiten aus PDF löschen – Seiten online entfernen',
      // Remove pages from a PDF in a few clicks. Select the pages you do not need from thumbnails and download a clean copy. Private, free and no sign-up.
      description:
        'Löschen Sie PDF-Seiten mit wenigen Klicks. Wählen Sie unnötige Seiten in den Miniaturen und laden Sie eine saubere Kopie. Privat, kostenlos, ohne Anmeldung.',
      // Delete Pages from a PDF
      h1: 'Seiten aus einem PDF löschen',
      // Strip out cover sheets, blank pages, ads or confidential sections. Select pages visually from thumbnails and save a new PDF that contains only what you want to keep.
      intro:
        'Entfernen Sie Deckblätter, leere Seiten, Werbung oder vertrauliche Abschnitte. Wählen Sie Seiten visuell in den Miniaturen aus und speichern Sie ein neues PDF, das nur enthält, was Sie behalten möchten.',
    },
    howTo: [
      // Open the PDF you want to edit.
      'Öffnen Sie das PDF, das Sie bearbeiten möchten.',
      // Click the pages you want to remove (or type a range like 2-4, 9).
      'Klicken Sie auf die Seiten, die Sie entfernen möchten (oder geben Sie einen Bereich wie 2-4, 9 ein).',
      // Select “Save PDF” to download the document without those pages.
      'Wählen Sie „PDF speichern“, um das Dokument ohne diese Seiten herunterzuladen.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Ihre Dateien bleiben auf Ihrem Gerät',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Die Verarbeitung erfolgt in Ihrem Browser. Ihr Dokument wird nie auf einen Server hochgeladen, sodass Sie danach nichts löschen müssen.',
      },
      {
        // See before you delete
        title: 'Erst ansehen, dann löschen',
        // Thumbnails make it easy to confirm you are removing the right pages before anything is saved.
        body: 'Mit den Miniaturen können Sie leicht prüfen, ob Sie die richtigen Seiten entfernen, bevor etwas gespeichert wird.',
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
        // Is Delete PDF Pages free?
        q: 'Ist „PDF-Seiten löschen“ kostenlos?',
        // Yes. Delete PDF Pages is free to use without an account and does not add a watermark to your file.
        a: 'Ja. „PDF-Seiten löschen“ ist ohne Konto kostenlos nutzbar und fügt Ihrer Datei kein Wasserzeichen hinzu.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Werden meine Dateien irgendwohin hochgeladen?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Nein. Dieses Werkzeug läuft vollständig in Ihrem Webbrowser mit JavaScript und Web Workers. Die Datei wird von Ihrem Gerät gelesen, im Arbeitsspeicher verarbeitet und wieder auf Ihrem Gerät gespeichert.',
      },
      {
        // Does deleting pages reduce the file size?
        q: 'Verkleinert das Löschen von Seiten die Dateigröße?',
        // Usually, yes. Resources that were only used by the deleted pages — such as their images — are dropped from the new file.
        a: 'In der Regel ja. Ressourcen, die nur von den gelöschten Seiten verwendet wurden – etwa deren Bilder –, werden aus der neuen Datei entfernt.',
      },
    ],
  },
  'extract-pdf-pages': {
    // Extract PDF Pages
    name: 'PDF-Seiten extrahieren',
    // Pull selected pages out of a PDF into a new document.
    summary: 'Ausgewählte Seiten aus einem PDF in ein neues Dokument herausziehen.',
    // Extract Pages
    cta: 'Seiten extrahieren',
    seo: {
      // Extract Pages from PDF — Save Selected Pages
      title: 'Seiten aus PDF extrahieren – Auswahl speichern',
      // Extract specific pages from a PDF into a new file. Choose pages by number or range and download instantly. Works offline in your browser, free.
      description:
        'Extrahieren Sie bestimmte PDF-Seiten in eine neue Datei. Seiten nach Nummer oder Bereich wählen, sofort herunterladen. Läuft offline im Browser, kostenlos.',
      // Extract Pages from a PDF
      h1: 'Seiten aus einem PDF extrahieren',
      // Need just a few pages from a long document? Choose the pages you want — for example 3, 7-9 — and save them as a new, smaller PDF while leaving the original untouched.
      intro:
        'Sie brauchen nur ein paar Seiten aus einem langen Dokument? Wählen Sie die gewünschten Seiten – zum Beispiel 3, 7-9 – und speichern Sie sie als neues, kleineres PDF, während das Original unverändert bleibt.',
    },
    howTo: [
      // Open the PDF that contains the pages you need.
      'Öffnen Sie das PDF, das die benötigten Seiten enthält.',
      // Enter the pages to extract, such as 1-2, 6, 10-12, or select them from the thumbnails.
      'Geben Sie die zu extrahierenden Seiten ein, etwa 1-2, 6, 10-12, oder wählen Sie sie in den Miniaturen aus.',
      // Select “Extract pages” to download them as one new PDF.
      'Wählen Sie „Seiten extrahieren“, um sie als ein neues PDF herunterzuladen.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Ihre Dateien bleiben auf Ihrem Gerät',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Die Verarbeitung erfolgt in Ihrem Browser. Ihr Dokument wird nie auf einen Server hochgeladen, sodass Sie danach nichts löschen müssen.',
      },
      {
        // Original stays untouched
        title: 'Das Original bleibt unberührt',
        // A new file is created with the selected pages; your source document is never modified.
        body: 'Mit den ausgewählten Seiten wird eine neue Datei erstellt; Ihr Quelldokument wird nie verändert.',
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
        // Is Extract PDF Pages free?
        q: 'Ist „PDF-Seiten extrahieren“ kostenlos?',
        // Yes. Extract PDF Pages is free to use without an account and does not add a watermark to your file.
        a: 'Ja. „PDF-Seiten extrahieren“ ist ohne Konto kostenlos nutzbar und fügt Ihrer Datei kein Wasserzeichen hinzu.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Werden meine Dateien irgendwohin hochgeladen?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Nein. Dieses Werkzeug läuft vollständig in Ihrem Webbrowser mit JavaScript und Web Workers. Die Datei wird von Ihrem Gerät gelesen, im Arbeitsspeicher verarbeitet und wieder auf Ihrem Gerät gespeichert.',
      },
      {
        // What is the difference between extract and split?
        q: 'Was ist der Unterschied zwischen Extrahieren und Teilen?',
        // Extract saves the pages you choose into one new PDF. Split breaks a document into several files, for example one file per range or per page.
        a: 'Beim Extrahieren werden die gewählten Seiten in einem neuen PDF gespeichert. Beim Teilen wird ein Dokument in mehrere Dateien zerlegt, zum Beispiel eine Datei pro Bereich oder pro Seite.',
      },
    ],
  },
  'remove-blank-pages': {
    // Remove Blank Pages
    name: 'Leere Seiten entfernen',
    // Detect and remove empty pages — ideal for duplex scans.
    summary: 'Leere Seiten erkennen und entfernen – ideal für Duplex-Scans.',
    // Remove Blanks
    cta: 'Leerseiten entfernen',
    seo: {
      // Remove Blank Pages from PDF Automatically
      title: 'Leere Seiten automatisch aus PDF entfernen',
      // Automatically find and delete blank or nearly empty pages in scanned PDFs. Review detected pages, adjust sensitivity and download a clean file.
      description:
        'Finden und löschen Sie leere oder fast leere Seiten in gescannten PDFs automatisch. Erkannte Seiten prüfen, Empfindlichkeit anpassen und bereinigte Datei laden.',
      // Remove Blank Pages from PDF
      h1: 'Leere Seiten aus PDF entfernen',
      // Duplex scanners often capture empty backs of single-sided pages. This tool analyses every page, flags the blank ones for your review and removes them in one step.
      intro:
        'Duplex-Scanner erfassen oft die leeren Rückseiten einseitig bedruckter Blätter. Dieses Werkzeug analysiert jede Seite, markiert die leeren zur Kontrolle und entfernt sie in einem Schritt.',
    },
    howTo: [
      // Open a scanned or exported PDF.
      'Öffnen Sie ein gescanntes oder exportiertes PDF.',
      // Review the pages flagged as blank and adjust the sensitivity if needed — you can keep or remove any page manually.
      'Prüfen Sie die als leer markierten Seiten und passen Sie bei Bedarf die Empfindlichkeit an – Sie können jede Seite manuell behalten oder entfernen.',
      // Select “Remove blank pages” and download the cleaned PDF.
      'Wählen Sie „Leere Seiten entfernen“ und laden Sie das bereinigte PDF herunter.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Ihre Dateien bleiben auf Ihrem Gerät',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Die Verarbeitung erfolgt in Ihrem Browser. Ihr Dokument wird nie auf einen Server hochgeladen, sodass Sie danach nichts löschen müssen.',
      },
      {
        // Adjustable sensitivity
        title: 'Einstellbare Empfindlichkeit',
        // Pages with only scanner noise, faint bleed-through or a stray mark can still be detected by tuning the ink threshold.
        body: 'Seiten mit nur Scannerrauschen, schwachem Durchscheinen oder einem verirrten Fleck lassen sich durch Anpassen des Tintenschwellenwerts dennoch erkennen.',
      },
      {
        // You stay in control
        title: 'Sie behalten die Kontrolle',
        // Detected pages are shown for review first, so nothing important is removed by mistake.
        body: 'Erkannte Seiten werden zuerst zur Kontrolle angezeigt, sodass nichts Wichtiges versehentlich entfernt wird.',
      },
    ],
    faqs: [
      {
        // Is Remove Blank Pages free?
        q: 'Ist „Leere Seiten entfernen“ kostenlos?',
        // Yes. Remove Blank Pages is free to use without an account and does not add a watermark to your file.
        a: 'Ja. „Leere Seiten entfernen“ ist ohne Konto kostenlos nutzbar und fügt Ihrer Datei kein Wasserzeichen hinzu.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Werden meine Dateien irgendwohin hochgeladen?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Nein. Dieses Werkzeug läuft vollständig in Ihrem Webbrowser mit JavaScript und Web Workers. Die Datei wird von Ihrem Gerät gelesen, im Arbeitsspeicher verarbeitet und wieder auf Ihrem Gerät gespeichert.',
      },
      {
        // How does blank page detection work?
        q: 'Wie funktioniert die Erkennung leerer Seiten?',
        // Each page is rendered at low resolution in your browser and the share of non-white pixels is measured. Pages below the threshold you set are marked as blank.
        a: 'Jede Seite wird in Ihrem Browser in niedriger Auflösung gerendert und der Anteil nicht weißer Pixel gemessen. Seiten unterhalb des von Ihnen festgelegten Schwellenwerts werden als leer markiert.',
      },
    ],
  },
  'compress-pdf': {
    // Compress PDF
    name: 'PDF komprimieren',
    // Reduce PDF file size by optimising images and file structure.
    summary: 'PDF-Dateigröße durch Optimierung von Bildern und Dateistruktur verringern.',
    // Reduce Size
    cta: 'Größe verringern',
    seo: {
      // Compress PDF — Reduce PDF File Size Online
      title: 'PDF komprimieren – PDF-Dateigröße online verringern',
      // Make PDF files smaller for email and uploads. Choose a compression level, see the exact size saved and download — processed privately in your browser.
      description:
        'Verkleinern Sie PDF-Dateien für E-Mail und Uploads. Komprimierungsstufe wählen, exakte Ersparnis sehen und herunterladen – privat in Ihrem Browser verarbeitet.',
      // Compress PDF Files
      h1: 'PDF-Dateien komprimieren',
      // Shrink PDFs that are too large to email or upload. Images are resampled and recompressed and the file structure is optimised, while text stays sharp and selectable.
      intro:
        'Verkleinern Sie PDFs, die zu groß für E-Mail oder Upload sind. Bilder werden neu abgetastet und neu komprimiert und die Dateistruktur wird optimiert, während Text scharf und markierbar bleibt.',
    },
    howTo: [
      // Open the PDF you want to make smaller.
      'Öffnen Sie das PDF, das Sie verkleinern möchten.',
      // Choose a compression level: high quality, balanced or maximum compression.
      'Wählen Sie eine Komprimierungsstufe: hohe Qualität, ausgewogen oder maximale Komprimierung.',
      // Compare the before and after size and download the compressed PDF.
      'Vergleichen Sie die Größe vorher und nachher und laden Sie das komprimierte PDF herunter.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Ihre Dateien bleiben auf Ihrem Gerät',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Die Verarbeitung erfolgt in Ihrem Browser. Ihr Dokument wird nie auf einen Server hochgeladen, sodass Sie danach nichts löschen müssen.',
      },
      {
        // Smart image recompression
        title: 'Intelligente Bildkomprimierung',
        // Large photos and scans are downsampled to a sensible resolution for the chosen level; text and vector graphics are left untouched.
        body: 'Große Fotos und Scans werden für die gewählte Stufe auf eine sinnvolle Auflösung reduziert; Text und Vektorgrafiken bleiben unberührt.',
      },
      {
        // Honest results
        title: 'Ehrliche Ergebnisse',
        // You see the exact original and new size. If a file is already optimised, we tell you instead of producing a bigger file.
        body: 'Sie sehen die genaue Original- und die neue Größe. Ist eine Datei bereits optimiert, sagen wir Ihnen das, statt eine größere Datei zu erzeugen.',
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
        // Is Compress PDF free?
        q: 'Ist „PDF komprimieren“ kostenlos?',
        // Yes. Compress PDF is free to use without an account and does not add a watermark to your file.
        a: 'Ja. „PDF komprimieren“ ist ohne Konto kostenlos nutzbar und fügt Ihrer Datei kein Wasserzeichen hinzu.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Werden meine Dateien irgendwohin hochgeladen?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Nein. Dieses Werkzeug läuft vollständig in Ihrem Webbrowser mit JavaScript und Web Workers. Die Datei wird von Ihrem Gerät gelesen, im Arbeitsspeicher verarbeitet und wieder auf Ihrem Gerät gespeichert.',
      },
      {
        // How much smaller will my PDF get?
        q: 'Wie viel kleiner wird mein PDF?',
        // It depends on the content. Scanned and photo-heavy PDFs often shrink by 50–90%. Text-only PDFs are usually already compact and shrink less.
        a: 'Das hängt vom Inhalt ab. Gescannte und fotolastige PDFs werden oft um 50–90 % kleiner. Reine Text-PDFs sind meist schon kompakt und schrumpfen weniger.',
      },
      {
        // Will compression make text blurry?
        q: 'Wird Text durch die Komprimierung unscharf?',
        // No. Text and vector graphics are not rasterised or resampled — only embedded images are recompressed.
        a: 'Nein. Text und Vektorgrafiken werden weder gerastert noch neu abgetastet – nur eingebettete Bilder werden neu komprimiert.',
      },
    ],
  },
  'crop-pdf': {
    // Crop PDF
    name: 'PDF zuschneiden',
    // Trim margins and white space from PDF pages.
    summary: 'Ränder und Weißraum von PDF-Seiten abschneiden.',
    // Crop Pages
    cta: 'Seiten zuschneiden',
    seo: {
      // Crop PDF — Trim Margins & White Space Online
      title: 'PDF zuschneiden – Ränder & Weißraum online kürzen',
      // Crop PDF pages to remove wide margins, printer marks or white space. Set margins visually or in millimetres and apply to all pages. Free and private.
      description:
        'Schneiden Sie PDF-Seiten zu, um breite Ränder, Druckermarken oder Weißraum zu entfernen. Ränder visuell oder in Millimetern festlegen, auf alle Seiten anwenden.',
      // Crop PDF Pages
      h1: 'PDF-Seiten zuschneiden',
      // Trim excess margins so documents read better on phones and tablets, or cut away printer marks and scanner edges. Preview the crop box on your pages before saving.
      intro:
        'Kürzen Sie überschüssige Ränder, damit Dokumente auf Smartphones und Tablets besser lesbar sind, oder entfernen Sie Druckermarken und Scannerränder. Sehen Sie sich den Zuschneiderahmen vor dem Speichern in der Vorschau an.',
    },
    howTo: [
      // Open the PDF you want to crop.
      'Öffnen Sie das PDF, das Sie zuschneiden möchten.',
      // Set the top, bottom, left and right margins to trim, or drag the crop box on the preview.
      'Legen Sie den oberen, unteren, linken und rechten Rand fest, der abgeschnitten werden soll, oder ziehen Sie den Zuschneiderahmen in der Vorschau.',
      // Apply to all pages or the current page, then download the cropped PDF.
      'Wenden Sie die Einstellung auf alle Seiten oder die aktuelle Seite an und laden Sie das zugeschnittene PDF herunter.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Ihre Dateien bleiben auf Ihrem Gerät',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Die Verarbeitung erfolgt in Ihrem Browser. Ihr Dokument wird nie auf einen Server hochgeladen, sodass Sie danach nichts löschen müssen.',
      },
      {
        // Precise margins
        title: 'Präzise Ränder',
        // Enter exact values in millimetres or points for consistent results across every page.
        body: 'Geben Sie exakte Werte in Millimetern oder Punkten ein, um auf jeder Seite konsistente Ergebnisse zu erzielen.',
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
        // Is Crop PDF free?
        q: 'Ist „PDF zuschneiden“ kostenlos?',
        // Yes. Crop PDF is free to use without an account and does not add a watermark to your file.
        a: 'Ja. „PDF zuschneiden“ ist ohne Konto kostenlos nutzbar und fügt Ihrer Datei kein Wasserzeichen hinzu.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Werden meine Dateien irgendwohin hochgeladen?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Nein. Dieses Werkzeug läuft vollständig in Ihrem Webbrowser mit JavaScript und Web Workers. Die Datei wird von Ihrem Gerät gelesen, im Arbeitsspeicher verarbeitet und wieder auf Ihrem Gerät gespeichert.',
      },
      {
        // Does cropping delete the hidden content?
        q: 'Löscht das Zuschneiden den verborgenen Inhalt?',
        // Cropping sets the visible area of each page. Content outside the crop box is hidden in every PDF reader but not permanently erased — use Redact PDF to permanently remove sensitive content.
        a: 'Beim Zuschneiden wird der sichtbare Bereich jeder Seite festgelegt. Inhalte außerhalb des Zuschneiderahmens sind in jedem PDF-Reader verborgen, werden aber nicht dauerhaft gelöscht – nutzen Sie „PDF schwärzen“, um vertrauliche Inhalte endgültig zu entfernen.',
      },
    ],
  },
  'resize-pdf': {
    // Resize PDF Pages
    name: 'PDF-Seitengröße ändern',
    // Change page size to A4, US Letter, Legal and more.
    summary: 'Das Seitenformat auf A4, US Letter, Legal und weitere ändern.',
    // Resize Pages
    cta: 'Größe ändern',
    seo: {
      // Resize PDF Pages to A4, Letter or Legal
      title: 'PDF-Seitengröße ändern – A4, Letter oder Legal',
      // Change the page size of a PDF to A4, US Letter, Legal, A3 or a custom size. Content is scaled to fit without distortion. Runs in your browser.
      description:
        'Ändern Sie das Seitenformat eines PDFs auf A4, US Letter, Legal, A3 oder ein eigenes Format. Inhalt wird verzerrungsfrei angepasst. Läuft in Ihrem Browser.',
      // Resize PDF Pages
      h1: 'PDF-Seitengröße ändern',
      // Standardise documents with mixed page sizes, or convert between US Letter and A4 before printing. Each page is scaled proportionally and centred on the new page size.
      intro:
        'Vereinheitlichen Sie Dokumente mit gemischten Seitenformaten oder wandeln Sie vor dem Drucken zwischen US Letter und A4 um. Jede Seite wird proportional skaliert und auf dem neuen Seitenformat zentriert.',
    },
    howTo: [
      // Open the PDF you want to resize.
      'Öffnen Sie das PDF, dessen Größe Sie ändern möchten.',
      // Choose a target page size and orientation.
      'Wählen Sie ein Zielformat und die Ausrichtung.',
      // Select “Resize PDF” and download the result.
      'Wählen Sie „PDF-Größe ändern“ und laden Sie das Ergebnis herunter.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Ihre Dateien bleiben auf Ihrem Gerät',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Die Verarbeitung erfolgt in Ihrem Browser. Ihr Dokument wird nie auf einen Server hochgeladen, sodass Sie danach nichts löschen müssen.',
      },
      {
        // Scaled to fit
        title: 'An die Seite angepasst',
        // Content is scaled proportionally and centred, so nothing is stretched or cut off.
        body: 'Der Inhalt wird proportional skaliert und zentriert, sodass nichts gestreckt oder abgeschnitten wird.',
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
        // Is Resize PDF free?
        q: 'Ist „PDF-Seitengröße ändern“ kostenlos?',
        // Yes. Resize PDF is free to use without an account and does not add a watermark to your file.
        a: 'Ja. „PDF-Seitengröße ändern“ ist ohne Konto kostenlos nutzbar und fügt Ihrer Datei kein Wasserzeichen hinzu.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Werden meine Dateien irgendwohin hochgeladen?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Nein. Dieses Werkzeug läuft vollständig in Ihrem Webbrowser mit JavaScript und Web Workers. Die Datei wird von Ihrem Gerät gelesen, im Arbeitsspeicher verarbeitet und wieder auf Ihrem Gerät gespeichert.',
      },
      {
        // Will the text still be selectable?
        q: 'Bleibt der Text markierbar?',
        // Yes. Pages are scaled as vector content, so text stays sharp and selectable.
        a: 'Ja. Die Seiten werden als Vektorinhalt skaliert, sodass Text scharf und markierbar bleibt.',
      },
    ],
  },
};

export default tools;
