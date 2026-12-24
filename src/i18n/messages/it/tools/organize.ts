import type { ToolDictionary } from '@/i18n/tools';

/**
 * it: tool text for the "organize" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/organize.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'merge-pdf': {
    // Merge PDF
    name: 'Unisci PDF',
    // Combine multiple PDFs into a single document in the order you choose.
    summary: 'Combina più PDF in un unico documento nell’ordine che scegli.',
    // Merge Files
    cta: 'Unisci i file',
    seo: {
      // Merge PDF Files Online — Free & Private
      title: 'Unisci file PDF online — Gratis e privato',
      // Combine multiple PDF files into one document in seconds. Reorder files, pick page ranges and merge in your browser — no upload, no sign-up, no watermark.
      description:
        'Combina file PDF in un unico documento in pochi secondi. Riordina i file, scegli le pagine e unisci nel browser — senza caricamento, registrazione né filigrana.',
      // Merge PDF Files Online
      h1: 'Unisci file PDF online',
      // Combine contracts, reports, scans and receipts into one tidy PDF. Drop in your files, drag them into the right order, choose which pages to include and download a single merged document.
      intro:
        'Combina contratti, report, scansioni e ricevute in un unico PDF ordinato. Trascina i tuoi file, mettili nell’ordine giusto, scegli quali pagine includere e scarica un solo documento unito.',
    },
    howTo: [
      // Add two or more PDF files, or drop them onto the page.
      'Aggiungi due o più file PDF, oppure trascinali sulla pagina.',
      // Drag the files into the order you want. Optionally limit each file to a page range such as 1-3, 5.
      'Trascina i file nell’ordine che preferisci. Se vuoi, limita ogni file a un intervallo di pagine come 1-3, 5.',
      // Select “Merge PDF” and download the combined file.
      'Seleziona “Unisci PDF” e scarica il file combinato.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'I file restano sul tuo dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'L’elaborazione avviene nel tuo browser. Il documento non viene mai caricato su un server, quindi non c’è nulla da eliminare in seguito.',
      },
      {
        // Pick exactly which pages
        title: 'Scegli esattamente quali pagine',
        // Use page ranges per file to leave out cover sheets, blank backs or appendices without a separate split step.
        body: 'Usa gli intervalli di pagine per ogni file per escludere copertine, retro vuoti o appendici senza un passaggio di divisione separato.',
      },
      {
        // Keeps pages intact
        title: 'Mantiene le pagine intatte',
        // Pages are copied as-is, so text stays selectable and vector graphics stay sharp. Nothing is re-rendered or re-compressed.
        body: 'Le pagine vengono copiate così come sono, quindi il testo resta selezionabile e la grafica vettoriale resta nitida. Nulla viene ridisegnato o ricompresso.',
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
        // Is Merge PDF free?
        q: 'Unisci PDF è gratuito?',
        // Yes. Merge PDF is free to use without an account and does not add a watermark to your file.
        a: 'Sì. Unisci PDF si usa gratuitamente senza account e non aggiunge filigrane al tuo file.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'I miei file vengono caricati da qualche parte?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Questo strumento funziona interamente nel tuo browser web usando JavaScript e Web Worker. Il file viene letto dal tuo dispositivo, elaborato in memoria e salvato di nuovo sul tuo dispositivo.',
      },
      {
        // How many PDFs can I merge at once?
        q: 'Quanti PDF posso unire contemporaneamente?',
        // There is no fixed limit. Because merging happens in your browser, the practical limit is your device memory — dozens of typical documents merge in a few seconds.
        a: 'Non c’è un limite fisso. Poiché l’unione avviene nel tuo browser, il limite pratico è la memoria del dispositivo: decine di documenti tipici si uniscono in pochi secondi.',
      },
      {
        // Can I merge only some pages of each PDF?
        q: 'Posso unire solo alcune pagine di ciascun PDF?',
        // Yes. Enter a page range for any file (for example 1-4, 7, 10-12) and only those pages are added to the merged document.
        a: 'Sì. Inserisci un intervallo di pagine per qualsiasi file (ad esempio 1-4, 7, 10-12) e solo quelle pagine vengono aggiunte al documento unito.',
      },
      {
        // Will merging reduce the quality of my PDFs?
        q: 'L’unione riduce la qualità dei miei PDF?',
        // No. Pages are copied without re-rendering, so text, images and fonts are preserved exactly as they were.
        a: 'No. Le pagine vengono copiate senza essere ridisegnate, quindi testo, immagini e font restano esattamente come erano.',
      },
    ],
  },
  'split-pdf': {
    // Split PDF
    name: 'Dividi PDF',
    // Extract page ranges or split every page into its own PDF.
    summary: 'Estrai intervalli di pagine oppure dividi ogni pagina in un PDF separato.',
    // Split Pages
    cta: 'Dividi le pagine',
    seo: {
      // Split PDF — Separate Pages Online for Free
      title: 'Dividi PDF — Separa le pagine online gratis',
      // Split a PDF into multiple files by page range, into fixed-size chunks or into single pages. Runs in your browser, so your document is never uploaded.
      description:
        'Dividi un PDF in più file per intervallo, in blocchi di dimensione fissa o in singole pagine. Funziona nel browser: il documento non viene mai caricato.',
      // Split PDF Online
      h1: 'Dividi PDF online',
      // Break a large PDF into smaller documents. Split by custom page ranges, into equal chunks, or burst every page into its own file — then download the parts individually or as a ZIP.
      intro:
        'Suddividi un PDF di grandi dimensioni in documenti più piccoli. Dividi per intervalli di pagine personalizzati, in blocchi uguali, oppure separa ogni pagina in un file a sé — poi scarica le parti singolarmente o come ZIP.',
    },
    howTo: [
      // Choose the PDF you want to split.
      'Scegli il PDF da dividere.',
      // Pick a strategy: custom ranges (e.g. 1-5, 8, 12-24), every N pages, or one file per page.
      'Scegli una modalità: intervalli personalizzati (es. 1-5, 8, 12-24), ogni N pagine oppure un file per pagina.',
      // Select “Split PDF” and download the resulting files or a ZIP archive.
      'Seleziona “Dividi PDF” e scarica i file risultanti o un archivio ZIP.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'I file restano sul tuo dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'L’elaborazione avviene nel tuo browser. Il documento non viene mai caricato su un server, quindi non c’è nulla da eliminare in seguito.',
      },
      {
        // Flexible split modes
        title: 'Modalità di divisione flessibili',
        // Custom ranges, fixed-size chunks, odd/even pages or single pages — covering the common ways people need to break up a document.
        body: 'Intervalli personalizzati, blocchi di dimensione fissa, pagine pari/dispari o pagine singole: copre i modi più comuni in cui serve suddividere un documento.',
      },
      {
        // One-click ZIP download
        title: 'Download ZIP con un clic',
        // When a split produces several files, download them together as a single ZIP archive with clear file names.
        body: 'Quando una divisione produce più file, scaricali insieme come un unico archivio ZIP con nomi di file chiari.',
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
        // Is Split PDF free?
        q: 'Dividi PDF è gratuito?',
        // Yes. Split PDF is free to use without an account and does not add a watermark to your file.
        a: 'Sì. Dividi PDF si usa gratuitamente senza account e non aggiunge filigrane al tuo file.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'I miei file vengono caricati da qualche parte?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Questo strumento funziona interamente nel tuo browser web usando JavaScript e Web Worker. Il file viene letto dal tuo dispositivo, elaborato in memoria e salvato di nuovo sul tuo dispositivo.',
      },
      {
        // How do I write page ranges?
        q: 'Come si scrivono gli intervalli di pagine?',
        // Separate ranges with commas. Use a hyphen for a range: “1-3, 5, 9-12” creates three files containing pages 1–3, page 5 and pages 9–12.
        a: 'Separa gli intervalli con virgole. Usa un trattino per un intervallo: “1-3, 5, 9-12” crea tre file contenenti le pagine 1–3, la pagina 5 e le pagine 9–12.',
      },
      {
        // Does splitting change the content of my pages?
        q: 'La divisione modifica il contenuto delle mie pagine?',
        // No. Pages are copied without modification, so text remains searchable and images keep their original quality.
        a: 'No. Le pagine vengono copiate senza modifiche, quindi il testo resta ricercabile e le immagini mantengono la qualità originale.',
      },
    ],
  },
  'organize-pdf': {
    // Organize PDF
    name: 'Organizza PDF',
    // Reorder, rotate and delete pages with a visual thumbnail grid.
    summary: 'Riordina, ruota ed elimina pagine con una griglia visiva di miniature.',
    // Organize Pages
    cta: 'Organizza le pagine',
    seo: {
      // Organize PDF Pages — Reorder, Rotate & Delete
      title: 'Organizza le pagine del PDF — Riordina, ruota, elimina',
      // Rearrange PDF pages by drag and drop, rotate sideways scans and remove pages you do not need. Visual page manager that runs privately in your browser.
      description:
        'Riordina le pagine del PDF con il trascinamento, ruota le scansioni storte ed elimina le pagine che non servono. Gestione visiva, privata nel browser.',
      // Organize PDF Pages
      h1: 'Organizza le pagine del PDF',
      // See every page as a thumbnail, then drag pages into a new order, rotate the ones that are sideways and delete the ones you do not need. Save the result as a new PDF.
      intro:
        'Vedi ogni pagina come miniatura, poi trascina le pagine in un nuovo ordine, ruota quelle storte ed elimina quelle che non ti servono. Salva il risultato come nuovo PDF.',
    },
    howTo: [
      // Open your PDF — every page appears as a thumbnail.
      'Apri il tuo PDF: ogni pagina appare come miniatura.',
      // Drag pages to reorder them, use the rotate buttons to fix orientation and remove any page you do not need.
      'Trascina le pagine per riordinarle, usa i pulsanti di rotazione per correggere l’orientamento e rimuovi le pagine che non ti servono.',
      // Select “Save PDF” to download the reorganized document.
      'Seleziona “Salva PDF” per scaricare il documento riorganizzato.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'I file restano sul tuo dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'L’elaborazione avviene nel tuo browser. Il documento non viene mai caricato su un server, quindi non c’è nulla da eliminare in seguito.',
      },
      {
        // Visual page grid
        title: 'Griglia visiva delle pagine',
        // Work with real page previews instead of page numbers, so it is obvious what you are moving or deleting.
        body: 'Lavora con anteprime reali delle pagine invece dei numeri di pagina, così è ovvio cosa stai spostando o eliminando.',
      },
      {
        // Keyboard accessible
        title: 'Accessibile da tastiera',
        // Every action — move, rotate, delete — is available from the keyboard as well as by drag and drop.
        body: 'Ogni azione — spostare, ruotare, eliminare — è disponibile da tastiera oltre che con il trascinamento.',
      },
    ],
    faqs: [
      {
        // Is Organize PDF free?
        q: 'Organizza PDF è gratuito?',
        // Yes. Organize PDF is free to use without an account and does not add a watermark to your file.
        a: 'Sì. Organizza PDF si usa gratuitamente senza account e non aggiunge filigrane al tuo file.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'I miei file vengono caricati da qualche parte?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Questo strumento funziona interamente nel tuo browser web usando JavaScript e Web Worker. Il file viene letto dal tuo dispositivo, elaborato in memoria e salvato di nuovo sul tuo dispositivo.',
      },
      {
        // Can I undo a change?
        q: 'Posso annullare una modifica?',
        // Yes. Nothing is written until you save, and you can reset the page order at any time before downloading.
        a: 'Sì. Non viene scritto nulla finché non salvi, e puoi reimpostare l’ordine delle pagine in qualsiasi momento prima di scaricare.',
      },
    ],
  },
  'rotate-pdf': {
    // Rotate PDF
    name: 'Ruota PDF',
    // Rotate all pages or individual pages by 90°, 180° or 270°.
    summary: 'Ruota tutte le pagine o singole pagine di 90°, 180° o 270°.',
    // Rotate Pages
    cta: 'Ruota le pagine',
    seo: {
      // Rotate PDF Pages Online — Free & Permanent
      title: 'Ruota le pagine PDF online — Gratis e permanente',
      // Rotate PDF pages permanently. Turn every page or just the sideways ones by 90° or 180°, preview the result and download — all in your browser.
      description:
        'Ruota le pagine PDF in modo permanente. Ruota ogni pagina o solo quelle storte di 90° o 180°, guarda l’anteprima e scarica — tutto nel browser.',
      // Rotate PDF Pages
      h1: 'Ruota le pagine PDF',
      // Fix sideways or upside-down scans for good. Rotate the whole document at once or click individual pages to turn them, then save a PDF that opens the right way up everywhere.
      intro:
        'Correggi per sempre le scansioni di traverso o capovolte. Ruota l’intero documento in una volta oppure clicca sulle singole pagine per girarle, poi salva un PDF che si apre dritto ovunque.',
    },
    howTo: [
      // Open the PDF with the pages you want to rotate.
      'Apri il PDF con le pagine da ruotare.',
      // Rotate all pages at once, or select individual pages and rotate them left or right.
      'Ruota tutte le pagine insieme, oppure seleziona singole pagine e ruotale a sinistra o a destra.',
      // Select “Save PDF” to download the corrected file.
      'Seleziona “Salva PDF” per scaricare il file corretto.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'I file restano sul tuo dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'L’elaborazione avviene nel tuo browser. Il documento non viene mai caricato su un server, quindi non c’è nulla da eliminare in seguito.',
      },
      {
        // Permanent rotation
        title: 'Rotazione permanente',
        // The rotation is saved in the file itself, so the pages display correctly in every PDF reader and when printed.
        body: 'La rotazione viene salvata nel file stesso, quindi le pagine vengono visualizzate correttamente in ogni lettore PDF e in stampa.',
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
        // Is Rotate PDF free?
        q: 'Ruota PDF è gratuito?',
        // Yes. Rotate PDF is free to use without an account and does not add a watermark to your file.
        a: 'Sì. Ruota PDF si usa gratuitamente senza account e non aggiunge filigrane al tuo file.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'I miei file vengono caricati da qualche parte?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Questo strumento funziona interamente nel tuo browser web usando JavaScript e Web Worker. Il file viene letto dal tuo dispositivo, elaborato in memoria e salvato di nuovo sul tuo dispositivo.',
      },
      {
        // Is the rotation permanent?
        q: 'La rotazione è permanente?',
        // Yes. The page rotation is written into the PDF you download, unlike the temporary “rotate view” option in most readers.
        a: 'Sì. La rotazione delle pagine viene scritta nel PDF che scarichi, a differenza dell’opzione temporanea “ruota vista” della maggior parte dei lettori.',
      },
    ],
  },
  'delete-pdf-pages': {
    // Delete PDF Pages
    name: 'Elimina pagine PDF',
    // Remove unwanted pages from a PDF and save the rest.
    summary: 'Rimuovi le pagine indesiderate da un PDF e salva le restanti.',
    // Delete Pages
    cta: 'Elimina le pagine',
    seo: {
      // Delete Pages from PDF — Remove Pages Online
      title: 'Elimina pagine dal PDF — Rimuovi pagine online',
      // Remove pages from a PDF in a few clicks. Select the pages you do not need from thumbnails and download a clean copy. Private, free and no sign-up.
      description:
        'Rimuovi pagine da un PDF in pochi clic. Seleziona dalle miniature le pagine che non servono e scarica una copia pulita. Privato, gratuito e senza registrazione.',
      // Delete Pages from a PDF
      h1: 'Elimina pagine da un PDF',
      // Strip out cover sheets, blank pages, ads or confidential sections. Select pages visually from thumbnails and save a new PDF that contains only what you want to keep.
      intro:
        'Elimina copertine, pagine vuote, pubblicità o sezioni riservate. Seleziona le pagine visivamente dalle miniature e salva un nuovo PDF che contiene solo ciò che vuoi tenere.',
    },
    howTo: [
      // Open the PDF you want to edit.
      'Apri il PDF da modificare.',
      // Click the pages you want to remove (or type a range like 2-4, 9).
      'Clicca sulle pagine da rimuovere (oppure digita un intervallo come 2-4, 9).',
      // Select “Save PDF” to download the document without those pages.
      'Seleziona “Salva PDF” per scaricare il documento senza quelle pagine.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'I file restano sul tuo dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'L’elaborazione avviene nel tuo browser. Il documento non viene mai caricato su un server, quindi non c’è nulla da eliminare in seguito.',
      },
      {
        // See before you delete
        title: 'Vedi prima di eliminare',
        // Thumbnails make it easy to confirm you are removing the right pages before anything is saved.
        body: 'Le miniature rendono facile confermare di rimuovere le pagine giuste prima che venga salvato qualsiasi cosa.',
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
        // Is Delete PDF Pages free?
        q: 'Elimina pagine PDF è gratuito?',
        // Yes. Delete PDF Pages is free to use without an account and does not add a watermark to your file.
        a: 'Sì. Elimina pagine PDF si usa gratuitamente senza account e non aggiunge filigrane al tuo file.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'I miei file vengono caricati da qualche parte?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Questo strumento funziona interamente nel tuo browser web usando JavaScript e Web Worker. Il file viene letto dal tuo dispositivo, elaborato in memoria e salvato di nuovo sul tuo dispositivo.',
      },
      {
        // Does deleting pages reduce the file size?
        q: 'Eliminare pagine riduce le dimensioni del file?',
        // Usually, yes. Resources that were only used by the deleted pages — such as their images — are dropped from the new file.
        a: 'Di solito sì. Le risorse usate solo dalle pagine eliminate, come le loro immagini, vengono escluse dal nuovo file.',
      },
    ],
  },
  'extract-pdf-pages': {
    // Extract PDF Pages
    name: 'Estrai pagine PDF',
    // Pull selected pages out of a PDF into a new document.
    summary: 'Estrai le pagine selezionate da un PDF in un nuovo documento.',
    // Extract Pages
    cta: 'Estrai le pagine',
    seo: {
      // Extract Pages from PDF — Save Selected Pages
      title: 'Estrai pagine dal PDF — Salva le pagine selezionate',
      // Extract specific pages from a PDF into a new file. Choose pages by number or range and download instantly. Works offline in your browser, free.
      description:
        'Estrai pagine specifiche da un PDF in un nuovo file. Scegli le pagine per numero o intervallo e scarica subito. Funziona offline nel browser, gratis.',
      // Extract Pages from a PDF
      h1: 'Estrai pagine da un PDF',
      // Need just a few pages from a long document? Choose the pages you want — for example 3, 7-9 — and save them as a new, smaller PDF while leaving the original untouched.
      intro:
        'Ti servono solo poche pagine di un documento lungo? Scegli le pagine che vuoi — ad esempio 3, 7-9 — e salvale come nuovo PDF più piccolo, lasciando intatto l’originale.',
    },
    howTo: [
      // Open the PDF that contains the pages you need.
      'Apri il PDF che contiene le pagine che ti servono.',
      // Enter the pages to extract, such as 1-2, 6, 10-12, or select them from the thumbnails.
      'Inserisci le pagine da estrarre, ad esempio 1-2, 6, 10-12, oppure selezionale dalle miniature.',
      // Select “Extract pages” to download them as one new PDF.
      'Seleziona “Estrai pagine” per scaricarle come un nuovo PDF.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'I file restano sul tuo dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'L’elaborazione avviene nel tuo browser. Il documento non viene mai caricato su un server, quindi non c’è nulla da eliminare in seguito.',
      },
      {
        // Original stays untouched
        title: 'L’originale resta intatto',
        // A new file is created with the selected pages; your source document is never modified.
        body: 'Viene creato un nuovo file con le pagine selezionate; il documento di origine non viene mai modificato.',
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
        // Is Extract PDF Pages free?
        q: 'Estrai pagine PDF è gratuito?',
        // Yes. Extract PDF Pages is free to use without an account and does not add a watermark to your file.
        a: 'Sì. Estrai pagine PDF si usa gratuitamente senza account e non aggiunge filigrane al tuo file.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'I miei file vengono caricati da qualche parte?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Questo strumento funziona interamente nel tuo browser web usando JavaScript e Web Worker. Il file viene letto dal tuo dispositivo, elaborato in memoria e salvato di nuovo sul tuo dispositivo.',
      },
      {
        // What is the difference between extract and split?
        q: 'Qual è la differenza tra estrarre e dividere?',
        // Extract saves the pages you choose into one new PDF. Split breaks a document into several files, for example one file per range or per page.
        a: 'Estrai salva le pagine che scegli in un unico nuovo PDF. Dividi suddivide un documento in più file, ad esempio un file per intervallo o per pagina.',
      },
    ],
  },
  'remove-blank-pages': {
    // Remove Blank Pages
    name: 'Rimuovi pagine vuote',
    // Detect and remove empty pages — ideal for duplex scans.
    summary: 'Rileva e rimuovi le pagine vuote — ideale per le scansioni fronte/retro.',
    // Remove Blanks
    cta: 'Rimuovi le vuote',
    seo: {
      // Remove Blank Pages from PDF Automatically
      title: 'Rimuovi pagine vuote dal PDF automaticamente',
      // Automatically find and delete blank or nearly empty pages in scanned PDFs. Review detected pages, adjust sensitivity and download a clean file.
      description:
        'Trova ed elimina in automatico le pagine vuote o quasi vuote nei PDF scansionati. Controlla le pagine rilevate, regola la sensibilità e scarica un file pulito.',
      // Remove Blank Pages from PDF
      h1: 'Rimuovi pagine vuote dal PDF',
      // Duplex scanners often capture empty backs of single-sided pages. This tool analyses every page, flags the blank ones for your review and removes them in one step.
      intro:
        'Gli scanner fronte/retro spesso acquisiscono i retro vuoti delle pagine stampate su un solo lato. Questo strumento analizza ogni pagina, segnala quelle vuote per la tua verifica e le rimuove in un solo passaggio.',
    },
    howTo: [
      // Open a scanned or exported PDF.
      'Apri un PDF scansionato o esportato.',
      // Review the pages flagged as blank and adjust the sensitivity if needed — you can keep or remove any page manually.
      'Controlla le pagine segnalate come vuote e regola la sensibilità se necessario: puoi tenere o rimuovere manualmente qualsiasi pagina.',
      // Select “Remove blank pages” and download the cleaned PDF.
      'Seleziona “Rimuovi pagine vuote” e scarica il PDF ripulito.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'I file restano sul tuo dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'L’elaborazione avviene nel tuo browser. Il documento non viene mai caricato su un server, quindi non c’è nulla da eliminare in seguito.',
      },
      {
        // Adjustable sensitivity
        title: 'Sensibilità regolabile',
        // Pages with only scanner noise, faint bleed-through or a stray mark can still be detected by tuning the ink threshold.
        body: 'Anche le pagine con solo rumore dello scanner, lieve trasparenza dell’inchiostro dal retro o un segno isolato possono essere rilevate regolando la soglia dell’inchiostro.',
      },
      {
        // You stay in control
        title: 'Hai tu il controllo',
        // Detected pages are shown for review first, so nothing important is removed by mistake.
        body: 'Le pagine rilevate vengono mostrate prima per la verifica, così nulla di importante viene rimosso per errore.',
      },
    ],
    faqs: [
      {
        // Is Remove Blank Pages free?
        q: 'Rimuovi pagine vuote è gratuito?',
        // Yes. Remove Blank Pages is free to use without an account and does not add a watermark to your file.
        a: 'Sì. Rimuovi pagine vuote si usa gratuitamente senza account e non aggiunge filigrane al tuo file.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'I miei file vengono caricati da qualche parte?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Questo strumento funziona interamente nel tuo browser web usando JavaScript e Web Worker. Il file viene letto dal tuo dispositivo, elaborato in memoria e salvato di nuovo sul tuo dispositivo.',
      },
      {
        // How does blank page detection work?
        q: 'Come funziona il rilevamento delle pagine vuote?',
        // Each page is rendered at low resolution in your browser and the share of non-white pixels is measured. Pages below the threshold you set are marked as blank.
        a: 'Ogni pagina viene resa a bassa risoluzione nel tuo browser e viene misurata la quota di pixel non bianchi. Le pagine sotto la soglia che imposti vengono contrassegnate come vuote.',
      },
    ],
  },
  'compress-pdf': {
    // Compress PDF
    name: 'Comprimi PDF',
    // Reduce PDF file size by optimising images and file structure.
    summary: 'Riduci le dimensioni del PDF ottimizzando immagini e struttura del file.',
    // Reduce Size
    cta: 'Riduci le dimensioni',
    seo: {
      // Compress PDF — Reduce PDF File Size Online
      title: 'Comprimi PDF — Riduci le dimensioni del PDF online',
      // Make PDF files smaller for email and uploads. Choose a compression level, see the exact size saved and download — processed privately in your browser.
      description:
        'Riduci i file PDF per email e caricamenti. Scegli un livello di compressione, vedi lo spazio esatto risparmiato e scarica — elaborazione privata nel browser.',
      // Compress PDF Files
      h1: 'Comprimi file PDF',
      // Shrink PDFs that are too large to email or upload. Images are resampled and recompressed and the file structure is optimised, while text stays sharp and selectable.
      intro:
        'Riduci i PDF troppo grandi per essere inviati via email o caricati. Le immagini vengono ricampionate e ricompresse e la struttura del file viene ottimizzata, mentre il testo resta nitido e selezionabile.',
    },
    howTo: [
      // Open the PDF you want to make smaller.
      'Apri il PDF da rendere più piccolo.',
      // Choose a compression level: high quality, balanced or maximum compression.
      'Scegli un livello di compressione: alta qualità, bilanciato o compressione massima.',
      // Compare the before and after size and download the compressed PDF.
      'Confronta la dimensione prima e dopo e scarica il PDF compresso.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'I file restano sul tuo dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'L’elaborazione avviene nel tuo browser. Il documento non viene mai caricato su un server, quindi non c’è nulla da eliminare in seguito.',
      },
      {
        // Smart image recompression
        title: 'Ricompressione intelligente delle immagini',
        // Large photos and scans are downsampled to a sensible resolution for the chosen level; text and vector graphics are left untouched.
        body: 'Foto e scansioni di grandi dimensioni vengono ridotte a una risoluzione adeguata al livello scelto; testo e grafica vettoriale restano intatti.',
      },
      {
        // Honest results
        title: 'Risultati sinceri',
        // You see the exact original and new size. If a file is already optimised, we tell you instead of producing a bigger file.
        body: 'Vedi la dimensione esatta originale e quella nuova. Se un file è già ottimizzato, te lo diciamo invece di produrre un file più grande.',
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
        // Is Compress PDF free?
        q: 'Comprimi PDF è gratuito?',
        // Yes. Compress PDF is free to use without an account and does not add a watermark to your file.
        a: 'Sì. Comprimi PDF si usa gratuitamente senza account e non aggiunge filigrane al tuo file.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'I miei file vengono caricati da qualche parte?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Questo strumento funziona interamente nel tuo browser web usando JavaScript e Web Worker. Il file viene letto dal tuo dispositivo, elaborato in memoria e salvato di nuovo sul tuo dispositivo.',
      },
      {
        // How much smaller will my PDF get?
        q: 'Quanto diventerà più piccolo il mio PDF?',
        // It depends on the content. Scanned and photo-heavy PDFs often shrink by 50–90%. Text-only PDFs are usually already compact and shrink less.
        a: 'Dipende dal contenuto. I PDF scansionati o ricchi di foto spesso si riducono del 50–90%. I PDF di solo testo sono di solito già compatti e si riducono meno.',
      },
      {
        // Will compression make text blurry?
        q: 'La compressione renderà il testo sfocato?',
        // No. Text and vector graphics are not rasterised or resampled — only embedded images are recompressed.
        a: 'No. Testo e grafica vettoriale non vengono rasterizzati né ricampionati: vengono ricompresse solo le immagini incorporate.',
      },
    ],
  },
  'crop-pdf': {
    // Crop PDF
    name: 'Ritaglia PDF',
    // Trim margins and white space from PDF pages.
    summary: 'Elimina margini e spazi bianchi dalle pagine PDF.',
    // Crop Pages
    cta: 'Ritaglia le pagine',
    seo: {
      // Crop PDF — Trim Margins & White Space Online
      title: 'Ritaglia PDF — Elimina margini e spazi bianchi online',
      // Crop PDF pages to remove wide margins, printer marks or white space. Set margins visually or in millimetres and apply to all pages. Free and private.
      description:
        'Ritaglia le pagine PDF per eliminare margini ampi, segni di stampa o spazi bianchi. Margini visivi o in millimetri, per tutte le pagine. Gratis e privato.',
      // Crop PDF Pages
      h1: 'Ritaglia le pagine PDF',
      // Trim excess margins so documents read better on phones and tablets, or cut away printer marks and scanner edges. Preview the crop box on your pages before saving.
      intro:
        'Elimina i margini in eccesso per leggere meglio i documenti su telefoni e tablet, oppure taglia via i segni di stampa e i bordi dello scanner. Guarda l’anteprima dell’area di ritaglio sulle tue pagine prima di salvare.',
    },
    howTo: [
      // Open the PDF you want to crop.
      'Apri il PDF da ritagliare.',
      // Set the top, bottom, left and right margins to trim, or drag the crop box on the preview.
      'Imposta i margini superiore, inferiore, sinistro e destro da eliminare, oppure trascina l’area di ritaglio sull’anteprima.',
      // Apply to all pages or the current page, then download the cropped PDF.
      'Applica a tutte le pagine o alla pagina corrente, poi scarica il PDF ritagliato.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'I file restano sul tuo dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'L’elaborazione avviene nel tuo browser. Il documento non viene mai caricato su un server, quindi non c’è nulla da eliminare in seguito.',
      },
      {
        // Precise margins
        title: 'Margini precisi',
        // Enter exact values in millimetres or points for consistent results across every page.
        body: 'Inserisci valori esatti in millimetri o in punti per risultati coerenti su ogni pagina.',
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
        // Is Crop PDF free?
        q: 'Ritaglia PDF è gratuito?',
        // Yes. Crop PDF is free to use without an account and does not add a watermark to your file.
        a: 'Sì. Ritaglia PDF si usa gratuitamente senza account e non aggiunge filigrane al tuo file.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'I miei file vengono caricati da qualche parte?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Questo strumento funziona interamente nel tuo browser web usando JavaScript e Web Worker. Il file viene letto dal tuo dispositivo, elaborato in memoria e salvato di nuovo sul tuo dispositivo.',
      },
      {
        // Does cropping delete the hidden content?
        q: 'Il ritaglio elimina il contenuto nascosto?',
        // Cropping sets the visible area of each page. Content outside the crop box is hidden in every PDF reader but not permanently erased — use Redact PDF to permanently remove sensitive content.
        a: 'Il ritaglio imposta l’area visibile di ogni pagina. Il contenuto fuori dall’area di ritaglio è nascosto in ogni lettore PDF ma non cancellato in modo permanente: usa Oscura PDF per rimuovere in modo permanente i contenuti sensibili.',
      },
    ],
  },
  'resize-pdf': {
    // Resize PDF Pages
    name: 'Ridimensiona pagine PDF',
    // Change page size to A4, US Letter, Legal and more.
    summary: 'Cambia il formato della pagina in A4, US Letter, Legal e altro.',
    // Resize Pages
    cta: 'Ridimensiona le pagine',
    seo: {
      // Resize PDF Pages to A4, Letter or Legal
      title: 'Ridimensiona le pagine PDF in A4, Letter o Legal',
      // Change the page size of a PDF to A4, US Letter, Legal, A3 or a custom size. Content is scaled to fit without distortion. Runs in your browser.
      description:
        'Cambia il formato di pagina di un PDF in A4, US Letter, Legal, A3 o personalizzato. Il contenuto viene scalato senza distorsioni. Funziona nel browser.',
      // Resize PDF Pages
      h1: 'Ridimensiona pagine PDF',
      // Standardise documents with mixed page sizes, or convert between US Letter and A4 before printing. Each page is scaled proportionally and centred on the new page size.
      intro:
        'Uniforma i documenti con formati di pagina misti, oppure converti tra US Letter e A4 prima di stampare. Ogni pagina viene scalata in proporzione e centrata sul nuovo formato.',
    },
    howTo: [
      // Open the PDF you want to resize.
      'Apri il PDF da ridimensionare.',
      // Choose a target page size and orientation.
      'Scegli un formato di pagina di destinazione e l’orientamento.',
      // Select “Resize PDF” and download the result.
      'Seleziona “Ridimensiona PDF” e scarica il risultato.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'I file restano sul tuo dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'L’elaborazione avviene nel tuo browser. Il documento non viene mai caricato su un server, quindi non c’è nulla da eliminare in seguito.',
      },
      {
        // Scaled to fit
        title: 'Scalato per adattarsi',
        // Content is scaled proportionally and centred, so nothing is stretched or cut off.
        body: 'Il contenuto viene scalato in proporzione e centrato, quindi nulla viene deformato o tagliato.',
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
        // Is Resize PDF free?
        q: 'Ridimensiona PDF è gratuito?',
        // Yes. Resize PDF is free to use without an account and does not add a watermark to your file.
        a: 'Sì. Ridimensiona PDF si usa gratuitamente senza account e non aggiunge filigrane al tuo file.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'I miei file vengono caricati da qualche parte?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Questo strumento funziona interamente nel tuo browser web usando JavaScript e Web Worker. Il file viene letto dal tuo dispositivo, elaborato in memoria e salvato di nuovo sul tuo dispositivo.',
      },
      {
        // Will the text still be selectable?
        q: 'Il testo resterà selezionabile?',
        // Yes. Pages are scaled as vector content, so text stays sharp and selectable.
        a: 'Sì. Le pagine vengono scalate come contenuto vettoriale, quindi il testo resta nitido e selezionabile.',
      },
    ],
  },
};

export default tools;
