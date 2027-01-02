import type { ToolDictionary } from '@/i18n/tools';

/**
 * de: tool text for the "convert" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/convert.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'pdf-to-word': {
    // PDF to Word
    name: 'PDF in Word',
    // Convert PDFs into editable Word (DOCX) documents.
    summary: 'PDFs in bearbeitbare Word-Dokumente (DOCX) umwandeln.',
    // Convert to DOCX
    cta: 'In DOCX umwandeln',
    seo: {
      // PDF to Word Converter — Editable DOCX
      title: 'PDF-in-Word-Konverter – bearbeitbares DOCX',
      // Convert PDF to an editable Word document in your browser. Paragraphs, headings, lists, bold and italic text and images become a DOCX you can edit.
      description:
        'Wandeln Sie PDF im Browser in ein bearbeitbares Word-Dokument um. Absätze, Überschriften, Listen, Fett- und Kursivtext sowie Bilder werden zu einer DOCX-Datei.',
      // Convert PDF to Word
      h1: 'PDF in Word umwandeln',
      // Turn a PDF back into an editable Word document. Text is rebuilt as real paragraphs, headings and lists, and embedded images are copied, so you can revise the content instead of retyping it.
      intro:
        'Machen Sie aus einem PDF wieder ein bearbeitbares Word-Dokument. Text wird als echte Absätze, Überschriften und Listen neu aufgebaut und eingebettete Bilder werden übernommen, sodass Sie den Inhalt überarbeiten können, statt ihn neu zu tippen.',
    },
    howTo: [
      // Open the PDF you want to convert.
      'Öffnen Sie das PDF, das Sie umwandeln möchten.',
      // Choose the pages and whether to include images.
      'Wählen Sie die Seiten und ob Bilder enthalten sein sollen.',
      // Download the Word document and open it in Word, Google Docs or LibreOffice.
      'Laden Sie das Word-Dokument herunter und öffnen Sie es in Word, Google Docs oder LibreOffice.',
    ],
    benefits: [
      {
        // Editable text, not text boxes
        title: 'Bearbeitbarer Text statt Textfelder',
        // Lines are joined into flowing paragraphs, with headings, bullet lists, bold and italic text rebuilt as Word formatting.
        body: 'Zeilen werden zu fließenden Absätzen zusammengefügt; Überschriften, Aufzählungen sowie fetter und kursiver Text werden als Word-Formatierung neu aufgebaut.',
      },
      {
        // Files stay on your device
        title: 'Ihre Dateien bleiben auf Ihrem Gerät',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Die Verarbeitung erfolgt in Ihrem Browser. Ihr Dokument wird nie auf einen Server hochgeladen, sodass Sie danach nichts löschen müssen.',
      },
      {
        // Works with Word and Google Docs
        title: 'Funktioniert mit Word und Google Docs',
        // The DOCX output opens in Microsoft Word, LibreOffice, Pages and Google Docs.
        body: 'Die DOCX-Ausgabe lässt sich in Microsoft Word, LibreOffice, Pages und Google Docs öffnen.',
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
        // Will the Word file look exactly like the PDF?
        q: 'Sieht die Word-Datei genauso aus wie das PDF?',
        // The text, headings, lists, bold/italic styling and images are kept. Tables, text colours, multi-column layouts and exact positions are not reproduced by the in-browser converter; the text flows as normal Word paragraphs instead.
        a: 'Text, Überschriften, Listen, Fett- und Kursivformatierung sowie Bilder bleiben erhalten. Tabellen, Textfarben, mehrspaltige Layouts und exakte Positionen werden vom Konverter im Browser nicht nachgebildet; der Text fließt stattdessen als normale Word-Absätze.',
      },
      {
        // Can I convert a scanned PDF to Word?
        q: 'Kann ich ein gescanntes PDF in Word umwandeln?',
        // Scanned PDFs contain pictures of text. Run OCR PDF first so the text is recognised, then convert the result to Word.
        a: 'Gescannte PDFs enthalten Bilder von Text. Führen Sie zuerst „OCR PDF“ aus, damit der Text erkannt wird, und wandeln Sie das Ergebnis dann in Word um.',
      },
    ],
  },
  'word-to-pdf': {
    // Word to PDF
    name: 'Word in PDF',
    // Convert DOC and DOCX files into PDFs that look the same everywhere.
    summary: 'DOC- und DOCX-Dateien in PDFs umwandeln, die überall gleich aussehen.',
    // Create PDF
    cta: 'PDF erstellen',
    seo: {
      // Word to PDF Converter — DOCX to PDF Online
      title: 'Word-in-PDF-Konverter – DOCX online in PDF umwandeln',
      // Convert Word documents (DOC, DOCX, ODT, RTF) to PDF with fonts, images and layout preserved. Share documents that look identical on every device.
      description:
        'Wandeln Sie Word-Dokumente (DOC, DOCX, ODT, RTF) in PDF um – mit erhaltenen Schriftarten, Bildern und Layout. Für Dokumente, die überall gleich aussehen.',
      // Convert Word to PDF
      h1: 'Word in PDF umwandeln',
      // Turn Word documents into PDFs that look the same on every screen and printer. Text, images, tables and page layout are kept, and the fonts used are embedded in the PDF.
      intro:
        'Machen Sie aus Word-Dokumenten PDFs, die auf jedem Bildschirm und jedem Drucker gleich aussehen. Text, Bilder, Tabellen und Seitenlayout bleiben erhalten, und die verwendeten Schriftarten werden im PDF eingebettet.',
    },
    howTo: [
      // Upload a DOC, DOCX, ODT or RTF file.
      'Laden Sie eine DOC-, DOCX-, ODT- oder RTF-Datei hoch.',
      // Wait a moment while it is converted.
      'Warten Sie einen Moment, bis die Datei umgewandelt ist.',
      // Download your PDF.
      'Laden Sie Ihr PDF herunter.',
    ],
    benefits: [
      {
        // Print-ready output
        title: 'Druckfertige Ausgabe',
        // Page size, margins and fonts are fixed in the PDF so the document prints the same everywhere.
        body: 'Seitengröße, Ränder und Schriftarten sind im PDF festgelegt, sodass das Dokument überall gleich gedruckt wird.',
      },
      {
        // Secure cloud processing
        title: 'Sichere Cloud-Verarbeitung',
        // This tool sends your file to a configured conversion service. PDF NOVA does not keep a document history; the selected provider has its own data-handling and retention terms.
        body: 'Dieses Werkzeug sendet Ihre Datei an einen konfigurierten Konvertierungsdienst. PDF NOVA führt keinen Dokumentverlauf; der gewählte Anbieter hat eigene Bedingungen zur Datenverarbeitung und Aufbewahrung.',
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
        // Is Word to PDF free?
        q: 'Ist „Word in PDF“ kostenlos?',
        // Yes. Word to PDF is free to use without an account and does not add a watermark to your file.
        a: 'Ja. „Word in PDF“ ist ohne Konto kostenlos nutzbar und fügt Ihrer Datei kein Wasserzeichen hinzu.',
      },
      {
        // Is it safe to upload my document?
        q: 'Ist es sicher, mein Dokument hochzuladen?',
        // Your file is sent to the configured conversion provider to produce the result. PDF NOVA does not save uploads to a document database or application logs. Its local conversion service removes temporary files after each request; external providers have their own retention terms.
        a: 'Ihre Datei wird an den konfigurierten Konvertierungsanbieter gesendet, um das Ergebnis zu erzeugen. PDF NOVA speichert Uploads weder in einer Dokumentdatenbank noch in Anwendungsprotokollen. Der lokale Konvertierungsdienst löscht temporäre Dateien nach jeder Anfrage; externe Anbieter haben eigene Aufbewahrungsbedingungen.',
      },
      {
        // Which formats are supported?
        q: 'Welche Formate werden unterstützt?',
        // DOC, DOCX, ODT and RTF files.
        a: 'DOC-, DOCX-, ODT- und RTF-Dateien.',
      },
      {
        // Why does a font look different?
        q: 'Warum sieht eine Schriftart anders aus?',
        // If a document uses a font that is not available on the conversion server, a similar font with the same spacing is used instead. Embed fonts in Word (File › Options › Save) for an exact match.
        a: 'Wenn ein Dokument eine Schriftart verwendet, die auf dem Konvertierungsserver nicht verfügbar ist, wird stattdessen eine ähnliche Schriftart mit gleichem Zeichenabstand verwendet. Betten Sie die Schriftarten in Word ein (Datei › Optionen › Speichern), um eine exakte Übereinstimmung zu erhalten.',
      },
    ],
  },
  'pdf-to-jpg': {
    // PDF to JPG
    name: 'PDF in JPG',
    // Convert each PDF page into a high-resolution JPG image.
    summary: 'Jede PDF-Seite in ein hochauflösendes JPG-Bild umwandeln.',
    // Convert to JPG
    cta: 'In JPG umwandeln',
    seo: {
      // PDF to JPG — Convert PDF Pages to Images
      title: 'PDF in JPG – PDF-Seiten in Bilder umwandeln',
      // Convert PDF pages to JPG images at 72, 150 or 300 DPI. Pick pages, set quality and download single images or a ZIP. Runs in your browser, no upload.
      description:
        'Wandeln Sie PDF-Seiten in JPG-Bilder mit 72, 150 oder 300 DPI um. Seiten und Qualität wählen, Bilder einzeln oder als ZIP laden. Im Browser, ohne Upload.',
      // Convert PDF to JPG
      h1: 'PDF in JPG umwandeln',
      // Save PDF pages as JPG images for slides, social posts, websites or messaging apps. Choose the resolution and quality, convert selected pages or the whole document.
      intro:
        'Speichern Sie PDF-Seiten als JPG-Bilder für Folien, Social-Media-Beiträge, Websites oder Messenger. Wählen Sie Auflösung und Qualität und wandeln Sie ausgewählte Seiten oder das gesamte Dokument um.',
    },
    howTo: [
      // Open the PDF you want to convert.
      'Öffnen Sie das PDF, das Sie umwandeln möchten.',
      // Choose the resolution (DPI), JPG quality and which pages to convert.
      'Wählen Sie die Auflösung (DPI), die JPG-Qualität und die umzuwandelnden Seiten.',
      // Download each image or all images as a ZIP file.
      'Laden Sie jedes Bild einzeln oder alle Bilder als ZIP-Datei herunter.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Ihre Dateien bleiben auf Ihrem Gerät',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Die Verarbeitung erfolgt in Ihrem Browser. Ihr Dokument wird nie auf einen Server hochgeladen, sodass Sie danach nichts löschen müssen.',
      },
      {
        // Up to 300 DPI
        title: 'Bis zu 300 DPI',
        // Render crisp images suitable for print and presentations, or smaller 72–150 DPI images for the web.
        body: 'Erzeugen Sie gestochen scharfe Bilder für Druck und Präsentationen oder kleinere Bilder mit 72–150 DPI für das Web.',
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
        // Is PDF to JPG free?
        q: 'Ist „PDF in JPG“ kostenlos?',
        // Yes. PDF to JPG is free to use without an account and does not add a watermark to your file.
        a: 'Ja. „PDF in JPG“ ist ohne Konto kostenlos nutzbar und fügt Ihrer Datei kein Wasserzeichen hinzu.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Werden meine Dateien irgendwohin hochgeladen?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Nein. Dieses Werkzeug läuft vollständig in Ihrem Webbrowser mit JavaScript und Web Workers. Die Datei wird von Ihrem Gerät gelesen, im Arbeitsspeicher verarbeitet und wieder auf Ihrem Gerät gespeichert.',
      },
      {
        // Which resolution should I choose?
        q: 'Welche Auflösung sollte ich wählen?',
        // 72–96 DPI is fine for screens and email, 150 DPI suits most documents, and 300 DPI is best for printing or zooming in on detail.
        a: '72–96 DPI genügen für Bildschirme und E-Mail, 150 DPI eignet sich für die meisten Dokumente, und 300 DPI ist ideal zum Drucken oder zum Hineinzoomen in Details.',
      },
    ],
  },
  'pdf-to-png': {
    // PDF to PNG
    name: 'PDF in PNG',
    // Convert PDF pages into lossless PNG images.
    summary: 'PDF-Seiten in verlustfreie PNG-Bilder umwandeln.',
    // Convert to PNG
    cta: 'In PNG umwandeln',
    seo: {
      // PDF to PNG — Lossless Page Images Online
      title: 'PDF in PNG – verlustfreie Seitenbilder online',
      // Convert PDF pages to lossless PNG images with sharp text and line art. Choose DPI and pages, download a ZIP. Processing stays on your device.
      description:
        'Wandeln Sie PDF-Seiten in verlustfreie PNG-Bilder mit scharfem Text um. Wählen Sie DPI und Seiten und laden Sie ein ZIP herunter. Alles bleibt auf Ihrem Gerät.',
      // Convert PDF to PNG
      h1: 'PDF in PNG umwandeln',
      // PNG keeps text, diagrams and screenshots perfectly sharp with no compression artefacts. Convert whole documents or selected pages at the resolution you need.
      intro:
        'PNG hält Text, Diagramme und Screenshots perfekt scharf, ohne Komprimierungsartefakte. Wandeln Sie ganze Dokumente oder ausgewählte Seiten in der benötigten Auflösung um.',
    },
    howTo: [
      // Open the PDF you want to convert.
      'Öffnen Sie das PDF, das Sie umwandeln möchten.',
      // Choose the resolution and pages to export.
      'Wählen Sie die Auflösung und die zu exportierenden Seiten.',
      // Download the PNG images individually or as a ZIP.
      'Laden Sie die PNG-Bilder einzeln oder als ZIP herunter.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Ihre Dateien bleiben auf Ihrem Gerät',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Die Verarbeitung erfolgt in Ihrem Browser. Ihr Dokument wird nie auf einen Server hochgeladen, sodass Sie danach nichts löschen müssen.',
      },
      {
        // Crisp text and diagrams
        title: 'Gestochen scharfer Text und Diagramme',
        // Lossless PNG output avoids the blurry edges JPG can introduce around text and line art.
        body: 'Die verlustfreie PNG-Ausgabe vermeidet die unscharfen Kanten, die JPG um Text und Strichzeichnungen erzeugen kann.',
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
        // Is PDF to PNG free?
        q: 'Ist „PDF in PNG“ kostenlos?',
        // Yes. PDF to PNG is free to use without an account and does not add a watermark to your file.
        a: 'Ja. „PDF in PNG“ ist ohne Konto kostenlos nutzbar und fügt Ihrer Datei kein Wasserzeichen hinzu.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Werden meine Dateien irgendwohin hochgeladen?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Nein. Dieses Werkzeug läuft vollständig in Ihrem Webbrowser mit JavaScript und Web Workers. Die Datei wird von Ihrem Gerät gelesen, im Arbeitsspeicher verarbeitet und wieder auf Ihrem Gerät gespeichert.',
      },
      {
        // PNG or JPG — which should I use?
        q: 'PNG oder JPG – was sollte ich verwenden?',
        // Use PNG for text, charts and diagrams where sharpness matters. Use JPG for photo-heavy pages where a smaller file size matters more.
        a: 'Verwenden Sie PNG für Text, Diagramme und Grafiken, bei denen es auf Schärfe ankommt. Verwenden Sie JPG für fotolastige Seiten, bei denen eine kleinere Dateigröße wichtiger ist.',
      },
    ],
  },
  'image-to-pdf': {
    // Image to PDF
    name: 'Bild in PDF',
    // Combine JPG, PNG and WebP images into a single PDF.
    summary: 'JPG-, PNG- und WebP-Bilder zu einem einzigen PDF zusammenfügen.',
    // Create PDF
    cta: 'PDF erstellen',
    seo: {
      // Image to PDF — Convert JPG & PNG to PDF
      title: 'Bild in PDF – JPG & PNG in PDF umwandeln',
      // Convert JPG, PNG, WebP and other images into one PDF. Reorder images, choose page size, orientation and margins. Free, fast and private.
      description:
        'Wandeln Sie JPG-, PNG-, WebP- und andere Bilder in ein PDF um. Reihenfolge, Seitengröße, Ausrichtung und Ränder wählbar. Kostenlos, schnell und privat.',
      // Convert Images to PDF
      h1: 'Bilder in PDF umwandeln',
      // Turn photos, screenshots and scanned pages into a single PDF. Arrange the images in order, pick a page size and margin, and download a document that is easy to share or print.
      intro:
        'Machen Sie aus Fotos, Screenshots und gescannten Seiten ein einziges PDF. Ordnen Sie die Bilder in der gewünschten Reihenfolge an, wählen Sie Seitengröße und Rand und laden Sie ein Dokument herunter, das sich leicht teilen oder drucken lässt.',
    },
    howTo: [
      // Add your images (JPG, PNG, WebP, GIF or BMP).
      'Fügen Sie Ihre Bilder hinzu (JPG, PNG, WebP, GIF oder BMP).',
      // Drag them into order and choose page size, orientation and margins.
      'Ziehen Sie sie in die richtige Reihenfolge und wählen Sie Seitengröße, Ausrichtung und Ränder.',
      // Select “Create PDF” to download the document.
      'Wählen Sie „PDF erstellen“, um das Dokument herunterzuladen.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Ihre Dateien bleiben auf Ihrem Gerät',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Die Verarbeitung erfolgt in Ihrem Browser. Ihr Dokument wird nie auf einen Server hochgeladen, sodass Sie danach nichts löschen müssen.',
      },
      {
        // Fit to any page size
        title: 'Passend für jede Seitengröße',
        // Keep each image at its natural size or fit it onto A4 or US Letter pages with even margins.
        body: 'Behalten Sie jedes Bild in seiner natürlichen Größe oder passen Sie es mit gleichmäßigen Rändern an A4- oder US-Letter-Seiten an.',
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
        // Is Image to PDF free?
        q: 'Ist „Bild in PDF“ kostenlos?',
        // Yes. Image to PDF is free to use without an account and does not add a watermark to your file.
        a: 'Ja. „Bild in PDF“ ist ohne Konto kostenlos nutzbar und fügt Ihrer Datei kein Wasserzeichen hinzu.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Werden meine Dateien irgendwohin hochgeladen?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Nein. Dieses Werkzeug läuft vollständig in Ihrem Webbrowser mit JavaScript und Web Workers. Die Datei wird von Ihrem Gerät gelesen, im Arbeitsspeicher verarbeitet und wieder auf Ihrem Gerät gespeichert.',
      },
      {
        // Which image formats can I use?
        q: 'Welche Bildformate kann ich verwenden?',
        // JPG/JPEG, PNG, WebP, GIF (first frame) and BMP. JPG images are embedded without re-compression to preserve quality.
        a: 'JPG/JPEG, PNG, WebP, GIF (erstes Einzelbild) und BMP. JPG-Bilder werden ohne erneute Komprimierung eingebettet, um die Qualität zu erhalten.',
      },
    ],
  },
  'pdf-to-excel': {
    // PDF to Excel
    name: 'PDF in Excel',
    // Extract tables from PDFs into editable Excel spreadsheets.
    summary: 'Tabellen aus PDFs in bearbeitbare Excel-Tabellen extrahieren.',
    // Convert to XLSX
    cta: 'In XLSX umwandeln',
    seo: {
      // PDF to Excel Converter — Tables to XLSX
      title: 'PDF-in-Excel-Konverter – Tabellen als XLSX',
      // Convert PDF tables into editable Excel spreadsheets in your browser. Rows and columns are detected and numbers become real cells you can sum and sort.
      description:
        'Wandeln Sie PDF-Tabellen im Browser in bearbeitbare Excel-Tabellen um. Zeilen und Spalten werden erkannt, Zahlen werden zu echten, sortierbaren Zellen.',
      // Convert PDF to Excel
      h1: 'PDF in Excel umwandeln',
      // Stop retyping numbers from bank statements, invoices and reports. Tables are detected from how the text lines up and exported as rows and columns in an Excel workbook — on your device.
      intro:
        'Schluss mit dem Abtippen von Zahlen aus Kontoauszügen, Rechnungen und Berichten. Tabellen werden an der Ausrichtung des Texts erkannt und als Zeilen und Spalten in eine Excel-Arbeitsmappe exportiert – auf Ihrem Gerät.',
    },
    howTo: [
      // Open the PDF containing tables.
      'Öffnen Sie das PDF mit den Tabellen.',
      // Choose one sheet per page or one sheet for everything, and which pages to convert.
      'Wählen Sie ein Blatt pro Seite oder ein Blatt für alles sowie die umzuwandelnden Seiten.',
      // Check the preview and download the XLSX workbook.
      'Prüfen Sie die Vorschau und laden Sie die XLSX-Arbeitsmappe herunter.',
    ],
    benefits: [
      {
        // Real cells, not images
        title: 'Echte Zellen, keine Bilder',
        // Numbers land in separate cells as real numbers (1,250.00, (300) and 12% included), so formulas, sorting and filtering work straight away.
        body: 'Zahlen landen als echte Zahlen in einzelnen Zellen (auch 1,250.00, (300) und 12%), sodass Formeln, Sortieren und Filtern sofort funktionieren.',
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
        // Does it work with scanned statements?
        q: 'Funktioniert das mit gescannten Kontoauszügen?',
        // Scanned PDFs need OCR first so the numbers can be read. Digitally created PDFs convert directly.
        a: 'Gescannte PDFs benötigen zuerst OCR, damit die Zahlen gelesen werden können. Digital erstellte PDFs werden direkt umgewandelt.',
      },
      {
        // Will merged cells and borders be kept?
        q: 'Bleiben verbundene Zellen und Rahmen erhalten?',
        // No. Columns are found from how the text lines up; cell borders, colours and merged cells are not copied. Text outside tables is kept in column A in reading order.
        a: 'Nein. Spalten werden an der Ausrichtung des Texts erkannt; Zellrahmen, Farben und verbundene Zellen werden nicht übernommen. Text außerhalb von Tabellen bleibt in Spalte A in Lesereihenfolge erhalten.',
      },
    ],
  },
  'excel-to-pdf': {
    // Excel to PDF
    name: 'Excel in PDF',
    // Convert spreadsheets into print-ready PDF pages.
    summary: 'Tabellen in druckfertige PDF-Seiten umwandeln.',
    // Create PDF
    cta: 'PDF erstellen',
    seo: {
      // Excel to PDF Converter — XLSX to PDF
      title: 'Excel-in-PDF-Konverter – XLSX in PDF',
      // Convert Excel workbooks (XLS, XLSX, ODS, CSV) to PDF with gridlines, formatting and page breaks intact. Share spreadsheets that anyone can open.
      description:
        'Wandeln Sie Excel-Arbeitsmappen (XLS, XLSX, ODS, CSV) in PDF um – mit Gitternetzlinien, Formatierung und Seitenumbrüchen. Für Tabellen, die jeder öffnen kann.',
      // Convert Excel to PDF
      h1: 'Excel in PDF umwandeln',
      // Share spreadsheets as PDFs that open anywhere and cannot be accidentally edited. Formatting, column widths and page breaks from your workbook are respected.
      intro:
        'Geben Sie Tabellen als PDFs weiter, die überall geöffnet werden und nicht versehentlich bearbeitet werden können. Formatierung, Spaltenbreiten und Seitenumbrüche Ihrer Arbeitsmappe werden berücksichtigt.',
    },
    howTo: [
      // Upload an XLS, XLSX, ODS or CSV file.
      'Laden Sie eine XLS-, XLSX-, ODS- oder CSV-Datei hoch.',
      // Wait for the conversion.
      'Warten Sie auf die Umwandlung.',
      // Download the PDF.
      'Laden Sie das PDF herunter.',
    ],
    benefits: [
      {
        // Respects print settings
        title: 'Berücksichtigt Druckeinstellungen',
        // Print areas, page orientation and scaling defined in the workbook are used for the PDF pages.
        body: 'Druckbereiche, Seitenausrichtung und Skalierung aus der Arbeitsmappe werden für die PDF-Seiten übernommen.',
      },
      {
        // Secure cloud processing
        title: 'Sichere Cloud-Verarbeitung',
        // This tool sends your file to a configured conversion service. PDF NOVA does not keep a document history; the selected provider has its own data-handling and retention terms.
        body: 'Dieses Werkzeug sendet Ihre Datei an einen konfigurierten Konvertierungsdienst. PDF NOVA führt keinen Dokumentverlauf; der gewählte Anbieter hat eigene Bedingungen zur Datenverarbeitung und Aufbewahrung.',
      },
    ],
    faqs: [
      {
        // Is Excel to PDF free?
        q: 'Ist „Excel in PDF“ kostenlos?',
        // Yes. Excel to PDF is free to use without an account and does not add a watermark to your file.
        a: 'Ja. „Excel in PDF“ ist ohne Konto kostenlos nutzbar und fügt Ihrer Datei kein Wasserzeichen hinzu.',
      },
      {
        // Is it safe to upload my document?
        q: 'Ist es sicher, mein Dokument hochzuladen?',
        // Your file is sent to the configured conversion provider to produce the result. PDF NOVA does not save uploads to a document database or application logs. Its local conversion service removes temporary files after each request; external providers have their own retention terms.
        a: 'Ihre Datei wird an den konfigurierten Konvertierungsanbieter gesendet, um das Ergebnis zu erzeugen. PDF NOVA speichert Uploads weder in einer Dokumentdatenbank noch in Anwendungsprotokollen. Der lokale Konvertierungsdienst löscht temporäre Dateien nach jeder Anfrage; externe Anbieter haben eigene Aufbewahrungsbedingungen.',
      },
    ],
  },
  'pdf-to-powerpoint': {
    // PDF to PowerPoint
    name: 'PDF in PowerPoint',
    // Turn PDF pages into PowerPoint slides with editable text boxes.
    summary: 'PDF-Seiten in PowerPoint-Folien mit bearbeitbaren Textfeldern umwandeln.',
    // Convert to PPTX
    cta: 'In PPTX umwandeln',
    seo: {
      // PDF to PowerPoint — Convert PDF to Editable PPTX
      title: 'PDF in PowerPoint – in bearbeitbares PPTX umwandeln',
      // Convert PDF pages into PowerPoint slides in your browser. Text comes back as editable text boxes in its original size, weight, colour and position.
      description:
        'Wandeln Sie PDF-Seiten in Ihrem Browser in PowerPoint-Folien um. Text kommt als bearbeitbare Textfelder in Originalgröße, -stärke, -farbe und -position zurück.',
      // Convert PDF to PowerPoint
      h1: 'PDF in PowerPoint umwandeln',
      // Got a deck only as a PDF? Turn every page into a slide with the text in real text boxes you can edit, while pictures and backgrounds stay exactly where they were. The conversion runs on your device.
      intro:
        'Sie haben eine Präsentation nur als PDF? Machen Sie aus jeder Seite eine Folie, deren Text in echten, bearbeitbaren Textfeldern steht, während Bilder und Hintergründe genau dort bleiben, wo sie waren. Die Umwandlung läuft auf Ihrem Gerät.',
    },
    howTo: [
      // Open the PDF presentation.
      'Öffnen Sie die PDF-Präsentation.',
      // Choose editable text or an exact picture of each page, and which pages to convert.
      'Wählen Sie bearbeitbaren Text oder ein exaktes Bild jeder Seite sowie die umzuwandelnden Seiten.',
      // Download the PPTX and open it in PowerPoint, Keynote or Google Slides.
      'Laden Sie die PPTX-Datei herunter und öffnen Sie sie in PowerPoint, Keynote oder Google Slides.',
    ],
    benefits: [
      {
        // Editable slides
        title: 'Bearbeitbare Folien',
        // Text is lifted off the page and placed back in text boxes with the original size, weight and colour, so you can change wording without rebuilding slides.
        body: 'Text wird von der Seite abgelöst und in Textfeldern mit Originalgröße, -stärke und -farbe wieder eingesetzt, sodass Sie Formulierungen ändern können, ohne Folien neu aufzubauen.',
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
        // Are pictures, charts and shapes editable too?
        q: 'Sind Bilder, Diagramme und Formen ebenfalls bearbeitbar?',
        // No. Text becomes editable text boxes; pictures, shapes, charts and backgrounds stay together as one picture behind the text. Choose “Exact look” if you only need to present the pages.
        a: 'Nein. Text wird zu bearbeitbaren Textfeldern; Bilder, Formen, Diagramme und Hintergründe bleiben als ein gemeinsames Bild hinter dem Text zusammen. Wählen Sie „Exakte Optik“, wenn Sie die Seiten nur präsentieren möchten.',
      },
      {
        // Will the fonts match?
        q: 'Stimmen die Schriftarten überein?',
        // Fonts embedded in the PDF are replaced by the closest font installed with PowerPoint (for example Helvetica becomes Arial), so line widths can differ slightly from the original.
        a: 'In das PDF eingebettete Schriftarten werden durch die ähnlichste mit PowerPoint installierte Schriftart ersetzt (zum Beispiel wird aus Helvetica Arial), sodass sich Zeilenbreiten geringfügig vom Original unterscheiden können.',
      },
      {
        // Does it work with scanned PDFs?
        q: 'Funktioniert das auch mit gescannten PDFs?',
        // Scanned pages are kept as pictures. Run OCR PDF first if you need their text to be editable.
        a: 'Gescannte Seiten bleiben als Bilder erhalten. Führen Sie zuerst „OCR PDF“ aus, wenn deren Text bearbeitbar sein soll.',
      },
    ],
  },
  'powerpoint-to-pdf': {
    // PowerPoint to PDF
    name: 'PowerPoint in PDF',
    // Publish PPT and PPTX decks as crisp PDF slides.
    summary: 'PPT- und PPTX-Präsentationen als gestochen scharfe PDF-Folien veröffentlichen.',
    // Create PDF
    cta: 'PDF erstellen',
    seo: {
      // PowerPoint to PDF — Convert PPTX to PDF
      title: 'PowerPoint in PDF – PPTX in PDF umwandeln',
      // Convert PowerPoint presentations (PPT, PPTX, ODP) to PDF. Slides keep their fonts, images and layout — ideal for sharing handouts and board packs.
      description:
        'Wandeln Sie PowerPoint-Präsentationen (PPT, PPTX, ODP) in PDF um. Folien behalten Schriftarten, Bilder und Layout – ideal für Handouts und Gremienunterlagen.',
      // Convert PowerPoint to PDF
      h1: 'PowerPoint in PDF umwandeln',
      // Share presentations as PDFs that look the same on every device, even without PowerPoint installed. Each slide becomes one crisp PDF page.
      intro:
        'Geben Sie Präsentationen als PDFs weiter, die auf jedem Gerät gleich aussehen, auch ohne installiertes PowerPoint. Jede Folie wird zu einer gestochen scharfen PDF-Seite.',
    },
    howTo: [
      // Upload a PPT, PPTX or ODP file.
      'Laden Sie eine PPT-, PPTX- oder ODP-Datei hoch.',
      // Wait for the conversion.
      'Warten Sie auf die Umwandlung.',
      // Download the PDF.
      'Laden Sie das PDF herunter.',
    ],
    benefits: [
      {
        // One slide per page
        title: 'Eine Folie pro Seite',
        // Each slide is converted to a page with vector text, so it stays sharp when zoomed or printed.
        body: 'Jede Folie wird in eine Seite mit Vektortext umgewandelt, sodass sie beim Zoomen oder Drucken scharf bleibt.',
      },
      {
        // Secure cloud processing
        title: 'Sichere Cloud-Verarbeitung',
        // This tool sends your file to a configured conversion service. PDF NOVA does not keep a document history; the selected provider has its own data-handling and retention terms.
        body: 'Dieses Werkzeug sendet Ihre Datei an einen konfigurierten Konvertierungsdienst. PDF NOVA führt keinen Dokumentverlauf; der gewählte Anbieter hat eigene Bedingungen zur Datenverarbeitung und Aufbewahrung.',
      },
    ],
    faqs: [
      {
        // Is PowerPoint to PDF free?
        q: 'Ist „PowerPoint in PDF“ kostenlos?',
        // Yes. PowerPoint to PDF is free to use without an account and does not add a watermark to your file.
        a: 'Ja. „PowerPoint in PDF“ ist ohne Konto kostenlos nutzbar und fügt Ihrer Datei kein Wasserzeichen hinzu.',
      },
      {
        // Is it safe to upload my document?
        q: 'Ist es sicher, mein Dokument hochzuladen?',
        // Your file is sent to the configured conversion provider to produce the result. PDF NOVA does not save uploads to a document database or application logs. Its local conversion service removes temporary files after each request; external providers have their own retention terms.
        a: 'Ihre Datei wird an den konfigurierten Konvertierungsanbieter gesendet, um das Ergebnis zu erzeugen. PDF NOVA speichert Uploads weder in einer Dokumentdatenbank noch in Anwendungsprotokollen. Der lokale Konvertierungsdienst löscht temporäre Dateien nach jeder Anfrage; externe Anbieter haben eigene Aufbewahrungsbedingungen.',
      },
    ],
  },
  'html-to-pdf': {
    // HTML to PDF
    name: 'HTML in PDF',
    // Convert an uploaded HTML file into a PDF.
    summary: 'Eine hochgeladene HTML-Datei in ein PDF umwandeln.',
    // Convert Page
    cta: 'Seite umwandeln',
    seo: {
      // HTML to PDF — Convert an HTML File
      title: 'HTML in PDF – HTML-Datei umwandeln',
      // Upload an HTML file and convert it to PDF through the configured conversion service. Page size and margins use the provider defaults.
      description:
        'Laden Sie eine HTML-Datei hoch und wandeln Sie sie über den konfigurierten Dienst in PDF um. Seitengröße und Ränder entsprechen den Anbieter-Standards.',
      // Convert HTML to PDF
      h1: 'HTML in PDF umwandeln',
      // Convert a saved HTML file into a PDF for sharing or offline reading. Upload the file to the configured conversion service; URL capture and custom page settings are not available yet.
      intro:
        'Wandeln Sie eine gespeicherte HTML-Datei in ein PDF zum Teilen oder Offline-Lesen um. Laden Sie die Datei zum konfigurierten Konvertierungsdienst hoch; URL-Erfassung und eigene Seiteneinstellungen sind noch nicht verfügbar.',
    },
    howTo: [
      // Upload an HTML file.
      'Laden Sie eine HTML-Datei hoch.',
      // Select Convert & Download to use the provider defaults.
      'Wählen Sie „Konvertieren & herunterladen“, um die Standardeinstellungen des Anbieters zu verwenden.',
      // Review the downloaded PDF.
      'Prüfen Sie das heruntergeladene PDF.',
    ],
    benefits: [
      {
        // PDF from saved HTML
        title: 'PDF aus gespeichertem HTML',
        // Convert a local HTML file without installing a desktop converter. External images, fonts and styles depend on what the conversion service can access.
        body: 'Wandeln Sie eine lokale HTML-Datei um, ohne einen Desktop-Konverter zu installieren. Externe Bilder, Schriftarten und Stile hängen davon ab, worauf der Konvertierungsdienst zugreifen kann.',
      },
      {
        // Secure cloud processing
        title: 'Sichere Cloud-Verarbeitung',
        // This tool sends your file to a configured conversion service. PDF NOVA does not keep a document history; the selected provider has its own data-handling and retention terms.
        body: 'Dieses Werkzeug sendet Ihre Datei an einen konfigurierten Konvertierungsdienst. PDF NOVA führt keinen Dokumentverlauf; der gewählte Anbieter hat eigene Bedingungen zur Datenverarbeitung und Aufbewahrung.',
      },
    ],
    faqs: [
      {
        // Is HTML to PDF free?
        q: 'Ist „HTML in PDF“ kostenlos?',
        // Yes. HTML to PDF is free to use without an account and does not add a watermark to your file.
        a: 'Ja. „HTML in PDF“ ist ohne Konto kostenlos nutzbar und fügt Ihrer Datei kein Wasserzeichen hinzu.',
      },
      {
        // Is it safe to upload my document?
        q: 'Ist es sicher, mein Dokument hochzuladen?',
        // Your file is sent to the configured conversion provider to produce the result. PDF NOVA does not save uploads to a document database or application logs. Its local conversion service removes temporary files after each request; external providers have their own retention terms.
        a: 'Ihre Datei wird an den konfigurierten Konvertierungsanbieter gesendet, um das Ergebnis zu erzeugen. PDF NOVA speichert Uploads weder in einer Dokumentdatenbank noch in Anwendungsprotokollen. Der lokale Konvertierungsdienst löscht temporäre Dateien nach jeder Anfrage; externe Anbieter haben eigene Aufbewahrungsbedingungen.',
      },
    ],
  },
  'pdf-to-text': {
    // PDF to Text
    name: 'PDF in Text',
    // Extract the text from a PDF as plain text or Markdown.
    summary: 'Den Text eines PDFs als reinen Text oder Markdown extrahieren.',
    // Extract Text
    cta: 'Text extrahieren',
    seo: {
      // PDF to Text — Extract Text from PDF Online
      title: 'PDF in Text – Text online aus PDF extrahieren',
      // Extract all text from a PDF as plain text or Markdown, page by page. Copy it or download a .txt/.md file. Runs locally in your browser for privacy.
      description:
        'Extrahieren Sie den gesamten Text eines PDFs seitenweise als reinen Text oder Markdown. Kopieren oder als .txt/.md laden. Läuft lokal in Ihrem Browser.',
      // Extract Text from PDF
      h1: 'Text aus PDF extrahieren',
      // Pull the text out of a PDF to reuse it in notes, emails, code or AI tools. Choose plain text or Markdown, keep page breaks if you need them, and copy or download the result.
      intro:
        'Holen Sie den Text aus einem PDF, um ihn in Notizen, E-Mails, Code oder KI-Werkzeugen weiterzuverwenden. Wählen Sie reinen Text oder Markdown, behalten Sie bei Bedarf die Seitenumbrüche bei und kopieren oder laden Sie das Ergebnis herunter.',
    },
    howTo: [
      // Open the PDF.
      'Öffnen Sie das PDF.',
      // Choose plain text or Markdown and whether to include page separators.
      'Wählen Sie reinen Text oder Markdown und ob Seitentrenner eingefügt werden sollen.',
      // Copy the extracted text or download it as a file.
      'Kopieren Sie den extrahierten Text oder laden Sie ihn als Datei herunter.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Ihre Dateien bleiben auf Ihrem Gerät',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Die Verarbeitung erfolgt in Ihrem Browser. Ihr Dokument wird nie auf einen Server hochgeladen, sodass Sie danach nichts löschen müssen.',
      },
      {
        // Copy-ready output
        title: 'Zum Kopieren bereit',
        // Text is joined into readable lines and paragraphs instead of the broken fragments you get from copy-and-paste.
        body: 'Text wird zu lesbaren Zeilen und Absätzen zusammengefügt – statt der zerstückelten Fragmente, die Sie beim Kopieren und Einfügen erhalten.',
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
        // Is PDF to Text free?
        q: 'Ist „PDF in Text“ kostenlos?',
        // Yes. PDF to Text is free to use without an account and does not add a watermark to your file.
        a: 'Ja. „PDF in Text“ ist ohne Konto kostenlos nutzbar und fügt Ihrer Datei kein Wasserzeichen hinzu.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Werden meine Dateien irgendwohin hochgeladen?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Nein. Dieses Werkzeug läuft vollständig in Ihrem Webbrowser mit JavaScript und Web Workers. Die Datei wird von Ihrem Gerät gelesen, im Arbeitsspeicher verarbeitet und wieder auf Ihrem Gerät gespeichert.',
      },
      {
        // Why is no text found in my PDF?
        q: 'Warum wird in meinem PDF kein Text gefunden?',
        // The PDF is probably a scan, which contains images rather than text. Use OCR PDF to recognise the text first.
        a: 'Das PDF ist wahrscheinlich ein Scan, der Bilder statt Text enthält. Erkennen Sie den Text zuerst mit „OCR PDF“.',
      },
    ],
  },
  'extract-pdf-images': {
    // Extract Images from PDF
    name: 'Bilder aus PDF extrahieren',
    // Save the pictures stored inside a PDF as JPG or PNG files.
    summary: 'Die in einem PDF gespeicherten Bilder als JPG- oder PNG-Dateien sichern.',
    // Extract Images
    cta: 'Bilder extrahieren',
    seo: {
      // Extract Images from PDF — JPG and PNG
      title: 'Bilder aus PDF extrahieren – JPG und PNG',
      // Extract the pictures stored in a PDF in your browser. JPEGs are saved exactly as embedded, other images as PNG with transparency. Download singly or as a ZIP.
      description:
        'Extrahieren Sie die in einem PDF gespeicherten Bilder im Browser. JPEGs bleiben unverändert, andere Bilder werden PNG mit Transparenz. Einzeln oder als ZIP.',
      // Extract Images from a PDF
      h1: 'Bilder aus einem PDF extrahieren',
      // Get the photos, logos and scans out of a PDF at their original size. Every picture is listed once with a preview, its size and the pages it appears on; pick the ones you want and download them individually or as a ZIP.
      intro:
        'Holen Sie Fotos, Logos und Scans in Originalgröße aus einem PDF. Jedes Bild wird einmal mit Vorschau, Größe und den Seiten, auf denen es erscheint, aufgelistet; wählen Sie die gewünschten aus und laden Sie sie einzeln oder als ZIP herunter.',
    },
    howTo: [
      // Open the PDF and choose which pages to read.
      'Öffnen Sie das PDF und wählen Sie die Seiten, die gelesen werden sollen.',
      // Select “Extract images” and look through the previews. Hide tiny icons with the size filter.
      'Wählen Sie „Bilder extrahieren“ und sehen Sie die Vorschauen durch. Blenden Sie winzige Symbole mit dem Größenfilter aus.',
      // Tick the pictures you want and download them one by one or as a ZIP file.
      'Haken Sie die gewünschten Bilder an und laden Sie sie einzeln oder als ZIP-Datei herunter.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Ihre Dateien bleiben auf Ihrem Gerät',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Die Verarbeitung erfolgt in Ihrem Browser. Ihr Dokument wird nie auf einen Server hochgeladen, sodass Sie danach nichts löschen müssen.',
      },
      {
        // JPEGs are not re-encoded
        title: 'JPEGs werden nicht neu kodiert',
        // A JPEG picture is saved byte for byte as it is stored in the PDF, so there is no second round of compression. Other pictures are written losslessly as PNG, with their transparency.
        body: 'Ein JPEG-Bild wird Byte für Byte so gespeichert, wie es im PDF liegt, sodass keine zweite Komprimierung stattfindet. Andere Bilder werden verlustfrei als PNG samt Transparenz geschrieben.',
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
        // Is Extract Images from PDF free?
        q: 'Ist „Bilder aus PDF extrahieren“ kostenlos?',
        // Yes. Extract Images from PDF is free to use without an account and does not add a watermark to your file.
        a: 'Ja. „Bilder aus PDF extrahieren“ ist ohne Konto kostenlos nutzbar und fügt Ihrer Datei kein Wasserzeichen hinzu.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Werden meine Dateien irgendwohin hochgeladen?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Nein. Dieses Werkzeug läuft vollständig in Ihrem Webbrowser mit JavaScript und Web Workers. Die Datei wird von Ihrem Gerät gelesen, im Arbeitsspeicher verarbeitet und wieder auf Ihrem Gerät gespeichert.',
      },
      {
        // Which pictures can be extracted?
        q: 'Welche Bilder lassen sich extrahieren?',
        // The images stored in the file: photos, logos, scans and masked pictures, including those drawn inside page templates. Vector graphics, charts drawn as lines and text are not pictures and are not listed; pictures embedded directly in a page’s content stream (inline images) are not extracted.
        a: 'Die in der Datei gespeicherten Bilder: Fotos, Logos, Scans und maskierte Bilder, auch solche, die in Seitenvorlagen gezeichnet sind. Vektorgrafiken, als Linien gezeichnete Diagramme und Text sind keine Bilder und werden nicht aufgelistet; direkt im Inhaltsstrom einer Seite eingebettete Bilder (Inline-Bilder) werden nicht extrahiert.',
      },
      {
        // Why is a picture a PNG and not a JPG?
        q: 'Warum ist ein Bild eine PNG- und keine JPG-Datei?',
        // Only pictures that the PDF stores as ordinary RGB or grey JPEG data can be copied unchanged. CMYK, indexed-colour, black-and-white, JPEG 2000 and masked or transparent pictures are decoded first and saved as PNG. CMYK colours are converted to RGB, so they can differ slightly from the printed colours.
        a: 'Nur Bilder, die das PDF als gewöhnliche RGB- oder Graustufen-JPEG-Daten speichert, können unverändert kopiert werden. CMYK-, indizierte, Schwarzweiß-, JPEG-2000- sowie maskierte oder transparente Bilder werden zuerst dekodiert und als PNG gespeichert. CMYK-Farben werden in RGB umgerechnet und können daher leicht von den gedruckten Farben abweichen.',
      },
      {
        // Why does a scanned PDF give one big picture per page?
        q: 'Warum ergibt ein gescanntes PDF ein großes Bild pro Seite?',
        // A scan stores each page as a single picture of the whole page. Extracting it returns that page image; use OCR PDF if you want the text.
        a: 'Ein Scan speichert jede Seite als ein einziges Bild der gesamten Seite. Beim Extrahieren erhalten Sie dieses Seitenbild; nutzen Sie „OCR PDF“, wenn Sie den Text möchten.',
      },
      {
        // Are there limits?
        q: 'Gibt es Einschränkungen?',
        // Pictures that have to be decoded are skipped above 80 megapixels, and decoding stops once the output reaches about 600 MB so the browser does not run out of memory — extract the remaining pages with a custom page range. JPEGs that are copied unchanged have no size limit. Password-protected PDFs must be unlocked first.
        a: 'Bilder, die dekodiert werden müssen, werden ab 80 Megapixeln übersprungen, und das Dekodieren endet, sobald die Ausgabe etwa 600 MB erreicht, damit dem Browser nicht der Arbeitsspeicher ausgeht – extrahieren Sie die übrigen Seiten mit einem eigenen Seitenbereich. Unverändert kopierte JPEGs haben keine Größenbegrenzung. Passwortgeschützte PDFs müssen zuerst entsperrt werden.',
      },
    ],
  },
  'pdf-to-csv': {
    // PDF to CSV
    name: 'PDF in CSV',
    // Turn tables, statements and receipts in a PDF into CSV files.
    summary: 'Tabellen, Kontoauszüge und Belege aus einem PDF in CSV-Dateien umwandeln.',
    // Convert to CSV
    cta: 'In CSV umwandeln',
    seo: {
      // PDF to CSV — Extract Tables and Receipts
      title: 'PDF in CSV – Tabellen und Belege extrahieren',
      // Convert tables, bank statements and receipts in a PDF to CSV in your browser. One file per table or page, comma or semicolon, Excel-ready. Nothing is uploaded.
      description:
        'Wandeln Sie Tabellen, Kontoauszüge und Belege eines PDFs im Browser in CSV um. Eine Datei pro Tabelle oder Seite, Excel-tauglich. Nichts wird hochgeladen.',
      // Convert PDF Tables to CSV
      h1: 'PDF-Tabellen in CSV umwandeln',
      // Pull tables, statements and receipts out of a PDF as CSV for Excel, Google Sheets or an accounting tool. Tables are detected from how the text lines up, shown in a preview, and exported one file per table or per page.
      intro:
        'Holen Sie Tabellen, Kontoauszüge und Belege als CSV für Excel, Google Sheets oder eine Buchhaltungssoftware aus einem PDF. Tabellen werden an der Ausrichtung des Texts erkannt, in einer Vorschau angezeigt und als eine Datei pro Tabelle oder pro Seite exportiert.',
    },
    howTo: [
      // Open the PDF. The tables on every page are detected on your device.
      'Öffnen Sie das PDF. Die Tabellen auf jeder Seite werden auf Ihrem Gerät erkannt.',
      // Check the preview, choose one CSV per table or per page, and set the delimiter and number format.
      'Prüfen Sie die Vorschau, wählen Sie eine CSV pro Tabelle oder pro Seite und legen Sie Trennzeichen und Zahlenformat fest.',
      // Download the selected tables as a single CSV or as a ZIP.
      'Laden Sie die ausgewählten Tabellen als einzelne CSV-Datei oder als ZIP herunter.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Ihre Dateien bleiben auf Ihrem Gerät',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Die Verarbeitung erfolgt in Ihrem Browser. Ihr Dokument wird nie auf einen Server hochgeladen, sodass Sie danach nichts löschen müssen.',
      },
      {
        // Excel-ready files
        title: 'Excel-taugliche Dateien',
        // Fields are quoted correctly, UTF-8 comes with an optional byte order mark so accents survive in Excel, and you can choose comma or semicolon delimiters and a decimal point or comma.
        body: 'Felder werden korrekt in Anführungszeichen gesetzt, UTF-8 wird optional mit Byte-Order-Mark ausgegeben, damit Umlaute und Akzente in Excel erhalten bleiben, und Sie können Komma oder Semikolon als Trennzeichen sowie Dezimalpunkt oder -komma wählen.',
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
        // Is PDF to CSV free?
        q: 'Ist „PDF in CSV“ kostenlos?',
        // Yes. PDF to CSV is free to use without an account and does not add a watermark to your file.
        a: 'Ja. „PDF in CSV“ ist ohne Konto kostenlos nutzbar und fügt Ihrer Datei kein Wasserzeichen hinzu.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Werden meine Dateien irgendwohin hochgeladen?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Nein. Dieses Werkzeug läuft vollständig in Ihrem Webbrowser mit JavaScript und Web Workers. Die Datei wird von Ihrem Gerät gelesen, im Arbeitsspeicher verarbeitet und wieder auf Ihrem Gerät gespeichert.',
      },
      {
        // How are tables found?
        q: 'Wie werden Tabellen gefunden?',
        // Columns are detected from how the text lines up on the page, using the same method as PDF to Excel. Lines with two or more aligned columns form a table; a large vertical gap starts a new one. Borders, colours and merged cells are not used, so check the preview.
        a: 'Spalten werden an der Ausrichtung des Texts auf der Seite erkannt, mit demselben Verfahren wie bei „PDF in Excel“. Zeilen mit zwei oder mehr ausgerichteten Spalten bilden eine Tabelle; ein großer vertikaler Abstand beginnt eine neue. Rahmen, Farben und verbundene Zellen werden nicht berücksichtigt – prüfen Sie daher die Vorschau.',
      },
      {
        // Does it work with scanned receipts and photos?
        q: 'Funktioniert das mit gescannten Belegen und Fotos?',
        // Not directly: a scan contains an image, not text. Run OCR PDF first to add a text layer, then open the result here.
        a: 'Nicht direkt: Ein Scan enthält ein Bild, keinen Text. Führen Sie zuerst „OCR PDF“ aus, um eine Textebene hinzuzufügen, und öffnen Sie das Ergebnis dann hier.',
      },
      {
        // What happens to numbers?
        q: 'Was geschieht mit Zahlen?',
        // By default numbers such as 1,250.00, (84.20) or $1,200 are written as plain numbers (1250, -84.2, 1200) so a spreadsheet can add them up; turn this off to keep the text as printed. Cells that begin with = + - or @ and are not numbers get a leading apostrophe so a spreadsheet does not run them as formulas.
        a: 'Standardmäßig werden Zahlen wie 1,250.00, (84.20) oder $1,200 als reine Zahlen (1250, -84.2, 1200) geschrieben, damit eine Tabellenkalkulation sie addieren kann; schalten Sie dies aus, um den Text wie gedruckt beizubehalten. Zellen, die mit = + - oder @ beginnen und keine Zahlen sind, erhalten ein vorangestelltes Apostroph, damit eine Tabellenkalkulation sie nicht als Formeln ausführt.',
      },
    ],
  },
  'read-pdf-aloud': {
    // Read PDF Aloud
    name: 'PDF vorlesen',
    // Listen to a PDF read aloud, sentence by sentence, with your browser’s voices.
    summary: 'Ein PDF Satz für Satz mit den Stimmen Ihres Browsers vorlesen lassen.',
    // Read Aloud
    cta: 'Vorlesen',
    seo: {
      // Read PDF Aloud — Text to Speech for PDFs
      title: 'PDF vorlesen – Text-to-Speech für PDFs',
      // Listen to a PDF with your browser’s built-in voices. Pick a language and voice, set the speed, skip by sentence or page and follow the highlight. No upload.
      description:
        'Lassen Sie sich ein PDF mit den Stimmen Ihres Browsers vorlesen. Sprache, Stimme und Tempo wählbar, Sprünge pro Satz oder Seite, mit Hervorhebung. Ohne Upload.',
      // Read a PDF Aloud
      h1: 'Ein PDF vorlesen lassen',
      // Have a document read to you while you do something else. The text is taken from the PDF in reading order and spoken one sentence at a time with the voices on your device; the sentence being read is highlighted, and you can pause, skip, change the speed and jump to any page.
      intro:
        'Lassen Sie sich ein Dokument vorlesen, während Sie etwas anderes tun. Der Text wird dem PDF in Lesereihenfolge entnommen und Satz für Satz mit den Stimmen Ihres Geräts gesprochen; der aktuell gelesene Satz wird hervorgehoben, und Sie können pausieren, springen, das Tempo ändern und zu jeder Seite wechseln.',
    },
    howTo: [
      // Open the PDF. Its text is extracted on your device.
      'Öffnen Sie das PDF. Sein Text wird auf Ihrem Gerät extrahiert.',
      // Choose a language, a voice and a speed.
      'Wählen Sie eine Sprache, eine Stimme und ein Tempo.',
      // Press Play. Use the skip buttons or select a sentence to jump around; the current sentence is highlighted.
      'Drücken Sie Wiedergabe. Springen Sie mit den Sprungtasten oder durch Auswahl eines Satzes; der aktuelle Satz wird hervorgehoben.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Ihre Dateien bleiben auf Ihrem Gerät',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Die Verarbeitung erfolgt in Ihrem Browser. Ihr Dokument wird nie auf einen Server hochgeladen, sodass Sie danach nichts löschen müssen.',
      },
      {
        // Your own voices
        title: 'Ihre eigenen Stimmen',
        // Speech comes from the voices installed in your browser or operating system, in every language they offer, with adjustable speed. PDF NOVA has no speech service.
        body: 'Die Sprache stammt von den in Ihrem Browser oder Betriebssystem installierten Stimmen, in allen Sprachen, die sie anbieten, mit einstellbarem Tempo. PDF NOVA hat keinen eigenen Sprachdienst.',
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
        // Is Read PDF Aloud free?
        q: 'Ist „PDF vorlesen“ kostenlos?',
        // Yes. Read PDF Aloud is free to use without an account and does not add a watermark to your file.
        a: 'Ja. „PDF vorlesen“ ist ohne Konto kostenlos nutzbar und fügt Ihrer Datei kein Wasserzeichen hinzu.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Werden meine Dateien irgendwohin hochgeladen?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Nein. Dieses Werkzeug läuft vollständig in Ihrem Webbrowser mit JavaScript und Web Workers. Die Datei wird von Ihrem Gerät gelesen, im Arbeitsspeicher verarbeitet und wieder auf Ihrem Gerät gespeichert.',
      },
      {
        // Is anything sent to a speech service?
        q: 'Wird etwas an einen Sprachdienst gesendet?',
        // PDF NOVA never uploads the document. Voices that run on your device read it locally. Some browsers also offer online voices (marked “online” in the list), which send each sentence to the browser’s speech provider; choose a voice without that mark to keep everything on the device.
        a: 'PDF NOVA lädt das Dokument nie hoch. Stimmen, die auf Ihrem Gerät laufen, lesen es lokal vor. Einige Browser bieten auch Online-Stimmen an (in der Liste mit „online“ gekennzeichnet), die jeden Satz an den Sprachanbieter des Browsers senden; wählen Sie eine Stimme ohne diese Kennzeichnung, damit alles auf dem Gerät bleibt.',
      },
      {
        // Why is there no voice to choose?
        q: 'Warum kann ich keine Stimme auswählen?',
        // Your browser or system has no text-to-speech voices installed. Add a voice in your system’s speech settings, or try another current browser, then reload the page.
        a: 'In Ihrem Browser oder System sind keine Text-to-Speech-Stimmen installiert. Fügen Sie in den Spracheinstellungen Ihres Systems eine Stimme hinzu oder probieren Sie einen anderen aktuellen Browser aus und laden Sie die Seite dann neu.',
      },
      {
        // Why does it say there is no text?
        q: 'Warum heißt es, es gebe keinen Text?',
        // The PDF is probably a scan, which holds pictures of pages instead of text. Run OCR PDF first to recognise the text, then open the result here.
        a: 'Das PDF ist wahrscheinlich ein Scan, der Bilder von Seiten statt Text enthält. Führen Sie zuerst „OCR PDF“ aus, um den Text zu erkennen, und öffnen Sie das Ergebnis dann hier.',
      },
      {
        // Where does it resume after a pause?
        q: 'Wo geht es nach einer Pause weiter?',
        // At the start of the sentence that was being read, because not every browser can pause in the middle of a sentence.
        a: 'Am Anfang des Satzes, der gerade gelesen wurde, weil nicht jeder Browser mitten im Satz pausieren kann.',
      },
    ],
  },
  'pdf-to-pdfa': {
    // PDF to PDF/A
    name: 'PDF in PDF/A',
    // Convert PDFs to PDF/A for long-term archiving.
    summary: 'PDFs für die Langzeitarchivierung in PDF/A umwandeln.',
    // Convert to PDF/A
    cta: 'In PDF/A umwandeln',
    seo: {
      // PDF to PDF/A Converter — Archival PDFs
      title: 'PDF-in-PDF/A-Konverter – Archiv-PDFs',
      // Convert a PDF to PDF/A-2b through the configured Gotenberg service. Verify the result against your archive or filing requirements before submitting it.
      description:
        'Wandeln Sie ein PDF über den konfigurierten Gotenberg-Dienst in PDF/A-2b um. Prüfen Sie das Ergebnis vor der Einreichung anhand Ihrer Archivanforderungen.',
      // Convert PDF to PDF/A
      h1: 'PDF in PDF/A umwandeln',
      // Create a PDF that targets the PDF/A-2b archival format using Gotenberg. This tool uses a fixed conformance level; check the output against the requirements of the archive or service receiving it.
      intro:
        'Erstellen Sie mit Gotenberg ein PDF, das auf das Archivformat PDF/A-2b abzielt. Dieses Werkzeug verwendet eine feste Konformitätsstufe; prüfen Sie die Ausgabe anhand der Anforderungen des Archivs oder Dienstes, der sie erhält.',
    },
    howTo: [
      // Upload your PDF.
      'Laden Sie Ihr PDF hoch.',
      // Select Convert & Download to target PDF/A-2b.
      'Wählen Sie „Konvertieren & herunterladen“, um PDF/A-2b anzustreben.',
      // Validate the downloaded PDF against your archival requirements.
      'Prüfen Sie das heruntergeladene PDF anhand Ihrer Archivierungsanforderungen.',
    ],
    benefits: [
      {
        // PDF/A-2b target
        title: 'Zielformat PDF/A-2b',
        // The conversion service is configured for PDF/A-2b. PDF NOVA does not independently certify the output against the standard.
        body: 'Der Konvertierungsdienst ist für PDF/A-2b konfiguriert. PDF NOVA zertifiziert die Ausgabe nicht unabhängig gegen den Standard.',
      },
      {
        // Secure cloud processing
        title: 'Sichere Cloud-Verarbeitung',
        // This tool sends your file to a configured conversion service. PDF NOVA does not keep a document history; the selected provider has its own data-handling and retention terms.
        body: 'Dieses Werkzeug sendet Ihre Datei an einen konfigurierten Konvertierungsdienst. PDF NOVA führt keinen Dokumentverlauf; der gewählte Anbieter hat eigene Bedingungen zur Datenverarbeitung und Aufbewahrung.',
      },
    ],
    faqs: [
      {
        // Is it safe to upload my document?
        q: 'Ist es sicher, mein Dokument hochzuladen?',
        // Your file is sent to the configured conversion provider to produce the result. PDF NOVA does not save uploads to a document database or application logs. Its local conversion service removes temporary files after each request; external providers have their own retention terms.
        a: 'Ihre Datei wird an den konfigurierten Konvertierungsanbieter gesendet, um das Ergebnis zu erzeugen. PDF NOVA speichert Uploads weder in einer Dokumentdatenbank noch in Anwendungsprotokollen. Der lokale Konvertierungsdienst löscht temporäre Dateien nach jeder Anfrage; externe Anbieter haben eigene Aufbewahrungsbedingungen.',
      },
      {
        // Can I choose another PDF/A level?
        q: 'Kann ich eine andere PDF/A-Stufe wählen?',
        // This tool currently targets PDF/A-2b only. Check the receiving archive or service for its required level; PDF/A-1b and PDF/A-3b are not selectable here.
        a: 'Dieses Werkzeug zielt derzeit ausschließlich auf PDF/A-2b ab. Prüfen Sie beim empfangenden Archiv oder Dienst die erforderliche Stufe; PDF/A-1b und PDF/A-3b sind hier nicht wählbar.',
      },
    ],
  },
  'ocr-pdf': {
    // OCR PDF
    name: 'OCR PDF',
    // Recognise text in scanned PDFs and images — English, French, Arabic, Spanish, German, Italian.
    summary:
      'Text in gescannten PDFs und Bildern erkennen – Englisch, Französisch, Arabisch, Spanisch, Deutsch, Italienisch.',
    // Recognise Text
    cta: 'Text erkennen',
    seo: {
      // OCR PDF — Recognise Text in Scans & Images
      title: 'OCR PDF – Text in Scans & Bildern erkennen',
      // Free OCR in your browser: recognise text in scans and photos in English, French, Arabic, Spanish, German and Italian. Get a searchable PDF or text — no upload.
      description:
        'Gratis-OCR im Browser: Scans und Fotos auf Englisch, Französisch, Arabisch, Spanisch, Deutsch, Italienisch erkennen. Durchsuchbares PDF oder Text, ohne Upload.',
      // OCR PDF — Recognise Text in Scans
      h1: 'OCR PDF – Text in Scans erkennen',
      // Scanned documents are just pictures of text. OCR (optical character recognition) reads the words and adds an invisible text layer, so you can search, select and copy text — or export it as plain text. Recognition runs on your device.
      intro:
        'Gescannte Dokumente sind nur Bilder von Text. OCR (optische Zeichenerkennung) liest die Wörter und fügt eine unsichtbare Textebene hinzu, sodass Sie Text durchsuchen, markieren und kopieren oder als reinen Text exportieren können. Die Erkennung läuft auf Ihrem Gerät.',
    },
    howTo: [
      // Open a scanned PDF, or photos/scans of pages (JPG, PNG, WebP).
      'Öffnen Sie ein gescanntes PDF oder Fotos/Scans von Seiten (JPG, PNG, WebP).',
      // Choose the document language(s) — up to three.
      'Wählen Sie die Dokumentsprache(n) – bis zu drei.',
      // Run OCR, check the confidence per page, then download the searchable PDF or the text.
      'Führen Sie OCR aus, prüfen Sie die Zuverlässigkeit pro Seite und laden Sie dann das durchsuchbare PDF oder den Text herunter.',
    ],
    benefits: [
      {
        // Searchable PDFs
        title: 'Durchsuchbare PDFs',
        // Each page keeps its original look; an invisible text layer is added on top, so the PDF becomes searchable and copyable.
        body: 'Jede Seite behält ihr ursprüngliches Aussehen; darüber wird eine unsichtbare Textebene gelegt, sodass das PDF durchsuchbar und kopierbar wird.',
      },
      {
        // Six languages
        title: 'Sechs Sprachen',
        // English, French, Arabic, Spanish, German and Italian, including accents and right-to-left Arabic.
        body: 'Englisch, Französisch, Arabisch, Spanisch, Deutsch und Italienisch, einschließlich Akzenten, Umlauten und von rechts nach links geschriebenem Arabisch.',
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
        // How accurate is OCR?
        q: 'Wie genau ist OCR?',
        // Clean, upright scans at 300 DPI usually recognise very accurately. Low-resolution photos, handwriting, skewed or sideways pages and decorative fonts reduce accuracy — words with low confidence are highlighted so you can check them.
        a: 'Saubere, gerade Scans mit 300 DPI werden meist sehr genau erkannt. Fotos mit niedriger Auflösung, Handschrift, schiefe oder seitlich liegende Seiten und dekorative Schriftarten verringern die Genauigkeit – Wörter mit geringer Sicherheit werden hervorgehoben, damit Sie sie prüfen können.',
      },
      {
        // Why is the first run slower?
        q: 'Warum ist der erste Durchlauf langsamer?',
        // The recognition engine and the language model (1–3 MB per language) are downloaded once, then cached by your browser.
        a: 'Die Erkennungs-Engine und das Sprachmodell (1–3 MB pro Sprache) werden einmal heruntergeladen und dann von Ihrem Browser zwischengespeichert.',
      },
    ],
  },
  'searchable-pdf': {
    // Make PDF Searchable
    name: 'PDF durchsuchbar machen',
    // Add a hidden text layer to scanned PDFs so you can search, select and copy text.
    summary:
      'Gescannten PDFs eine verborgene Textebene hinzufügen, damit Sie Text durchsuchen, markieren und kopieren können.',
    // Make Searchable
    cta: 'Durchsuchbar machen',
    seo: {
      // Make PDF Searchable — Add a Text Layer to Scans
      title: 'PDF durchsuchbar machen – Textebene zu Scans hinzufügen',
      // Turn scanned PDFs into searchable PDFs. OCR adds an invisible text layer so you can find words, select and copy text. Free, private, runs in your browser.
      description:
        'Gescannte PDFs durchsuchbar machen. OCR fügt eine unsichtbare Textebene hinzu, damit Sie Wörter finden und Text kopieren können. Kostenlos, privat, im Browser.',
      // Make a Scanned PDF Searchable
      h1: 'Ein gescanntes PDF durchsuchbar machen',
      // Ctrl+F finds nothing in a scanned PDF because the pages are images. This tool recognises the text and adds it as an invisible layer exactly over the words, so search, selection and copy work while the pages look unchanged.
      intro:
        'Strg+F findet in einem gescannten PDF nichts, weil die Seiten Bilder sind. Dieses Werkzeug erkennt den Text und legt ihn als unsichtbare Ebene exakt über die Wörter, sodass Suchen, Markieren und Kopieren funktionieren, während die Seiten unverändert aussehen.',
    },
    howTo: [
      // Open the scanned PDF.
      'Öffnen Sie das gescannte PDF.',
      // Pick the document language(s) and keep “Skip pages with text” to leave digital pages untouched.
      'Wählen Sie die Dokumentsprache(n) und lassen Sie „Seiten mit Text überspringen“ aktiviert, um digitale Seiten unberührt zu lassen.',
      // Run OCR and download the searchable PDF.
      'Führen Sie OCR aus und laden Sie das durchsuchbare PDF herunter.',
    ],
    benefits: [
      {
        // Looks exactly the same
        title: 'Sieht genau gleich aus',
        // The original page content is kept; only an invisible text layer is added.
        body: 'Der ursprüngliche Seiteninhalt bleibt erhalten; es wird nur eine unsichtbare Textebene hinzugefügt.',
      },
      {
        // Skips digital pages
        title: 'Überspringt digitale Seiten',
        // Pages that already contain real text are detected and left as they are.
        body: 'Seiten, die bereits echten Text enthalten, werden erkannt und unverändert belassen.',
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
        // Will the file get much bigger?
        q: 'Wird die Datei deutlich größer?',
        // Only slightly: the text layer is a few kilobytes per page. The page images are not re-encoded.
        a: 'Nur geringfügig: Die Textebene umfasst pro Seite einige Kilobyte. Die Seitenbilder werden nicht neu kodiert.',
      },
    ],
  },
  'scan-to-pdf': {
    // Scan to PDF
    name: 'Als PDF scannen',
    // Turn photos of documents into straight, clean, scanner-quality PDFs.
    summary: 'Fotos von Dokumenten in gerade, saubere PDFs in Scanqualität verwandeln.',
    // Scan Document
    cta: 'Dokument scannen',
    seo: {
      // Scan to PDF Online — Turn Photos into Scanned PDFs
      title: 'Als PDF scannen – Fotos online in Scans umwandeln',
      // Free online document scanner. Upload a photo or use your camera: the page is found, straightened, cleaned of shadows and saved as a PDF. Nothing is uploaded.
      description:
        'Kostenloser Online-Dokumentenscanner: Foto hochladen oder Kamera nutzen. Die Seite wird erkannt, begradigt, von Schatten befreit und als PDF gespeichert. Ohne Upload.',
      // Scan Photos to PDF — Online Document Scanner
      h1: 'Fotos als PDF scannen – Online-Dokumentenscanner',
      // Upload a photo of a document or take one with your camera. PDF NOVA finds the page, even on a dark desk or patterned cloth, removes the desk around it, corrects the perspective, evens out shadows and yellow light, and saves a clean PDF — in your browser, without installing an app.
      intro:
        'Laden Sie ein Foto eines Dokuments hoch oder nehmen Sie eines mit der Kamera auf. PDF NOVA findet die Seite, auch auf einem dunklen Schreibtisch oder einem gemusterten Tuch, entfernt die Umgebung, korrigiert die Perspektive, gleicht Schatten und Gelblicht aus und speichert ein sauberes PDF – in Ihrem Browser, ohne App-Installation.',
    },
    howTo: [
      // Upload one or more photos of your pages, or take them with your camera.
      'Laden Sie ein oder mehrere Fotos Ihrer Seiten hoch oder nehmen Sie sie mit der Kamera auf.',
      // Check the automatic crop — drag a corner if needed, especially when the tool asks you to — read any note about the photo, and pick a filter.
      'Prüfen Sie den automatischen Zuschnitt (ziehen Sie bei Bedarf eine Ecke, besonders wenn das Werkzeug Sie dazu auffordert), lesen Sie einen eventuellen Hinweis zum Foto und wählen Sie einen Filter.',
      // Download one PDF with all pages, searchable if you turn on text recognition.
      'Laden Sie ein PDF mit allen Seiten herunter – durchsuchbar, wenn Sie die Texterkennung aktivieren.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Ihre Dateien bleiben auf Ihrem Gerät',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Die Verarbeitung erfolgt in Ihrem Browser. Ihr Dokument wird nie auf einen Server hochgeladen, sodass Sie danach nichts löschen müssen.',
      },
      {
        // Finds and flattens the page
        title: 'Findet und begradigt die Seite',
        // The four corners are detected, the background is cropped away and the perspective is corrected, so a page photographed at an angle comes out rectangular.
        body: 'Die vier Ecken werden erkannt, der Hintergrund wird abgeschnitten und die Perspektive korrigiert. So wird auch eine schräg fotografierte Seite rechteckig.',
      },
      {
        // Clean, readable scans
        title: 'Saubere, gut lesbare Scans',
        // Shadows, uneven light and yellow tint are evened out. Filters for colour, grayscale, black and white and receipts keep signatures and stamps.
        body: 'Schatten, ungleichmäßiges Licht und Gelbstich werden ausgeglichen. Filter für Farbe, Graustufen, Schwarzweiß und Kassenbons erhalten Unterschriften und Stempel.',
      },
      {
        // Tells you when a photo falls short
        title: 'Sagt Ihnen, wenn ein Foto nicht reicht',
        // If a reflection, a black shadow or blur has made part of the page unreadable in the photo, the scanner says so instead of inventing the text, and asks you to check the corners when it is not sure of the page outline.
        body: 'Wenn eine Spiegelung, ein schwarzer Schatten oder Unschärfe einen Teil der Seite im Foto unlesbar gemacht hat, sagt Ihnen das der Scanner, statt den Text zu erfinden, und bittet Sie, die Ecken zu prüfen, wenn er sich beim Seitenumriss nicht sicher ist.',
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
        // Do I need a scanner or an app?
        q: 'Brauche ich einen Scanner oder eine App?',
        // No. A phone, tablet or laptop with a browser is enough: upload a photo or use the camera. Nothing is installed.
        a: 'Nein. Ein Smartphone, Tablet oder Laptop mit Browser genügt: Laden Sie ein Foto hoch oder nutzen Sie die Kamera. Es wird nichts installiert.',
      },
      {
        // How is this different from Image to PDF?
        q: 'Worin unterscheidet sich das von „Bild in PDF“?',
        // Image to PDF places pictures on pages as they are. Scan to PDF processes a photo of a document: it finds the page, crops away the surroundings, corrects the perspective and cleans the paper, so the result looks scanned.
        a: '„Bild in PDF“ setzt Bilder unverändert auf Seiten. „Als PDF scannen“ bearbeitet ein Foto eines Dokuments: Es findet die Seite, schneidet die Umgebung weg, korrigiert die Perspektive und reinigt das Papier, sodass das Ergebnis wie gescannt aussieht.',
      },
      {
        // What if the page is not detected correctly?
        q: 'Was, wenn die Seite nicht richtig erkannt wird?',
        // When the edges are hard to see — white paper on a white table, or a page partly outside the photo — the tool asks you to check the corners. Drag them into place with the magnifier; you can always go back to the automatic result.
        a: 'Sind die Ränder schwer zu erkennen – etwa weißes Papier auf einem weißen Tisch oder eine Seite, die teilweise außerhalb des Fotos liegt –, bittet das Werkzeug Sie, die Ecken zu prüfen. Ziehen Sie sie mit der Lupe an die richtige Stelle; zum automatischen Ergebnis können Sie jederzeit zurückkehren.',
      },
      {
        // Can it remove every shadow?
        q: 'Kann es jeden Schatten entfernen?',
        // Soft and deep shadows, uneven lighting and colour casts are evened out. A reflection that burnt out part of the page, a black shadow or an out-of-focus photo can lose text in the photo itself: the scanner tells you instead of inventing it, so retake the photo in even light.
        a: 'Weiche und tiefe Schatten, ungleichmäßige Beleuchtung und Farbstiche werden ausgeglichen. Eine Spiegelung, die einen Teil der Seite überstrahlt hat, ein schwarzer Schatten oder ein unscharfes Foto können im Foto selbst Text verlieren: Der Scanner sagt es Ihnen, statt ihn zu erfinden – nehmen Sie das Foto dann bei gleichmäßigem Licht erneut auf.',
      },
      {
        // Does it work on a dark desk, patterned cloth or a folded sheet?
        q: 'Funktioniert es auf dunklem Schreibtisch, gemustertem Tuch oder mit einem gefalteten Blatt?',
        // Yes. The page is found on dark desks and on patterned cloth, and a folded sheet works. A curled page is flattened with straight edges.
        a: 'Ja. Die Seite wird auf dunklen Schreibtischen und gemusterten Tüchern gefunden, und ein gefaltetes Blatt funktioniert. Eine gewellte Seite wird mit geraden Rändern geglättet.',
      },
      {
        // What if my photo has glare?
        q: 'Was, wenn mein Foto Spiegelungen hat?',
        // If a reflection burnt out part of the page, the scanner tells you that the photo itself has lost that text, instead of inventing it. Retake the photo from a slightly different angle or in even light.
        a: 'Wenn eine Spiegelung einen Teil der Seite überstrahlt hat, sagt Ihnen der Scanner, dass das Foto selbst diesen Text verloren hat, statt ihn zu erfinden. Nehmen Sie das Foto aus einem etwas anderen Winkel oder bei gleichmäßigem Licht neu auf.',
      },
      {
        // Why did my cream paper turn white?
        q: 'Warum ist mein cremefarbenes Papier weiß geworden?',
        // In Auto, cream or tinted paper turns white. Choose Enhanced colour to keep the paper colour.
        a: 'Bei „Automatisch“ wird cremefarbenes oder getöntes Papier weiß. Wählen Sie „Verbesserte Farbe“, um die Papierfarbe zu behalten.',
      },
      {
        // Can I make the PDF searchable?
        q: 'Kann ich das PDF durchsuchbar machen?',
        // Yes. Turn on Searchable PDF and choose the language. Text recognition runs on your device and adds an invisible text layer in English, French, Spanish, German, Italian or Arabic. Recognition is not perfect, especially for handwriting.
        a: 'Ja. Aktivieren Sie „Durchsuchbar“ und wählen Sie die Sprache. Die Texterkennung läuft auf Ihrem Gerät und fügt eine unsichtbare Textebene auf Englisch, Französisch, Spanisch, Deutsch, Italienisch oder Arabisch hinzu. Die Erkennung ist nicht fehlerfrei, besonders bei Handschrift.',
      },
      {
        // Which photos work best?
        q: 'Welche Fotos eignen sich am besten?',
        // The whole page in the frame, on a surface darker than the paper, in even light, with the camera roughly above the page. JPG, PNG and WebP are accepted; HEIC opens in browsers that can decode it, such as Safari.
        a: 'Die ganze Seite im Bild, auf einer dunkleren Unterlage als das Papier, bei gleichmäßigem Licht und mit der Kamera ungefähr über der Seite. JPG, PNG und WebP werden akzeptiert; HEIC lässt sich in Browsern öffnen, die es dekodieren können, etwa Safari.',
      },
    ],
  },
};

export default tools;
