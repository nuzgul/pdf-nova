import type { ToolDictionary } from '@/i18n/tools';

/**
 * it: tool text for the "convert" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/convert.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'pdf-to-word': {
    // PDF to Word
    name: 'PDF in Word',
    // Convert PDFs into editable Word (DOCX) documents.
    summary: 'Converti i PDF in documenti Word (DOCX) modificabili.',
    // Convert to DOCX
    cta: 'Converti in DOCX',
    seo: {
      // PDF to Word Converter — Editable DOCX
      title: 'Convertitore da PDF a Word — DOCX modificabile',
      // Convert PDF to an editable Word document in your browser. Paragraphs, headings, lists, bold and italic text and images become a DOCX you can edit.
      description:
        'Converti un PDF in un documento Word modificabile nel browser. Paragrafi, titoli, elenchi, grassetto, corsivo e immagini diventano un DOCX modificabile.',
      // Convert PDF to Word
      h1: 'Converti PDF in Word',
      // Turn a PDF back into an editable Word document. Text is rebuilt as real paragraphs, headings and lists, and embedded images are copied, so you can revise the content instead of retyping it.
      intro:
        'Trasforma un PDF in un documento Word modificabile. Il testo viene ricostruito in veri paragrafi, titoli ed elenchi e le immagini incorporate vengono copiate, così puoi rivedere il contenuto invece di ridigitarlo.',
    },
    howTo: [
      // Open the PDF you want to convert.
      'Apri il PDF che vuoi convertire.',
      // Choose the pages and whether to include images.
      'Scegli le pagine e se includere le immagini.',
      // Download the Word document and open it in Word, Google Docs or LibreOffice.
      'Scarica il documento Word e aprilo in Word, Google Docs o LibreOffice.',
    ],
    benefits: [
      {
        // Editable text, not text boxes
        title: 'Testo modificabile, non caselle di testo',
        // Lines are joined into flowing paragraphs, with headings, bullet lists, bold and italic text rebuilt as Word formatting.
        body: 'Le righe vengono unite in paragrafi fluidi, con titoli, elenchi puntati, grassetto e corsivo ricostruiti come formattazione Word.',
      },
      {
        // Files stay on your device
        title: 'I file restano sul tuo dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'L’elaborazione avviene nel tuo browser. Il documento non viene mai caricato su un server, quindi non c’è nulla da eliminare in seguito.',
      },
      {
        // Works with Word and Google Docs
        title: 'Funziona con Word e Google Docs',
        // The DOCX output opens in Microsoft Word, LibreOffice, Pages and Google Docs.
        body: 'Il DOCX generato si apre in Microsoft Word, LibreOffice, Pages e Google Docs.',
      },
    ],
    faqs: [
      {
        // Are my files uploaded anywhere?
        q: 'I miei file vengono caricati da qualche parte?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Questo strumento funziona interamente nel tuo browser web usando JavaScript e Web Worker. Il file viene letto dal tuo dispositivo, elaborato in memoria e salvato di nuovo sul tuo dispositivo.',
      },
      {
        // Will the Word file look exactly like the PDF?
        q: 'Il file Word sarà identico al PDF?',
        // The text, headings, lists, bold/italic styling and images are kept. Tables, text colours, multi-column layouts and exact positions are not reproduced by the in-browser converter; the text flows as normal Word paragraphs instead.
        a: 'Testo, titoli, elenchi, stile grassetto/corsivo e immagini vengono mantenuti. Tabelle, colori del testo, layout a più colonne e posizioni esatte non vengono riprodotti dal convertitore nel browser; il testo scorre invece come normali paragrafi Word.',
      },
      {
        // Can I convert a scanned PDF to Word?
        q: 'Posso convertire un PDF scansionato in Word?',
        // Scanned PDFs contain pictures of text. Run OCR PDF first so the text is recognised, then convert the result to Word.
        a: 'I PDF scansionati contengono immagini di testo. Esegui prima OCR PDF in modo che il testo venga riconosciuto, poi converti il risultato in Word.',
      },
    ],
  },
  'word-to-pdf': {
    // Word to PDF
    name: 'Word in PDF',
    // Convert DOC and DOCX files into PDFs that look the same everywhere.
    summary: 'Converti file DOC e DOCX in PDF che appaiono uguali ovunque.',
    // Create PDF
    cta: 'Crea PDF',
    seo: {
      // Word to PDF Converter — DOCX to PDF Online
      title: 'Convertitore da Word a PDF — DOCX in PDF online',
      // Convert Word documents (DOC, DOCX, ODT, RTF) to PDF with fonts, images and layout preserved. Share documents that look identical on every device.
      description:
        'Converti documenti Word (DOC, DOCX, ODT, RTF) in PDF mantenendo font, immagini e layout. Condividi documenti identici su ogni dispositivo.',
      // Convert Word to PDF
      h1: 'Converti Word in PDF',
      // Turn Word documents into PDFs that look the same on every screen and printer. Text, images, tables and page layout are kept, and the fonts used are embedded in the PDF.
      intro:
        'Trasforma i documenti Word in PDF che appaiono uguali su ogni schermo e stampante. Testo, immagini, tabelle e impaginazione vengono mantenuti e i font usati sono incorporati nel PDF.',
    },
    howTo: [
      // Upload a DOC, DOCX, ODT or RTF file.
      'Carica un file DOC, DOCX, ODT o RTF.',
      // Wait a moment while it is converted.
      'Attendi un momento mentre viene convertito.',
      // Download your PDF.
      'Scarica il tuo PDF.',
    ],
    benefits: [
      {
        // Print-ready output
        title: 'Output pronto per la stampa',
        // Page size, margins and fonts are fixed in the PDF so the document prints the same everywhere.
        body: 'Formato di pagina, margini e font sono fissati nel PDF, così il documento si stampa allo stesso modo ovunque.',
      },
      {
        // Secure cloud processing
        title: 'Elaborazione nel cloud sicuro',
        // This tool sends your file to a configured conversion service. PDF NOVA does not keep a document history; the selected provider has its own data-handling and retention terms.
        body: 'Questo strumento invia il tuo file a un servizio di conversione configurato. PDF NOVA non conserva una cronologia dei documenti; il fornitore selezionato ha propri termini di gestione e conservazione dei dati.',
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
        // Is Word to PDF free?
        q: 'Word in PDF è gratuito?',
        // Yes. Word to PDF is free to use without an account and does not add a watermark to your file.
        a: 'Sì. Word in PDF si usa gratuitamente senza account e non aggiunge filigrane al tuo file.',
      },
      {
        // Is it safe to upload my document?
        q: 'È sicuro caricare il mio documento?',
        // Your file is sent to the configured conversion provider to produce the result. PDF NOVA does not save uploads to a document database or application logs. Its local conversion service removes temporary files after each request; external providers have their own retention terms.
        a: 'Il tuo file viene inviato al fornitore di conversione configurato per produrre il risultato. PDF NOVA non salva i caricamenti in un database di documenti né nei log dell’applicazione. Il suo servizio di conversione locale elimina i file temporanei dopo ogni richiesta; i fornitori esterni hanno propri termini di conservazione.',
      },
      {
        // Which formats are supported?
        q: 'Quali formati sono supportati?',
        // DOC, DOCX, ODT and RTF files.
        a: 'File DOC, DOCX, ODT e RTF.',
      },
      {
        // Why does a font look different?
        q: 'Perché un font appare diverso?',
        // If a document uses a font that is not available on the conversion server, a similar font with the same spacing is used instead. Embed fonts in Word (File › Options › Save) for an exact match.
        a: 'Se un documento usa un font non disponibile sul server di conversione, viene usato un font simile con la stessa spaziatura. Incorpora i font in Word (File › Opzioni › Salva) per una corrispondenza esatta.',
      },
    ],
  },
  'pdf-to-jpg': {
    // PDF to JPG
    name: 'PDF in JPG',
    // Convert each PDF page into a high-resolution JPG image.
    summary: 'Converti ogni pagina del PDF in un’immagine JPG ad alta risoluzione.',
    // Convert to JPG
    cta: 'Converti in JPG',
    seo: {
      // PDF to JPG — Convert PDF Pages to Images
      title: 'PDF in JPG — Converti le pagine PDF in immagini',
      // Convert PDF pages to JPG images at 72, 150 or 300 DPI. Pick pages, set quality and download single images or a ZIP. Runs in your browser, no upload.
      description:
        'Converti le pagine PDF in JPG a 72, 150 o 300 DPI. Scegli le pagine, imposta la qualità e scarica singole immagini o uno ZIP. Nel browser, senza caricamento.',
      // Convert PDF to JPG
      h1: 'Converti PDF in JPG',
      // Save PDF pages as JPG images for slides, social posts, websites or messaging apps. Choose the resolution and quality, convert selected pages or the whole document.
      intro:
        'Salva le pagine PDF come immagini JPG per slide, post social, siti web o app di messaggistica. Scegli risoluzione e qualità e converti le pagine selezionate o l’intero documento.',
    },
    howTo: [
      // Open the PDF you want to convert.
      'Apri il PDF che vuoi convertire.',
      // Choose the resolution (DPI), JPG quality and which pages to convert.
      'Scegli la risoluzione (DPI), la qualità JPG e le pagine da convertire.',
      // Download each image or all images as a ZIP file.
      'Scarica ogni immagine oppure tutte le immagini come file ZIP.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'I file restano sul tuo dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'L’elaborazione avviene nel tuo browser. Il documento non viene mai caricato su un server, quindi non c’è nulla da eliminare in seguito.',
      },
      {
        // Up to 300 DPI
        title: 'Fino a 300 DPI',
        // Render crisp images suitable for print and presentations, or smaller 72–150 DPI images for the web.
        body: 'Genera immagini nitide adatte a stampa e presentazioni, oppure immagini più piccole da 72–150 DPI per il web.',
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
        // Is PDF to JPG free?
        q: 'PDF in JPG è gratuito?',
        // Yes. PDF to JPG is free to use without an account and does not add a watermark to your file.
        a: 'Sì. PDF in JPG si usa gratuitamente senza account e non aggiunge filigrane al tuo file.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'I miei file vengono caricati da qualche parte?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Questo strumento funziona interamente nel tuo browser web usando JavaScript e Web Worker. Il file viene letto dal tuo dispositivo, elaborato in memoria e salvato di nuovo sul tuo dispositivo.',
      },
      {
        // Which resolution should I choose?
        q: 'Quale risoluzione devo scegliere?',
        // 72–96 DPI is fine for screens and email, 150 DPI suits most documents, and 300 DPI is best for printing or zooming in on detail.
        a: '72–96 DPI vanno bene per schermi ed email, 150 DPI sono adatti alla maggior parte dei documenti e 300 DPI sono ideali per la stampa o per ingrandire i dettagli.',
      },
    ],
  },
  'pdf-to-png': {
    // PDF to PNG
    name: 'PDF in PNG',
    // Convert PDF pages into lossless PNG images.
    summary: 'Converti le pagine PDF in immagini PNG senza perdita.',
    // Convert to PNG
    cta: 'Converti in PNG',
    seo: {
      // PDF to PNG — Lossless Page Images Online
      title: 'PDF in PNG — Immagini di pagina senza perdita online',
      // Convert PDF pages to lossless PNG images with sharp text and line art. Choose DPI and pages, download a ZIP. Processing stays on your device.
      description:
        'Converti le pagine PDF in PNG senza perdita, con testo e linee nitidi. Scegli DPI e pagine, scarica uno ZIP. L’elaborazione resta sul dispositivo.',
      // Convert PDF to PNG
      h1: 'Converti PDF in PNG',
      // PNG keeps text, diagrams and screenshots perfectly sharp with no compression artefacts. Convert whole documents or selected pages at the resolution you need.
      intro:
        'Il PNG mantiene testo, diagrammi e screenshot perfettamente nitidi, senza artefatti di compressione. Converti interi documenti o pagine selezionate alla risoluzione che ti serve.',
    },
    howTo: [
      // Open the PDF you want to convert.
      'Apri il PDF che vuoi convertire.',
      // Choose the resolution and pages to export.
      'Scegli la risoluzione e le pagine da esportare.',
      // Download the PNG images individually or as a ZIP.
      'Scarica le immagini PNG singolarmente o come ZIP.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'I file restano sul tuo dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'L’elaborazione avviene nel tuo browser. Il documento non viene mai caricato su un server, quindi non c’è nulla da eliminare in seguito.',
      },
      {
        // Crisp text and diagrams
        title: 'Testo e diagrammi nitidi',
        // Lossless PNG output avoids the blurry edges JPG can introduce around text and line art.
        body: 'L’output PNG senza perdita evita i bordi sfocati che il JPG può introdurre attorno a testo e linee.',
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
        // Is PDF to PNG free?
        q: 'PDF in PNG è gratuito?',
        // Yes. PDF to PNG is free to use without an account and does not add a watermark to your file.
        a: 'Sì. PDF in PNG si usa gratuitamente senza account e non aggiunge filigrane al tuo file.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'I miei file vengono caricati da qualche parte?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Questo strumento funziona interamente nel tuo browser web usando JavaScript e Web Worker. Il file viene letto dal tuo dispositivo, elaborato in memoria e salvato di nuovo sul tuo dispositivo.',
      },
      {
        // PNG or JPG — which should I use?
        q: 'PNG o JPG: quale devo usare?',
        // Use PNG for text, charts and diagrams where sharpness matters. Use JPG for photo-heavy pages where a smaller file size matters more.
        a: 'Usa PNG per testo, grafici e diagrammi dove conta la nitidezza. Usa JPG per pagine ricche di foto dove conta di più la dimensione ridotta del file.',
      },
    ],
  },
  'image-to-pdf': {
    // Image to PDF
    name: 'Immagine in PDF',
    // Combine JPG, PNG and WebP images into a single PDF.
    summary: 'Combina immagini JPG, PNG e WebP in un unico PDF.',
    // Create PDF
    cta: 'Crea PDF',
    seo: {
      // Image to PDF — Convert JPG & PNG to PDF
      title: 'Immagine in PDF — Converti JPG e PNG in PDF',
      // Convert JPG, PNG, WebP and other images into one PDF. Reorder images, choose page size, orientation and margins. Free, fast and private.
      description:
        'Converti immagini JPG, PNG, WebP e altre in un unico PDF. Riordina le immagini, scegli formato pagina, orientamento e margini. Gratis, veloce e privato.',
      // Convert Images to PDF
      h1: 'Converti immagini in PDF',
      // Turn photos, screenshots and scanned pages into a single PDF. Arrange the images in order, pick a page size and margin, and download a document that is easy to share or print.
      intro:
        'Trasforma foto, screenshot e pagine scansionate in un unico PDF. Disponi le immagini in ordine, scegli formato di pagina e margine e scarica un documento facile da condividere o stampare.',
    },
    howTo: [
      // Add your images (JPG, PNG, WebP, GIF or BMP).
      'Aggiungi le tue immagini (JPG, PNG, WebP, GIF o BMP).',
      // Drag them into order and choose page size, orientation and margins.
      'Trascinale in ordine e scegli formato di pagina, orientamento e margini.',
      // Select “Create PDF” to download the document.
      'Seleziona “Crea PDF” per scaricare il documento.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'I file restano sul tuo dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'L’elaborazione avviene nel tuo browser. Il documento non viene mai caricato su un server, quindi non c’è nulla da eliminare in seguito.',
      },
      {
        // Fit to any page size
        title: 'Si adatta a qualsiasi formato di pagina',
        // Keep each image at its natural size or fit it onto A4 or US Letter pages with even margins.
        body: 'Mantieni ogni immagine alla sua dimensione naturale oppure adattala a pagine A4 o US Letter con margini uniformi.',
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
        // Is Image to PDF free?
        q: 'Immagine in PDF è gratuito?',
        // Yes. Image to PDF is free to use without an account and does not add a watermark to your file.
        a: 'Sì. Immagine in PDF si usa gratuitamente senza account e non aggiunge filigrane al tuo file.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'I miei file vengono caricati da qualche parte?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Questo strumento funziona interamente nel tuo browser web usando JavaScript e Web Worker. Il file viene letto dal tuo dispositivo, elaborato in memoria e salvato di nuovo sul tuo dispositivo.',
      },
      {
        // Which image formats can I use?
        q: 'Quali formati di immagine posso usare?',
        // JPG/JPEG, PNG, WebP, GIF (first frame) and BMP. JPG images are embedded without re-compression to preserve quality.
        a: 'JPG/JPEG, PNG, WebP, GIF (primo fotogramma) e BMP. Le immagini JPG vengono incorporate senza ricompressione per preservare la qualità.',
      },
    ],
  },
  'pdf-to-excel': {
    // PDF to Excel
    name: 'PDF in Excel',
    // Extract tables from PDFs into editable Excel spreadsheets.
    summary: 'Estrai le tabelle dai PDF in fogli di calcolo Excel modificabili.',
    // Convert to XLSX
    cta: 'Converti in XLSX',
    seo: {
      // PDF to Excel Converter — Tables to XLSX
      title: 'Convertitore da PDF a Excel — Tabelle in XLSX',
      // Convert PDF tables into editable Excel spreadsheets in your browser. Rows and columns are detected and numbers become real cells you can sum and sort.
      description:
        'Converti le tabelle PDF in fogli Excel modificabili nel browser. Righe e colonne vengono rilevate e i numeri diventano vere celle da sommare e ordinare.',
      // Convert PDF to Excel
      h1: 'Converti PDF in Excel',
      // Stop retyping numbers from bank statements, invoices and reports. Tables are detected from how the text lines up and exported as rows and columns in an Excel workbook — on your device.
      intro:
        'Basta ridigitare i numeri di estratti conto, fatture e report. Le tabelle vengono rilevate dall’allineamento del testo ed esportate come righe e colonne in una cartella di lavoro Excel — sul tuo dispositivo.',
    },
    howTo: [
      // Open the PDF containing tables.
      'Apri il PDF che contiene tabelle.',
      // Choose one sheet per page or one sheet for everything, and which pages to convert.
      'Scegli un foglio per pagina o un unico foglio per tutto, e le pagine da convertire.',
      // Check the preview and download the XLSX workbook.
      'Controlla l’anteprima e scarica la cartella di lavoro XLSX.',
    ],
    benefits: [
      {
        // Real cells, not images
        title: 'Celle vere, non immagini',
        // Numbers land in separate cells as real numbers (1,250.00, (300) and 12% included), so formulas, sorting and filtering work straight away.
        body: 'I numeri finiscono in celle separate come veri numeri (inclusi 1,250.00, (300) e 12%), quindi formule, ordinamento e filtri funzionano subito.',
      },
      {
        // Files stay on your device
        title: 'I file restano sul tuo dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'L’elaborazione avviene nel tuo browser. Il documento non viene mai caricato su un server, quindi non c’è nulla da eliminare in seguito.',
      },
    ],
    faqs: [
      {
        // Are my files uploaded anywhere?
        q: 'I miei file vengono caricati da qualche parte?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Questo strumento funziona interamente nel tuo browser web usando JavaScript e Web Worker. Il file viene letto dal tuo dispositivo, elaborato in memoria e salvato di nuovo sul tuo dispositivo.',
      },
      {
        // Does it work with scanned statements?
        q: 'Funziona con estratti conto scansionati?',
        // Scanned PDFs need OCR first so the numbers can be read. Digitally created PDFs convert directly.
        a: 'I PDF scansionati richiedono prima l’OCR in modo che i numeri possano essere letti. I PDF creati digitalmente vengono convertiti direttamente.',
      },
      {
        // Will merged cells and borders be kept?
        q: 'Celle unite e bordi vengono mantenuti?',
        // No. Columns are found from how the text lines up; cell borders, colours and merged cells are not copied. Text outside tables is kept in column A in reading order.
        a: 'No. Le colonne vengono individuate dall’allineamento del testo; bordi, colori e celle unite non vengono copiati. Il testo fuori dalle tabelle viene conservato nella colonna A in ordine di lettura.',
      },
    ],
  },
  'excel-to-pdf': {
    // Excel to PDF
    name: 'Excel in PDF',
    // Convert spreadsheets into print-ready PDF pages.
    summary: 'Converti i fogli di calcolo in pagine PDF pronte per la stampa.',
    // Create PDF
    cta: 'Crea PDF',
    seo: {
      // Excel to PDF Converter — XLSX to PDF
      title: 'Convertitore da Excel a PDF — XLSX in PDF',
      // Convert Excel workbooks (XLS, XLSX, ODS, CSV) to PDF with gridlines, formatting and page breaks intact. Share spreadsheets that anyone can open.
      description:
        'Converti cartelle di lavoro Excel (XLS, XLSX, ODS, CSV) in PDF con griglia, formattazione e interruzioni di pagina intatte. Condividi fogli apribili da tutti.',
      // Convert Excel to PDF
      h1: 'Converti Excel in PDF',
      // Share spreadsheets as PDFs that open anywhere and cannot be accidentally edited. Formatting, column widths and page breaks from your workbook are respected.
      intro:
        'Condividi i fogli di calcolo come PDF che si aprono ovunque e non possono essere modificati per errore. Formattazione, larghezze delle colonne e interruzioni di pagina della cartella di lavoro vengono rispettate.',
    },
    howTo: [
      // Upload an XLS, XLSX, ODS or CSV file.
      'Carica un file XLS, XLSX, ODS o CSV.',
      // Wait for the conversion.
      'Attendi la conversione.',
      // Download the PDF.
      'Scarica il PDF.',
    ],
    benefits: [
      {
        // Respects print settings
        title: 'Rispetta le impostazioni di stampa',
        // Print areas, page orientation and scaling defined in the workbook are used for the PDF pages.
        body: 'Aree di stampa, orientamento della pagina e scalatura definiti nella cartella di lavoro vengono usati per le pagine PDF.',
      },
      {
        // Secure cloud processing
        title: 'Elaborazione nel cloud sicuro',
        // This tool sends your file to a configured conversion service. PDF NOVA does not keep a document history; the selected provider has its own data-handling and retention terms.
        body: 'Questo strumento invia il tuo file a un servizio di conversione configurato. PDF NOVA non conserva una cronologia dei documenti; il fornitore selezionato ha propri termini di gestione e conservazione dei dati.',
      },
    ],
    faqs: [
      {
        // Is Excel to PDF free?
        q: 'Excel in PDF è gratuito?',
        // Yes. Excel to PDF is free to use without an account and does not add a watermark to your file.
        a: 'Sì. Excel in PDF si usa gratuitamente senza account e non aggiunge filigrane al tuo file.',
      },
      {
        // Is it safe to upload my document?
        q: 'È sicuro caricare il mio documento?',
        // Your file is sent to the configured conversion provider to produce the result. PDF NOVA does not save uploads to a document database or application logs. Its local conversion service removes temporary files after each request; external providers have their own retention terms.
        a: 'Il tuo file viene inviato al fornitore di conversione configurato per produrre il risultato. PDF NOVA non salva i caricamenti in un database di documenti né nei log dell’applicazione. Il suo servizio di conversione locale elimina i file temporanei dopo ogni richiesta; i fornitori esterni hanno propri termini di conservazione.',
      },
    ],
  },
  'pdf-to-powerpoint': {
    // PDF to PowerPoint
    name: 'PDF in PowerPoint',
    // Turn PDF pages into PowerPoint slides with editable text boxes.
    summary: 'Trasforma le pagine PDF in diapositive PowerPoint con caselle di testo modificabili.',
    // Convert to PPTX
    cta: 'Converti in PPTX',
    seo: {
      // PDF to PowerPoint — Convert PDF to Editable PPTX
      title: 'PDF in PowerPoint — Converti in PPTX modificabile',
      // Convert PDF pages into PowerPoint slides in your browser. Text comes back as editable text boxes in its original size, weight, colour and position.
      description:
        'Converti le pagine PDF in diapositive PowerPoint nel browser. Il testo torna in caselle modificabili con dimensione, peso, colore e posizione originali.',
      // Convert PDF to PowerPoint
      h1: 'Converti PDF in PowerPoint',
      // Got a deck only as a PDF? Turn every page into a slide with the text in real text boxes you can edit, while pictures and backgrounds stay exactly where they were. The conversion runs on your device.
      intro:
        'Hai una presentazione solo in PDF? Trasforma ogni pagina in una diapositiva con il testo in vere caselle di testo modificabili, mentre immagini e sfondi restano esattamente dove erano. La conversione avviene sul tuo dispositivo.',
    },
    howTo: [
      // Open the PDF presentation.
      'Apri la presentazione PDF.',
      // Choose editable text or an exact picture of each page, and which pages to convert.
      'Scegli testo modificabile o un’immagine esatta di ogni pagina, e le pagine da convertire.',
      // Download the PPTX and open it in PowerPoint, Keynote or Google Slides.
      'Scarica il PPTX e aprilo in PowerPoint, Keynote o Google Slides.',
    ],
    benefits: [
      {
        // Editable slides
        title: 'Diapositive modificabili',
        // Text is lifted off the page and placed back in text boxes with the original size, weight and colour, so you can change wording without rebuilding slides.
        body: 'Il testo viene estratto dalla pagina e rimesso in caselle di testo con dimensione, peso e colore originali, così puoi cambiare le parole senza ricostruire le diapositive.',
      },
      {
        // Files stay on your device
        title: 'I file restano sul tuo dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'L’elaborazione avviene nel tuo browser. Il documento non viene mai caricato su un server, quindi non c’è nulla da eliminare in seguito.',
      },
    ],
    faqs: [
      {
        // Are my files uploaded anywhere?
        q: 'I miei file vengono caricati da qualche parte?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Questo strumento funziona interamente nel tuo browser web usando JavaScript e Web Worker. Il file viene letto dal tuo dispositivo, elaborato in memoria e salvato di nuovo sul tuo dispositivo.',
      },
      {
        // Are pictures, charts and shapes editable too?
        q: 'Anche immagini, grafici e forme sono modificabili?',
        // No. Text becomes editable text boxes; pictures, shapes, charts and backgrounds stay together as one picture behind the text. Choose “Exact look” if you only need to present the pages.
        a: 'No. Il testo diventa caselle di testo modificabili; immagini, forme, grafici e sfondi restano insieme come un’unica immagine dietro il testo. Scegli “Aspetto esatto” se ti serve solo presentare le pagine.',
      },
      {
        // Will the fonts match?
        q: 'I font corrisponderanno?',
        // Fonts embedded in the PDF are replaced by the closest font installed with PowerPoint (for example Helvetica becomes Arial), so line widths can differ slightly from the original.
        a: 'I font incorporati nel PDF vengono sostituiti dal font più simile installato con PowerPoint (ad esempio Helvetica diventa Arial), quindi la larghezza delle righe può differire leggermente dall’originale.',
      },
      {
        // Does it work with scanned PDFs?
        q: 'Funziona con i PDF scansionati?',
        // Scanned pages are kept as pictures. Run OCR PDF first if you need their text to be editable.
        a: 'Le pagine scansionate vengono mantenute come immagini. Esegui prima OCR PDF se ti serve che il loro testo sia modificabile.',
      },
    ],
  },
  'powerpoint-to-pdf': {
    // PowerPoint to PDF
    name: 'PowerPoint in PDF',
    // Publish PPT and PPTX decks as crisp PDF slides.
    summary: 'Pubblica presentazioni PPT e PPTX come diapositive PDF nitide.',
    // Create PDF
    cta: 'Crea PDF',
    seo: {
      // PowerPoint to PDF — Convert PPTX to PDF
      title: 'PowerPoint in PDF — Converti PPTX in PDF',
      // Convert PowerPoint presentations (PPT, PPTX, ODP) to PDF. Slides keep their fonts, images and layout — ideal for sharing handouts and board packs.
      description:
        'Converti presentazioni PowerPoint (PPT, PPTX, ODP) in PDF. Le diapositive mantengono font, immagini e layout — ideale per dispense e documenti per il consiglio.',
      // Convert PowerPoint to PDF
      h1: 'Converti PowerPoint in PDF',
      // Share presentations as PDFs that look the same on every device, even without PowerPoint installed. Each slide becomes one crisp PDF page.
      intro:
        'Condividi le presentazioni come PDF che appaiono uguali su ogni dispositivo, anche senza PowerPoint installato. Ogni diapositiva diventa una pagina PDF nitida.',
    },
    howTo: [
      // Upload a PPT, PPTX or ODP file.
      'Carica un file PPT, PPTX o ODP.',
      // Wait for the conversion.
      'Attendi la conversione.',
      // Download the PDF.
      'Scarica il PDF.',
    ],
    benefits: [
      {
        // One slide per page
        title: 'Una diapositiva per pagina',
        // Each slide is converted to a page with vector text, so it stays sharp when zoomed or printed.
        body: 'Ogni diapositiva viene convertita in una pagina con testo vettoriale, così resta nitida con lo zoom o in stampa.',
      },
      {
        // Secure cloud processing
        title: 'Elaborazione nel cloud sicuro',
        // This tool sends your file to a configured conversion service. PDF NOVA does not keep a document history; the selected provider has its own data-handling and retention terms.
        body: 'Questo strumento invia il tuo file a un servizio di conversione configurato. PDF NOVA non conserva una cronologia dei documenti; il fornitore selezionato ha propri termini di gestione e conservazione dei dati.',
      },
    ],
    faqs: [
      {
        // Is PowerPoint to PDF free?
        q: 'PowerPoint in PDF è gratuito?',
        // Yes. PowerPoint to PDF is free to use without an account and does not add a watermark to your file.
        a: 'Sì. PowerPoint in PDF si usa gratuitamente senza account e non aggiunge filigrane al tuo file.',
      },
      {
        // Is it safe to upload my document?
        q: 'È sicuro caricare il mio documento?',
        // Your file is sent to the configured conversion provider to produce the result. PDF NOVA does not save uploads to a document database or application logs. Its local conversion service removes temporary files after each request; external providers have their own retention terms.
        a: 'Il tuo file viene inviato al fornitore di conversione configurato per produrre il risultato. PDF NOVA non salva i caricamenti in un database di documenti né nei log dell’applicazione. Il suo servizio di conversione locale elimina i file temporanei dopo ogni richiesta; i fornitori esterni hanno propri termini di conservazione.',
      },
    ],
  },
  'html-to-pdf': {
    // HTML to PDF
    name: 'HTML in PDF',
    // Convert an uploaded HTML file into a PDF.
    summary: 'Converti un file HTML caricato in un PDF.',
    // Convert Page
    cta: 'Converti la pagina',
    seo: {
      // HTML to PDF — Convert an HTML File
      title: 'HTML in PDF — Converti un file HTML',
      // Upload an HTML file and convert it to PDF through the configured conversion service. Page size and margins use the provider defaults.
      description:
        'Carica un file HTML e convertilo in PDF tramite il servizio di conversione configurato. Formato di pagina e margini usano i valori predefiniti del fornitore.',
      // Convert HTML to PDF
      h1: 'Converti HTML in PDF',
      // Convert a saved HTML file into a PDF for sharing or offline reading. Upload the file to the configured conversion service; URL capture and custom page settings are not available yet.
      intro:
        'Converti un file HTML salvato in un PDF da condividere o leggere offline. Carica il file sul servizio di conversione configurato; l’acquisizione da URL e le impostazioni di pagina personalizzate non sono ancora disponibili.',
    },
    howTo: [
      // Upload an HTML file.
      'Carica un file HTML.',
      // Select Convert & Download to use the provider defaults.
      'Seleziona Converti e scarica per usare i valori predefiniti del fornitore.',
      // Review the downloaded PDF.
      'Controlla il PDF scaricato.',
    ],
    benefits: [
      {
        // PDF from saved HTML
        title: 'PDF da HTML salvato',
        // Convert a local HTML file without installing a desktop converter. External images, fonts and styles depend on what the conversion service can access.
        body: 'Converti un file HTML locale senza installare un convertitore desktop. Immagini, font e stili esterni dipendono da ciò a cui il servizio di conversione può accedere.',
      },
      {
        // Secure cloud processing
        title: 'Elaborazione nel cloud sicuro',
        // This tool sends your file to a configured conversion service. PDF NOVA does not keep a document history; the selected provider has its own data-handling and retention terms.
        body: 'Questo strumento invia il tuo file a un servizio di conversione configurato. PDF NOVA non conserva una cronologia dei documenti; il fornitore selezionato ha propri termini di gestione e conservazione dei dati.',
      },
    ],
    faqs: [
      {
        // Is HTML to PDF free?
        q: 'HTML in PDF è gratuito?',
        // Yes. HTML to PDF is free to use without an account and does not add a watermark to your file.
        a: 'Sì. HTML in PDF si usa gratuitamente senza account e non aggiunge filigrane al tuo file.',
      },
      {
        // Is it safe to upload my document?
        q: 'È sicuro caricare il mio documento?',
        // Your file is sent to the configured conversion provider to produce the result. PDF NOVA does not save uploads to a document database or application logs. Its local conversion service removes temporary files after each request; external providers have their own retention terms.
        a: 'Il tuo file viene inviato al fornitore di conversione configurato per produrre il risultato. PDF NOVA non salva i caricamenti in un database di documenti né nei log dell’applicazione. Il suo servizio di conversione locale elimina i file temporanei dopo ogni richiesta; i fornitori esterni hanno propri termini di conservazione.',
      },
    ],
  },
  'pdf-to-text': {
    // PDF to Text
    name: 'PDF in testo',
    // Extract the text from a PDF as plain text or Markdown.
    summary: 'Estrai il testo da un PDF come testo semplice o Markdown.',
    // Extract Text
    cta: 'Estrai il testo',
    seo: {
      // PDF to Text — Extract Text from PDF Online
      title: 'PDF in testo — Estrai il testo da un PDF online',
      // Extract all text from a PDF as plain text or Markdown, page by page. Copy it or download a .txt/.md file. Runs locally in your browser for privacy.
      description:
        'Estrai tutto il testo da un PDF come testo semplice o Markdown, pagina per pagina. Copialo o scarica un file .txt/.md. Funziona in locale nel browser.',
      // Extract Text from PDF
      h1: 'Estrai il testo da un PDF',
      // Pull the text out of a PDF to reuse it in notes, emails, code or AI tools. Choose plain text or Markdown, keep page breaks if you need them, and copy or download the result.
      intro:
        'Estrai il testo da un PDF per riutilizzarlo in appunti, email, codice o strumenti di IA. Scegli testo semplice o Markdown, mantieni le interruzioni di pagina se ti servono e copia o scarica il risultato.',
    },
    howTo: [
      // Open the PDF.
      'Apri il PDF.',
      // Choose plain text or Markdown and whether to include page separators.
      'Scegli testo semplice o Markdown e se includere i separatori di pagina.',
      // Copy the extracted text or download it as a file.
      'Copia il testo estratto o scaricalo come file.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'I file restano sul tuo dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'L’elaborazione avviene nel tuo browser. Il documento non viene mai caricato su un server, quindi non c’è nulla da eliminare in seguito.',
      },
      {
        // Copy-ready output
        title: 'Output pronto da copiare',
        // Text is joined into readable lines and paragraphs instead of the broken fragments you get from copy-and-paste.
        body: 'Il testo viene unito in righe e paragrafi leggibili invece dei frammenti spezzati che si ottengono con copia e incolla.',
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
        // Is PDF to Text free?
        q: 'PDF in testo è gratuito?',
        // Yes. PDF to Text is free to use without an account and does not add a watermark to your file.
        a: 'Sì. PDF in testo si usa gratuitamente senza account e non aggiunge filigrane al tuo file.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'I miei file vengono caricati da qualche parte?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Questo strumento funziona interamente nel tuo browser web usando JavaScript e Web Worker. Il file viene letto dal tuo dispositivo, elaborato in memoria e salvato di nuovo sul tuo dispositivo.',
      },
      {
        // Why is no text found in my PDF?
        q: 'Perché nel mio PDF non viene trovato testo?',
        // The PDF is probably a scan, which contains images rather than text. Use OCR PDF to recognise the text first.
        a: 'Il PDF è probabilmente una scansione, che contiene immagini anziché testo. Usa OCR PDF per riconoscere prima il testo.',
      },
    ],
  },
  'extract-pdf-images': {
    // Extract Images from PDF
    name: 'Estrai immagini dal PDF',
    // Save the pictures stored inside a PDF as JPG or PNG files.
    summary: 'Salva le immagini contenute in un PDF come file JPG o PNG.',
    // Extract Images
    cta: 'Estrai le immagini',
    seo: {
      // Extract Images from PDF — JPG and PNG
      title: 'Estrai immagini dal PDF — JPG e PNG',
      // Extract the pictures stored in a PDF in your browser. JPEGs are saved exactly as embedded, other images as PNG with transparency. Download singly or as a ZIP.
      description:
        'Estrai nel browser le immagini di un PDF. I JPEG restano esattamente come incorporati, le altre immagini come PNG con trasparenza. Scarica singole o in ZIP.',
      // Extract Images from a PDF
      h1: 'Estrai le immagini da un PDF',
      // Get the photos, logos and scans out of a PDF at their original size. Every picture is listed once with a preview, its size and the pages it appears on; pick the ones you want and download them individually or as a ZIP.
      intro:
        'Ricava foto, loghi e scansioni da un PDF alla loro dimensione originale. Ogni immagine è elencata una sola volta con un’anteprima, le sue dimensioni e le pagine in cui compare; scegli quelle che vuoi e scaricale singolarmente o come ZIP.',
    },
    howTo: [
      // Open the PDF and choose which pages to read.
      'Apri il PDF e scegli quali pagine leggere.',
      // Select “Extract images” and look through the previews. Hide tiny icons with the size filter.
      'Seleziona “Estrai immagini” e scorri le anteprime. Nascondi le icone minuscole con il filtro per dimensione.',
      // Tick the pictures you want and download them one by one or as a ZIP file.
      'Spunta le immagini che vuoi e scaricale una per una o come file ZIP.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'I file restano sul tuo dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'L’elaborazione avviene nel tuo browser. Il documento non viene mai caricato su un server, quindi non c’è nulla da eliminare in seguito.',
      },
      {
        // JPEGs are not re-encoded
        title: 'I JPEG non vengono ricodificati',
        // A JPEG picture is saved byte for byte as it is stored in the PDF, so there is no second round of compression. Other pictures are written losslessly as PNG, with their transparency.
        body: 'Un’immagine JPEG viene salvata byte per byte così com’è memorizzata nel PDF, quindi non c’è una seconda compressione. Le altre immagini vengono scritte senza perdita come PNG, con la loro trasparenza.',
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
        // Is Extract Images from PDF free?
        q: 'Estrai immagini dal PDF è gratuito?',
        // Yes. Extract Images from PDF is free to use without an account and does not add a watermark to your file.
        a: 'Sì. Estrai immagini dal PDF si usa gratuitamente senza account e non aggiunge filigrane al tuo file.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'I miei file vengono caricati da qualche parte?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Questo strumento funziona interamente nel tuo browser web usando JavaScript e Web Worker. Il file viene letto dal tuo dispositivo, elaborato in memoria e salvato di nuovo sul tuo dispositivo.',
      },
      {
        // Which pictures can be extracted?
        q: 'Quali immagini si possono estrarre?',
        // The images stored in the file: photos, logos, scans and masked pictures, including those drawn inside page templates. Vector graphics, charts drawn as lines and text are not pictures and are not listed; pictures embedded directly in a page’s content stream (inline images) are not extracted.
        a: 'Le immagini memorizzate nel file: foto, loghi, scansioni e immagini con maschera, comprese quelle disegnate dentro i modelli di pagina. Grafica vettoriale, grafici disegnati con linee e testo non sono immagini e non vengono elencati; le immagini incorporate direttamente nel flusso di contenuto di una pagina (immagini inline) non vengono estratte.',
      },
      {
        // Why is a picture a PNG and not a JPG?
        q: 'Perché un’immagine è un PNG e non un JPG?',
        // Only pictures that the PDF stores as ordinary RGB or grey JPEG data can be copied unchanged. CMYK, indexed-colour, black-and-white, JPEG 2000 and masked or transparent pictures are decoded first and saved as PNG. CMYK colours are converted to RGB, so they can differ slightly from the printed colours.
        a: 'Solo le immagini che il PDF memorizza come ordinari dati JPEG RGB o in scala di grigi possono essere copiate invariate. Le immagini CMYK, a colori indicizzati, in bianco e nero, JPEG 2000 e quelle con maschera o trasparenza vengono prima decodificate e salvate come PNG. I colori CMYK vengono convertiti in RGB, quindi possono differire leggermente dai colori stampati.',
      },
      {
        // Why does a scanned PDF give one big picture per page?
        q: 'Perché un PDF scansionato dà una grande immagine per pagina?',
        // A scan stores each page as a single picture of the whole page. Extracting it returns that page image; use OCR PDF if you want the text.
        a: 'Una scansione memorizza ogni pagina come un’unica immagine dell’intera pagina. L’estrazione restituisce quell’immagine della pagina; usa OCR PDF se vuoi il testo.',
      },
      {
        // Are there limits?
        q: 'Ci sono limiti?',
        // Pictures that have to be decoded are skipped above 80 megapixels, and decoding stops once the output reaches about 600 MB so the browser does not run out of memory — extract the remaining pages with a custom page range. JPEGs that are copied unchanged have no size limit. Password-protected PDFs must be unlocked first.
        a: 'Le immagini che devono essere decodificate vengono saltate oltre 80 megapixel, e la decodifica si ferma quando l’output raggiunge circa 600 MB, in modo che il browser non esaurisca la memoria — estrai le pagine rimanenti con un intervallo di pagine personalizzato. I JPEG copiati invariati non hanno limite di dimensione. I PDF protetti da password vanno prima sbloccati.',
      },
    ],
  },
  'pdf-to-csv': {
    // PDF to CSV
    name: 'PDF in CSV',
    // Turn tables, statements and receipts in a PDF into CSV files.
    summary: 'Trasforma tabelle, estratti conto e ricevute di un PDF in file CSV.',
    // Convert to CSV
    cta: 'Converti in CSV',
    seo: {
      // PDF to CSV — Extract Tables and Receipts
      title: 'PDF in CSV — Estrai tabelle e ricevute',
      // Convert tables, bank statements and receipts in a PDF to CSV in your browser. One file per table or page, comma or semicolon, Excel-ready. Nothing is uploaded.
      description:
        'Converti nel browser tabelle, estratti conto e ricevute di un PDF in CSV. Un file per tabella o pagina, virgola o punto e virgola, per Excel. Senza caricamento.',
      // Convert PDF Tables to CSV
      h1: 'Converti tabelle PDF in CSV',
      // Pull tables, statements and receipts out of a PDF as CSV for Excel, Google Sheets or an accounting tool. Tables are detected from how the text lines up, shown in a preview, and exported one file per table or per page.
      intro:
        'Ricava tabelle, estratti conto e ricevute da un PDF come CSV per Excel, Fogli Google o un software di contabilità. Le tabelle vengono rilevate dall’allineamento del testo, mostrate in anteprima ed esportate con un file per tabella o per pagina.',
    },
    howTo: [
      // Open the PDF. The tables on every page are detected on your device.
      'Apri il PDF. Le tabelle di ogni pagina vengono rilevate sul tuo dispositivo.',
      // Check the preview, choose one CSV per table or per page, and set the delimiter and number format.
      'Controlla l’anteprima, scegli un CSV per tabella o per pagina e imposta il delimitatore e il formato dei numeri.',
      // Download the selected tables as a single CSV or as a ZIP.
      'Scarica le tabelle selezionate come un unico CSV o come ZIP.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'I file restano sul tuo dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'L’elaborazione avviene nel tuo browser. Il documento non viene mai caricato su un server, quindi non c’è nulla da eliminare in seguito.',
      },
      {
        // Excel-ready files
        title: 'File pronti per Excel',
        // Fields are quoted correctly, UTF-8 comes with an optional byte order mark so accents survive in Excel, and you can choose comma or semicolon delimiters and a decimal point or comma.
        body: 'I campi sono racchiusi correttamente tra virgolette, l’UTF-8 include un byte order mark facoltativo così gli accenti sopravvivono in Excel, e puoi scegliere come delimitatori virgola o punto e virgola e come separatore decimale punto o virgola.',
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
        // Is PDF to CSV free?
        q: 'PDF in CSV è gratuito?',
        // Yes. PDF to CSV is free to use without an account and does not add a watermark to your file.
        a: 'Sì. PDF in CSV si usa gratuitamente senza account e non aggiunge filigrane al tuo file.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'I miei file vengono caricati da qualche parte?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Questo strumento funziona interamente nel tuo browser web usando JavaScript e Web Worker. Il file viene letto dal tuo dispositivo, elaborato in memoria e salvato di nuovo sul tuo dispositivo.',
      },
      {
        // How are tables found?
        q: 'Come vengono trovate le tabelle?',
        // Columns are detected from how the text lines up on the page, using the same method as PDF to Excel. Lines with two or more aligned columns form a table; a large vertical gap starts a new one. Borders, colours and merged cells are not used, so check the preview.
        a: 'Le colonne vengono rilevate dall’allineamento del testo sulla pagina, con lo stesso metodo di PDF in Excel. Le righe con due o più colonne allineate formano una tabella; un ampio spazio verticale ne inizia una nuova. Bordi, colori e celle unite non vengono usati, quindi controlla l’anteprima.',
      },
      {
        // Does it work with scanned receipts and photos?
        q: 'Funziona con ricevute e foto scansionate?',
        // Not directly: a scan contains an image, not text. Run OCR PDF first to add a text layer, then open the result here.
        a: 'Non direttamente: una scansione contiene un’immagine, non testo. Esegui prima OCR PDF per aggiungere un livello di testo, poi apri qui il risultato.',
      },
      {
        // What happens to numbers?
        q: 'Cosa succede ai numeri?',
        // By default numbers such as 1,250.00, (84.20) or $1,200 are written as plain numbers (1250, -84.2, 1200) so a spreadsheet can add them up; turn this off to keep the text as printed. Cells that begin with = + - or @ and are not numbers get a leading apostrophe so a spreadsheet does not run them as formulas.
        a: 'Per impostazione predefinita numeri come 1,250.00, (84.20) o $1,200 vengono scritti come numeri semplici (1250, -84.2, 1200) in modo che un foglio di calcolo possa sommarli; disattiva l’opzione per mantenere il testo com’è stampato. Le celle che iniziano con = + - o @ e non sono numeri ricevono un apostrofo iniziale, così un foglio di calcolo non le esegue come formule.',
      },
    ],
  },
  'read-pdf-aloud': {
    // Read PDF Aloud
    name: 'Leggi il PDF ad alta voce',
    // Listen to a PDF read aloud, sentence by sentence, with your browser’s voices.
    summary: 'Ascolta un PDF letto ad alta voce, frase per frase, con le voci del tuo browser.',
    // Read Aloud
    cta: 'Leggi ad alta voce',
    seo: {
      // Read PDF Aloud — Text to Speech for PDFs
      title: 'Leggi il PDF ad alta voce — Sintesi vocale per PDF',
      // Listen to a PDF with your browser’s built-in voices. Pick a language and voice, set the speed, skip by sentence or page and follow the highlight. No upload.
      description:
        'Ascolta un PDF con le voci del browser. Scegli lingua e voce, imposta la velocità, salta per frase o pagina e segui l’evidenziazione. Senza caricamento.',
      // Read a PDF Aloud
      h1: 'Leggi un PDF ad alta voce',
      // Have a document read to you while you do something else. The text is taken from the PDF in reading order and spoken one sentence at a time with the voices on your device; the sentence being read is highlighted, and you can pause, skip, change the speed and jump to any page.
      intro:
        'Fatti leggere un documento mentre fai altro. Il testo viene preso dal PDF in ordine di lettura e pronunciato una frase alla volta con le voci del tuo dispositivo; la frase letta è evidenziata e puoi mettere in pausa, saltare, cambiare la velocità e passare a qualsiasi pagina.',
    },
    howTo: [
      // Open the PDF. Its text is extracted on your device.
      'Apri il PDF. Il suo testo viene estratto sul tuo dispositivo.',
      // Choose a language, a voice and a speed.
      'Scegli una lingua, una voce e una velocità.',
      // Press Play. Use the skip buttons or select a sentence to jump around; the current sentence is highlighted.
      'Premi Riproduci. Usa i pulsanti di salto o seleziona una frase per spostarti; la frase corrente è evidenziata.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'I file restano sul tuo dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'L’elaborazione avviene nel tuo browser. Il documento non viene mai caricato su un server, quindi non c’è nulla da eliminare in seguito.',
      },
      {
        // Your own voices
        title: 'Le tue voci',
        // Speech comes from the voices installed in your browser or operating system, in every language they offer, with adjustable speed. PDF NOVA has no speech service.
        body: 'La voce proviene dalle voci installate nel tuo browser o sistema operativo, in tutte le lingue che offrono, con velocità regolabile. PDF NOVA non ha un servizio vocale.',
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
        // Is Read PDF Aloud free?
        q: 'Leggi il PDF ad alta voce è gratuito?',
        // Yes. Read PDF Aloud is free to use without an account and does not add a watermark to your file.
        a: 'Sì. Leggi il PDF ad alta voce si usa gratuitamente senza account e non aggiunge filigrane al tuo file.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'I miei file vengono caricati da qualche parte?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Questo strumento funziona interamente nel tuo browser web usando JavaScript e Web Worker. Il file viene letto dal tuo dispositivo, elaborato in memoria e salvato di nuovo sul tuo dispositivo.',
      },
      {
        // Is anything sent to a speech service?
        q: 'Viene inviato qualcosa a un servizio vocale?',
        // PDF NOVA never uploads the document. Voices that run on your device read it locally. Some browsers also offer online voices (marked “online” in the list), which send each sentence to the browser’s speech provider; choose a voice without that mark to keep everything on the device.
        a: 'PDF NOVA non carica mai il documento. Le voci eseguite sul tuo dispositivo lo leggono in locale. Alcuni browser offrono anche voci online (contrassegnate “online” nell’elenco), che inviano ogni frase al fornitore vocale del browser; scegli una voce senza quel contrassegno per tenere tutto sul dispositivo.',
      },
      {
        // Why is there no voice to choose?
        q: 'Perché non c’è nessuna voce da scegliere?',
        // Your browser or system has no text-to-speech voices installed. Add a voice in your system’s speech settings, or try another current browser, then reload the page.
        a: 'Il tuo browser o sistema non ha voci di sintesi vocale installate. Aggiungi una voce nelle impostazioni vocali del sistema, oppure prova un altro browser aggiornato, poi ricarica la pagina.',
      },
      {
        // Why does it say there is no text?
        q: 'Perché dice che non c’è testo?',
        // The PDF is probably a scan, which holds pictures of pages instead of text. Run OCR PDF first to recognise the text, then open the result here.
        a: 'Il PDF è probabilmente una scansione, che contiene immagini di pagine anziché testo. Esegui prima OCR PDF per riconoscere il testo, poi apri qui il risultato.',
      },
      {
        // Where does it resume after a pause?
        q: 'Da dove riprende dopo una pausa?',
        // At the start of the sentence that was being read, because not every browser can pause in the middle of a sentence.
        a: 'Dall’inizio della frase che veniva letta, perché non tutti i browser possono mettere in pausa nel mezzo di una frase.',
      },
    ],
  },
  'pdf-to-pdfa': {
    // PDF to PDF/A
    name: 'PDF in PDF/A',
    // Convert PDFs to PDF/A for long-term archiving.
    summary: 'Converti i PDF in PDF/A per l’archiviazione a lungo termine.',
    // Convert to PDF/A
    cta: 'Converti in PDF/A',
    seo: {
      // PDF to PDF/A Converter — Archival PDFs
      title: 'Convertitore da PDF a PDF/A — PDF per archiviazione',
      // Convert a PDF to PDF/A-2b through the configured Gotenberg service. Verify the result against your archive or filing requirements before submitting it.
      description:
        'Converti un PDF in PDF/A-2b tramite il servizio Gotenberg configurato. Verifica il risultato rispetto ai requisiti del tuo archivio prima di consegnarlo.',
      // Convert PDF to PDF/A
      h1: 'Converti PDF in PDF/A',
      // Create a PDF that targets the PDF/A-2b archival format using Gotenberg. This tool uses a fixed conformance level; check the output against the requirements of the archive or service receiving it.
      intro:
        'Crea un PDF che punta al formato di archiviazione PDF/A-2b tramite Gotenberg. Questo strumento usa un livello di conformità fisso; verifica l’output rispetto ai requisiti dell’archivio o del servizio che lo riceve.',
    },
    howTo: [
      // Upload your PDF.
      'Carica il tuo PDF.',
      // Select Convert & Download to target PDF/A-2b.
      'Seleziona Converti e scarica per puntare a PDF/A-2b.',
      // Validate the downloaded PDF against your archival requirements.
      'Convalida il PDF scaricato rispetto ai tuoi requisiti di archiviazione.',
    ],
    benefits: [
      {
        // PDF/A-2b target
        title: 'Obiettivo PDF/A-2b',
        // The conversion service is configured for PDF/A-2b. PDF NOVA does not independently certify the output against the standard.
        body: 'Il servizio di conversione è configurato per PDF/A-2b. PDF NOVA non certifica in modo indipendente l’output rispetto allo standard.',
      },
      {
        // Secure cloud processing
        title: 'Elaborazione nel cloud sicuro',
        // This tool sends your file to a configured conversion service. PDF NOVA does not keep a document history; the selected provider has its own data-handling and retention terms.
        body: 'Questo strumento invia il tuo file a un servizio di conversione configurato. PDF NOVA non conserva una cronologia dei documenti; il fornitore selezionato ha propri termini di gestione e conservazione dei dati.',
      },
    ],
    faqs: [
      {
        // Is it safe to upload my document?
        q: 'È sicuro caricare il mio documento?',
        // Your file is sent to the configured conversion provider to produce the result. PDF NOVA does not save uploads to a document database or application logs. Its local conversion service removes temporary files after each request; external providers have their own retention terms.
        a: 'Il tuo file viene inviato al fornitore di conversione configurato per produrre il risultato. PDF NOVA non salva i caricamenti in un database di documenti né nei log dell’applicazione. Il suo servizio di conversione locale elimina i file temporanei dopo ogni richiesta; i fornitori esterni hanno propri termini di conservazione.',
      },
      {
        // Can I choose another PDF/A level?
        q: 'Posso scegliere un altro livello PDF/A?',
        // This tool currently targets PDF/A-2b only. Check the receiving archive or service for its required level; PDF/A-1b and PDF/A-3b are not selectable here.
        a: 'Questo strumento punta attualmente solo a PDF/A-2b. Verifica quale livello richiede l’archivio o il servizio ricevente; PDF/A-1b e PDF/A-3b non sono selezionabili qui.',
      },
    ],
  },
  'ocr-pdf': {
    // OCR PDF
    name: 'OCR PDF',
    // Recognise text in scanned PDFs and images — English, French, Arabic, Spanish, German, Italian.
    summary:
      'Riconosci il testo in PDF e immagini scansionati — inglese, francese, arabo, spagnolo, tedesco, italiano.',
    // Recognise Text
    cta: 'Riconosci il testo',
    seo: {
      // OCR PDF — Recognise Text in Scans & Images
      title: 'OCR PDF — Riconosci il testo in scansioni e immagini',
      // Free OCR in your browser: recognise text in scans and photos in English, French, Arabic, Spanish, German and Italian. Get a searchable PDF or text — no upload.
      description:
        'OCR gratis nel browser: testo da scansioni e foto in inglese, francese, arabo, spagnolo, tedesco e italiano. Ottieni PDF ricercabile o testo, senza caricamento.',
      // OCR PDF — Recognise Text in Scans
      h1: 'OCR PDF — Riconosci il testo nelle scansioni',
      // Scanned documents are just pictures of text. OCR (optical character recognition) reads the words and adds an invisible text layer, so you can search, select and copy text — or export it as plain text. Recognition runs on your device.
      intro:
        'I documenti scansionati sono solo immagini di testo. L’OCR (riconoscimento ottico dei caratteri) legge le parole e aggiunge un livello di testo invisibile, così puoi cercare, selezionare e copiare il testo — o esportarlo come testo semplice. Il riconoscimento avviene sul tuo dispositivo.',
    },
    howTo: [
      // Open a scanned PDF, or photos/scans of pages (JPG, PNG, WebP).
      'Apri un PDF scansionato, oppure foto/scansioni di pagine (JPG, PNG, WebP).',
      // Choose the document language(s) — up to three.
      'Scegli la lingua o le lingue del documento — fino a tre.',
      // Run OCR, check the confidence per page, then download the searchable PDF or the text.
      'Esegui l’OCR, controlla l’affidabilità per pagina, poi scarica il PDF ricercabile o il testo.',
    ],
    benefits: [
      {
        // Searchable PDFs
        title: 'PDF ricercabili',
        // Each page keeps its original look; an invisible text layer is added on top, so the PDF becomes searchable and copyable.
        body: 'Ogni pagina mantiene il suo aspetto originale; sopra viene aggiunto un livello di testo invisibile, così il PDF diventa ricercabile e copiabile.',
      },
      {
        // Six languages
        title: 'Sei lingue',
        // English, French, Arabic, Spanish, German and Italian, including accents and right-to-left Arabic.
        body: 'Inglese, francese, arabo, spagnolo, tedesco e italiano, inclusi gli accenti e l’arabo da destra a sinistra.',
      },
      {
        // Files stay on your device
        title: 'I file restano sul tuo dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'L’elaborazione avviene nel tuo browser. Il documento non viene mai caricato su un server, quindi non c’è nulla da eliminare in seguito.',
      },
    ],
    faqs: [
      {
        // Are my files uploaded anywhere?
        q: 'I miei file vengono caricati da qualche parte?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Questo strumento funziona interamente nel tuo browser web usando JavaScript e Web Worker. Il file viene letto dal tuo dispositivo, elaborato in memoria e salvato di nuovo sul tuo dispositivo.',
      },
      {
        // How accurate is OCR?
        q: 'Quanto è accurato l’OCR?',
        // Clean, upright scans at 300 DPI usually recognise very accurately. Low-resolution photos, handwriting, skewed or sideways pages and decorative fonts reduce accuracy — words with low confidence are highlighted so you can check them.
        a: 'Scansioni pulite e dritte a 300 DPI di solito vengono riconosciute con grande precisione. Foto a bassa risoluzione, scrittura a mano, pagine inclinate o di traverso e font decorativi riducono l’accuratezza: le parole con bassa affidabilità vengono evidenziate così puoi controllarle.',
      },
      {
        // Why is the first run slower?
        q: 'Perché la prima esecuzione è più lenta?',
        // The recognition engine and the language model (1–3 MB per language) are downloaded once, then cached by your browser.
        a: 'Il motore di riconoscimento e il modello linguistico (1–3 MB per lingua) vengono scaricati una sola volta, poi memorizzati nella cache del browser.',
      },
    ],
  },
  'searchable-pdf': {
    // Make PDF Searchable
    name: 'Rendi ricercabile il PDF',
    // Add a hidden text layer to scanned PDFs so you can search, select and copy text.
    summary:
      'Aggiungi un livello di testo nascosto ai PDF scansionati per cercare, selezionare e copiare il testo.',
    // Make Searchable
    cta: 'Rendi ricercabile',
    seo: {
      // Make PDF Searchable — Add a Text Layer to Scans
      title: 'Rendi ricercabile il PDF — Aggiungi testo alle scansioni',
      // Turn scanned PDFs into searchable PDFs. OCR adds an invisible text layer so you can find words, select and copy text. Free, private, runs in your browser.
      description:
        'Rendi ricercabili i PDF scansionati. L’OCR aggiunge un livello di testo invisibile per trovare parole, selezionare e copiare. Gratis, privato, nel browser.',
      // Make a Scanned PDF Searchable
      h1: 'Rendi ricercabile un PDF scansionato',
      // Ctrl+F finds nothing in a scanned PDF because the pages are images. This tool recognises the text and adds it as an invisible layer exactly over the words, so search, selection and copy work while the pages look unchanged.
      intro:
        'Ctrl+F non trova nulla in un PDF scansionato perché le pagine sono immagini. Questo strumento riconosce il testo e lo aggiunge come livello invisibile esattamente sopra le parole, così ricerca, selezione e copia funzionano mentre le pagine restano invariate.',
    },
    howTo: [
      // Open the scanned PDF.
      'Apri il PDF scansionato.',
      // Pick the document language(s) and keep “Skip pages with text” to leave digital pages untouched.
      'Scegli la lingua o le lingue del documento e lascia attivo “Salta le pagine con testo” per non toccare le pagine digitali.',
      // Run OCR and download the searchable PDF.
      'Esegui l’OCR e scarica il PDF ricercabile.',
    ],
    benefits: [
      {
        // Looks exactly the same
        title: 'Identico all’originale',
        // The original page content is kept; only an invisible text layer is added.
        body: 'Il contenuto originale della pagina viene mantenuto; viene aggiunto solo un livello di testo invisibile.',
      },
      {
        // Skips digital pages
        title: 'Salta le pagine digitali',
        // Pages that already contain real text are detected and left as they are.
        body: 'Le pagine che contengono già testo reale vengono rilevate e lasciate così come sono.',
      },
      {
        // Files stay on your device
        title: 'I file restano sul tuo dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'L’elaborazione avviene nel tuo browser. Il documento non viene mai caricato su un server, quindi non c’è nulla da eliminare in seguito.',
      },
    ],
    faqs: [
      {
        // Are my files uploaded anywhere?
        q: 'I miei file vengono caricati da qualche parte?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Questo strumento funziona interamente nel tuo browser web usando JavaScript e Web Worker. Il file viene letto dal tuo dispositivo, elaborato in memoria e salvato di nuovo sul tuo dispositivo.',
      },
      {
        // Will the file get much bigger?
        q: 'Il file diventerà molto più grande?',
        // Only slightly: the text layer is a few kilobytes per page. The page images are not re-encoded.
        a: 'Solo leggermente: il livello di testo pesa pochi kilobyte per pagina. Le immagini delle pagine non vengono ricodificate.',
      },
    ],
  },
  'scan-to-pdf': {
    // Scan to PDF
    name: 'Scansiona in PDF',
    // Turn photos of documents into straight, clean, scanner-quality PDFs.
    summary: 'Trasforma le foto dei documenti in PDF dritti, puliti e di qualità da scanner.',
    // Scan Document
    cta: 'Scansiona il documento',
    seo: {
      // Scan to PDF Online — Turn Photos into Scanned PDFs
      title: 'Scansione in PDF online: da foto a PDF scansionati',
      // Free online document scanner. Upload a photo or use your camera: the page is found, straightened, cleaned of shadows and saved as a PDF. Nothing is uploaded.
      description:
        'Scanner di documenti gratuito. Carica una foto o usa la fotocamera: la pagina viene raddrizzata, ripulita dalle ombre e salvata in PDF. Nulla viene caricato.',
      // Scan Photos to PDF — Online Document Scanner
      h1: 'Scansiona le foto in PDF: scanner di documenti online',
      // Upload a photo of a document or take one with your camera. PDF NOVA finds the page, even on a dark desk or patterned cloth, removes the desk around it, corrects the perspective, evens out shadows and yellow light, and saves a clean PDF — in your browser, without installing an app.
      intro:
        'Carica la foto di un documento o scattala con la fotocamera. PDF NOVA trova la pagina, anche su una scrivania scura o su un tessuto a motivi, elimina ciò che la circonda, corregge la prospettiva, attenua ombre e luce gialla e salva un PDF pulito, nel browser e senza installare app.',
    },
    howTo: [
      // Upload one or more photos of your pages, or take them with your camera.
      'Carica una o più foto delle pagine, oppure scattale con la fotocamera.',
      // Check the automatic crop — drag a corner if needed, especially when the tool asks you to — read any note about the photo, and pick a filter.
      'Controlla il ritaglio automatico (trascina un angolo se serve, soprattutto quando lo strumento te lo chiede), leggi l’eventuale avviso sulla foto e scegli un filtro.',
      // Download one PDF with all pages, searchable if you turn on text recognition.
      'Scarica un unico PDF con tutte le pagine, ricercabile se attivi il riconoscimento del testo.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'I file restano sul tuo dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'L’elaborazione avviene nel tuo browser. Il documento non viene mai caricato su un server, quindi non c’è nulla da eliminare in seguito.',
      },
      {
        // Finds and flattens the page
        title: 'Trova e raddrizza la pagina',
        // The four corners are detected, the background is cropped away and the perspective is corrected, so a page photographed at an angle comes out rectangular.
        body: 'Vengono rilevati i quattro angoli, lo sfondo viene ritagliato e la prospettiva corretta: una pagina fotografata di sbieco diventa rettangolare.',
      },
      {
        // Clean, readable scans
        title: 'Scansioni pulite e leggibili',
        // Shadows, uneven light and yellow tint are evened out. Filters for colour, grayscale, black and white and receipts keep signatures and stamps.
        body: 'Ombre, luce non uniforme e dominante gialla vengono uniformate. I filtri colore, scala di grigi, bianco e nero e scontrino mantengono firme e timbri.',
      },
      {
        // Tells you when a photo falls short
        title: 'Ti avvisa quando una foto non basta',
        // If a reflection, a black shadow or blur has made part of the page unreadable in the photo, the scanner says so instead of inventing the text, and asks you to check the corners when it is not sure of the page outline.
        body: 'Se un riflesso, un’ombra nera o la sfocatura hanno reso illeggibile una parte della pagina nella foto, lo scanner te lo dice invece di inventare il testo, e ti chiede di controllare gli angoli quando non è sicuro del contorno della pagina.',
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
        // Are my files uploaded anywhere?
        q: 'I miei file vengono caricati da qualche parte?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Questo strumento funziona interamente nel tuo browser web usando JavaScript e Web Worker. Il file viene letto dal tuo dispositivo, elaborato in memoria e salvato di nuovo sul tuo dispositivo.',
      },
      {
        // Do I need a scanner or an app?
        q: 'Mi serve uno scanner o un’app?',
        // No. A phone, tablet or laptop with a browser is enough: upload a photo or use the camera. Nothing is installed.
        a: 'No. Basta un telefono, un tablet o un laptop con un browser: carica una foto o usa la fotocamera. Non si installa nulla.',
      },
      {
        // How is this different from Image to PDF?
        q: 'Che differenza c’è con Immagine in PDF?',
        // Image to PDF places pictures on pages as they are. Scan to PDF processes a photo of a document: it finds the page, crops away the surroundings, corrects the perspective and cleans the paper, so the result looks scanned.
        a: 'Immagine in PDF inserisce le immagini nelle pagine così come sono. Scansiona in PDF elabora la foto di un documento: trova la pagina, ritaglia lo sfondo, corregge la prospettiva e pulisce la carta, così il risultato sembra scansionato.',
      },
      {
        // What if the page is not detected correctly?
        q: 'Cosa succede se la pagina non viene rilevata correttamente?',
        // When the edges are hard to see — white paper on a white table, or a page partly outside the photo — the tool asks you to check the corners. Drag them into place with the magnifier; you can always go back to the automatic result.
        a: 'Quando i bordi si vedono poco, ad esempio carta bianca su un tavolo bianco o una pagina in parte fuori dalla foto, lo strumento ti chiede di controllare gli angoli. Trascinali al loro posto con la lente d’ingrandimento; puoi sempre tornare al risultato automatico.',
      },
      {
        // Can it remove every shadow?
        q: 'Può eliminare tutte le ombre?',
        // Soft and deep shadows, uneven lighting and colour casts are evened out. A reflection that burnt out part of the page, a black shadow or an out-of-focus photo can lose text in the photo itself: the scanner tells you instead of inventing it, so retake the photo in even light.
        a: 'Le ombre leggere e profonde, l’illuminazione irregolare e le dominanti di colore vengono uniformate. Un riflesso che ha bruciato una parte della pagina, un’ombra nera o una foto sfocata possono far perdere del testo nella foto stessa: lo scanner te lo segnala invece di inventarlo, quindi rifai la foto con luce uniforme.',
      },
      {
        // Does it work on a dark desk, patterned cloth or a folded sheet?
        q: 'Funziona su una scrivania scura, un tessuto a motivi o un foglio piegato?',
        // Yes. The page is found on dark desks and on patterned cloth, and a folded sheet works. A curled page is flattened with straight edges.
        a: 'Sì. La pagina viene trovata su scrivanie scure e tessuti a motivi, e un foglio piegato funziona. Una pagina ondulata viene appiattita con i bordi dritti.',
      },
      {
        // What if my photo has glare?
        q: 'E se la mia foto ha dei riflessi?',
        // If a reflection burnt out part of the page, the scanner tells you that the photo itself has lost that text, instead of inventing it. Retake the photo from a slightly different angle or in even light.
        a: 'Se un riflesso ha bruciato una parte della pagina, lo scanner ti dice che la foto stessa ha perso quel testo, invece di inventarlo. Rifai la foto da un’angolazione leggermente diversa o con luce uniforme.',
      },
      {
        // Why did my cream paper turn white?
        q: 'Perché la mia carta color crema è diventata bianca?',
        // In Auto, cream or tinted paper turns white. Choose Enhanced colour to keep the paper colour.
        a: 'In Automatico, la carta color crema o tinta diventa bianca. Scegli «Colore migliorato» per mantenere il colore della carta.',
      },
      {
        // Can I make the PDF searchable?
        q: 'Posso rendere il PDF ricercabile?',
        // Yes. Turn on Searchable PDF and choose the language. Text recognition runs on your device and adds an invisible text layer in English, French, Spanish, German, Italian or Arabic. Recognition is not perfect, especially for handwriting.
        a: 'Sì. Attiva PDF ricercabile e scegli la lingua. Il riconoscimento del testo avviene sul tuo dispositivo e aggiunge un livello di testo invisibile in inglese, francese, spagnolo, tedesco, italiano o arabo. Il riconoscimento non è perfetto, soprattutto per la scrittura a mano.',
      },
      {
        // Which photos work best?
        q: 'Quali foto funzionano meglio?',
        // The whole page in the frame, on a surface darker than the paper, in even light, with the camera roughly above the page. JPG, PNG and WebP are accepted; HEIC opens in browsers that can decode it, such as Safari.
        a: 'La pagina intera nell’inquadratura, su una superficie più scura della carta, con luce uniforme e la fotocamera più o meno sopra la pagina. Sono accettati JPG, PNG e WebP; HEIC si apre nei browser che sanno decodificarlo, come Safari.',
      },
    ],
  },
};

export default tools;
