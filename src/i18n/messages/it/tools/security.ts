import type { ToolDictionary } from '@/i18n/tools';

/**
 * it: tool text for the "security" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/security.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'protect-pdf': {
    // Protect PDF
    name: 'Proteggi PDF',
    // Add a password to a PDF, Word or Excel file, and set PDF printing and copying permissions.
    summary:
      'Aggiungi una password a un file PDF, Word o Excel e imposta le autorizzazioni di stampa e copia dei PDF.',
    // Protect File
    cta: 'Proteggi il file',
    seo: {
      // Protect PDF with a Password — AES Encryption
      title: 'Proteggi PDF con password — Crittografia AES',
      // Password-protect a PDF with AES-256 encryption in your browser. Require a password to open the file and restrict printing, copying and editing.
      description:
        'Proteggi un PDF con password e crittografia AES-256 nel browser. Richiedi una password per aprire il file e limita stampa, copia e modifica.',
      // Password Protect a PDF
      h1: 'Proteggi un PDF con password',
      // Encrypt a PDF so only people with the password can open it. You can also set an owner password that restricts printing, copying text and editing. Word, Excel and PowerPoint files (.docx, .xlsx, .pptx) can be password-protected here too.
      intro:
        'Cifra un PDF in modo che solo chi conosce la password possa aprirlo. Puoi anche impostare una password del proprietario che limita stampa, copia del testo e modifica. Qui puoi proteggere con password anche i file Word, Excel e PowerPoint (.docx, .xlsx, .pptx).',
    },
    howTo: [
      // Add the PDF you want to protect.
      'Aggiungi il PDF che vuoi proteggere.',
      // Enter an open password and choose which permissions to allow.
      'Inserisci una password di apertura e scegli quali autorizzazioni consentire.',
      // Download the encrypted PDF.
      'Scarica il PDF cifrato.',
    ],
    benefits: [
      {
        // AES-256 encryption
        title: 'Crittografia AES-256',
        // Uses the strongest encryption defined by the PDF standard, supported by all modern PDF readers.
        body: 'Usa la crittografia più robusta definita dallo standard PDF, supportata da tutti i lettori PDF moderni.',
      },
      {
        // Granular permissions
        title: 'Autorizzazioni dettagliate',
        // Allow full printing, low-quality printing only, or none, and separately allow or block copying and editing.
        body: 'Consenti la stampa completa, solo la stampa a bassa qualità o nessuna stampa, e consenti o blocca separatamente copia e modifica.',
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
        // Is Protect PDF free?
        q: 'Proteggi PDF è gratuito?',
        // Yes. Protect PDF is free to use without an account and does not add a watermark to your file.
        a: 'Sì. Proteggi PDF si usa gratuitamente senza account e non aggiunge filigrane al tuo file.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'I miei file vengono caricati da qualche parte?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Questo strumento funziona interamente nel tuo browser web usando JavaScript e Web Worker. Il file viene letto dal tuo dispositivo, elaborato in memoria e salvato di nuovo sul tuo dispositivo.',
      },
      {
        // Do permission restrictions stop everyone?
        q: 'Le restrizioni di autorizzazione fermano chiunque?',
        // Adobe Acrobat and most PDF apps honour them, but some software ignores them. The open password is what keeps a file private; restrictions are a courtesy layer on top.
        a: 'Adobe Acrobat e la maggior parte delle app PDF le rispettano, ma alcuni software le ignorano. La password di apertura è ciò che mantiene privato un file; le restrizioni sono un livello di cortesia aggiuntivo.',
      },
      {
        // Can you recover my password if I forget it?
        q: 'È possibile recuperare la password se la dimentico?',
        // No. The password is not stored anywhere. Keep it in a password manager — without it the file cannot be opened.
        a: 'No. La password non viene memorizzata da nessuna parte. Conservala in un gestore di password: senza di essa il file non può essere aperto.',
      },
      {
        // Can I password-protect Word and Excel files too?
        q: 'Posso proteggere con password anche file Word ed Excel?',
        // Yes. Add a .docx, .xlsx or .pptx file and set a password. It is encrypted with AES-256, the same way Microsoft Office does it, so Word, Excel, PowerPoint and LibreOffice ask for the password to open it. Printing and copying permissions exist for PDFs only.
        a: 'Sì. Aggiungi un file .docx, .xlsx o .pptx e imposta una password. Viene cifrato con AES-256, come fa Microsoft Office: Word, Excel, PowerPoint e LibreOffice chiedono la password per aprirlo. Le autorizzazioni di stampa e copia esistono solo per i PDF.',
      },
    ],
  },
  'unlock-pdf': {
    // Unlock PDF
    name: 'Sblocca PDF',
    // Remove the password from a PDF you are authorised to open.
    summary: 'Rimuovi la password da un PDF che sei autorizzato ad aprire.',
    // Unlock File
    cta: 'Sblocca il file',
    seo: {
      // Unlock PDF — Remove a Known PDF Password
      title: 'Sblocca PDF — Rimuovi una password PDF nota',
      // Remove password protection from a PDF when you know the password. Runs in your browser: the file and password are never uploaded.
      description:
        'Rimuovi la protezione con password da un PDF di cui conosci la password. Funziona nel browser: il file e la password non vengono mai caricati.',
      // Unlock a PDF
      h1: 'Sblocca un PDF',
      // Tired of typing the same password every time? If you know the password, create an unlocked copy of the PDF. Removing printing, copying or editing restrictions needs the permissions (owner) password.
      intro:
        'Stanco di digitare ogni volta la stessa password? Se conosci la password, crea una copia sbloccata del PDF. Per rimuovere le restrizioni di stampa, copia o modifica serve la password delle autorizzazioni (del proprietario).',
    },
    howTo: [
      // Add the password-protected PDF.
      'Aggiungi il PDF protetto da password.',
      // Enter the document password.
      'Inserisci la password del documento.',
      // Download the unlocked copy.
      'Scarica la copia sbloccata.',
    ],
    benefits: [
      {
        // For files you own
        title: 'Per i file di tua proprietà',
        // Unlocking requires the correct password. This tool does not crack, guess or bypass passwords.
        body: 'Lo sblocco richiede la password corretta. Questo strumento non decifra, non indovina e non aggira le password.',
      },
      {
        // Files stay on your device
        title: 'I file restano sul tuo dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'L’elaborazione avviene nel tuo browser. Il documento non viene mai caricato su un server, quindi non c’è nulla da eliminare in seguito.',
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
        // Can you unlock a PDF without the password?
        q: 'È possibile sbloccare un PDF senza la password?',
        // No. You need the password to remove encryption. Only unlock documents you are authorised to access.
        a: 'No. Serve la password per rimuovere la crittografia. Sblocca solo documenti a cui sei autorizzato ad accedere.',
      },
      {
        // Why is the open password not enough to remove restrictions?
        q: 'Perché la password di apertura non basta per rimuovere le restrizioni?',
        // If the author also blocked printing, copying or editing, removing the password would lift those restrictions too. That needs the permissions (owner) password the author set.
        a: 'Se l’autore ha bloccato anche stampa, copia o modifica, rimuovere la password eliminerebbe anche queste restrizioni. Per questo serve la password delle autorizzazioni (del proprietario) impostata dall’autore.',
      },
    ],
  },
  'redact-pdf': {
    // Redact PDF
    name: 'Oscura PDF',
    // Permanently remove sensitive text and images.
    summary: 'Rimuovi in modo permanente testo e immagini sensibili.',
    // Redact
    cta: 'Oscura',
    seo: {
      // Redact PDF — Permanently Remove Sensitive Data
      title: 'Oscura PDF — Rimuovi in modo permanente i dati sensibili',
      // Permanently remove names, account numbers and other sensitive information from PDFs in your browser. Search for words and patterns, review, then redact.
      description:
        'Rimuovi in modo permanente nomi, numeri di conto e altre informazioni sensibili dai PDF nel browser. Cerca parole e schemi, controlla, poi oscura.',
      // Redact a PDF
      h1: 'Oscura un PDF',
      // Drawing a black box is not enough — the text underneath is still there. Redaction permanently removes what is under your marks from the file before you share it, and the result is checked for leftover text.
      intro:
        'Disegnare un riquadro nero non basta: il testo sottostante c’è ancora. L’oscuramento rimuove in modo permanente dal file ciò che si trova sotto i tuoi segni prima della condivisione, e il risultato viene controllato per escludere testo residuo.',
    },
    howTo: [
      // Open the PDF you need to share.
      'Apri il PDF che devi condividere.',
      // Mark areas to redact, or search for words and patterns such as email addresses or card numbers.
      'Segna le aree da oscurare, oppure cerca parole e schemi come indirizzi email o numeri di carta.',
      // Review the marks and apply redaction to download a sanitized copy.
      'Controlla i segni e applica l’oscuramento per scaricare una copia ripulita.',
    ],
    benefits: [
      {
        // True removal
        title: 'Rimozione reale',
        // Pages with marks are rebuilt from their image with the marked areas painted black, so the text, images and drawings under them are gone from the file.
        body: 'Le pagine con segni vengono ricostruite a partire dalla loro immagine con le aree segnate dipinte di nero, così testo, immagini e disegni sottostanti non sono più presenti nel file.',
      },
      {
        // Pattern search
        title: 'Ricerca di schemi',
        // Find every occurrence of a word or phrase, email addresses, phone numbers or card numbers across all pages, then review each match.
        body: 'Trova ogni occorrenza di una parola o frase, indirizzi email, numeri di telefono o numeri di carta in tutte le pagine, poi controlla ogni corrispondenza.',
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
        // Is a black rectangle the same as redaction?
        q: 'Un rettangolo nero equivale all’oscuramento?',
        // No. A drawn rectangle hides content visually but the text remains in the file. Redaction removes it permanently.
        a: 'No. Un rettangolo disegnato nasconde il contenuto alla vista ma il testo resta nel file. L’oscuramento lo rimuove in modo permanente.',
      },
      {
        // Can I still search the redacted pages?
        q: 'Posso ancora cercare nelle pagine oscurate?',
        // Redacted pages become images, so their remaining text is no longer selectable. Run OCR PDF on the result to make the visible text searchable again. Pages without marks are not changed.
        a: 'Le pagine oscurate diventano immagini, quindi il testo rimanente non è più selezionabile. Esegui OCR PDF sul risultato per rendere di nuovo ricercabile il testo visibile. Le pagine senza segni non vengono modificate.',
      },
      {
        // What else is removed?
        q: 'Cos’altro viene rimosso?',
        // Bookmarks, attachments, form fields, scripts and hidden metadata of the original are not carried over. You can choose to keep the title and author.
        a: 'Segnalibri, allegati, campi modulo, script e metadati nascosti dell’originale non vengono riportati. Puoi scegliere di mantenere titolo e autore.',
      },
    ],
  },
  'remove-pdf-metadata': {
    // Remove PDF Metadata
    name: 'Rimuovi metadati PDF',
    // Strip author, title, software and date information from a PDF.
    summary: 'Elimina da un PDF le informazioni su autore, titolo, software e date.',
    // Clean File
    cta: 'Pulisci il file',
    seo: {
      // Remove PDF Metadata — Clean Author & Properties
      title: 'Rimuovi metadati PDF — Pulisci autore e proprietà',
      // View and remove hidden PDF metadata such as author, creator software, title, keywords and dates before sharing. Runs privately in your browser.
      description:
        'Visualizza e rimuovi i metadati nascosti del PDF — autore, software, titolo, parole chiave e date — prima di condividerlo. Funziona in privato nel browser.',
      // Remove Metadata from a PDF
      h1: 'Rimuovi i metadati da un PDF',
      // PDFs quietly carry information about who created them, with which software and when. Inspect the document properties and strip them before you send the file outside your organisation.
      intro:
        'I PDF contengono in silenzio informazioni su chi li ha creati, con quale software e quando. Controlla le proprietà del documento ed eliminale prima di inviare il file fuori dalla tua organizzazione.',
    },
    howTo: [
      // Open the PDF to see its current metadata.
      'Apri il PDF per vedere i suoi metadati attuali.',
      // Choose which fields to clear or edit.
      'Scegli quali campi cancellare o modificare.',
      // Download the cleaned PDF.
      'Scarica il PDF ripulito.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'I file restano sul tuo dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'L’elaborazione avviene nel tuo browser. Il documento non viene mai caricato su un server, quindi non c’è nulla da eliminare in seguito.',
      },
      {
        // See what is hidden
        title: 'Scopri cosa è nascosto',
        // Every document information field is listed, and an embedded XMP metadata packet is flagged, before you remove anything.
        body: 'Prima di rimuovere qualsiasi cosa vengono elencati tutti i campi informativi del documento e viene segnalato l’eventuale pacchetto di metadati XMP incorporato.',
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
        // Is Remove PDF Metadata free?
        q: 'Rimuovi metadati PDF è gratuito?',
        // Yes. Remove PDF Metadata is free to use without an account and does not add a watermark to your file.
        a: 'Sì. Rimuovi metadati PDF si usa gratuitamente senza account e non aggiunge filigrane al tuo file.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'I miei file vengono caricati da qualche parte?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Questo strumento funziona interamente nel tuo browser web usando JavaScript e Web Worker. Il file viene letto dal tuo dispositivo, elaborato in memoria e salvato di nuovo sul tuo dispositivo.',
      },
      {
        // What metadata is removed?
        q: 'Quali metadati vengono rimossi?',
        // Title, author, subject, keywords, creator application, producer, creation and modification dates, and the embedded XMP metadata packet.
        a: 'Titolo, autore, oggetto, parole chiave, applicazione di creazione, produttore, date di creazione e modifica e il pacchetto di metadati XMP incorporato.',
      },
    ],
  },
  'watermark-pdf': {
    // Watermark PDF
    name: 'Filigrana PDF',
    // Stamp text such as CONFIDENTIAL, or a logo image, across pages.
    summary: 'Applica testo come RISERVATO, oppure un logo, su tutte le pagine.',
    // Add Watermark
    cta: 'Aggiungi filigrana',
    seo: {
      // Add Watermark to PDF — Text and Image Stamps
      title: 'Aggiungi filigrana al PDF — Testo e immagini',
      // Add a text or image watermark (logo, stamp) to PDF pages. Control position, size, angle, tiling and opacity; PNG transparency is kept. Free, in your browser.
      description:
        'Aggiungi una filigrana di testo o immagine al PDF. Regola posizione, dimensione, angolo, ripetizione e opacità; trasparenza PNG mantenuta. Gratis, nel browser.',
      // Add a Watermark to a PDF
      h1: 'Aggiungi una filigrana a un PDF',
      // Mark documents as confidential, draft or copyrighted, or stamp your logo on every page. Choose text or a PNG or JPG image, set its size, angle, opacity and position, preview it on your pages and apply it to the whole document.
      intro:
        'Contrassegna i documenti come riservati, bozza o protetti da copyright, oppure applica il tuo logo su ogni pagina. Scegli un testo o un’immagine PNG o JPG, imposta dimensione, angolo, opacità e posizione, guarda l’anteprima sulle tue pagine e applicala all’intero documento.',
    },
    howTo: [
      // Open the PDF you want to watermark.
      'Apri il PDF a cui vuoi aggiungere la filigrana.',
      // Choose Text and type the watermark, or choose Image and pick a PNG or JPG; adjust size, opacity, rotation and position.
      'Scegli Testo e digita la filigrana, oppure scegli Immagine e seleziona un PNG o un JPG; regola dimensione, opacità, rotazione e posizione.',
      // Select “Add watermark” and download the stamped PDF.
      'Seleziona “Aggiungi filigrana” e scarica il PDF con il timbro.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'I file restano sul tuo dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'L’elaborazione avviene nel tuo browser. Il documento non viene mai caricato su un server, quindi non c’è nulla da eliminare in seguito.',
      },
      {
        // Subtle or bold
        title: 'Discreta o marcata',
        // Tune opacity and angle so the watermark is clearly visible without making the page hard to read.
        body: 'Regola opacità e angolo in modo che la filigrana sia ben visibile senza rendere difficile la lettura della pagina.',
      },
      {
        // Logos with transparency
        title: 'Loghi con trasparenza',
        // An image watermark keeps the transparent parts of a PNG, can sit in a corner, in the centre or be repeated across the page, and is stored once in the file.
        body: 'Una filigrana a immagine mantiene le parti trasparenti di un PNG, può stare in un angolo, al centro o essere ripetuta sulla pagina, ed è memorizzata una sola volta nel file.',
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
        // Is Watermark PDF free?
        q: 'Filigrana PDF è gratuito?',
        // Yes. Watermark PDF is free to use without an account and does not add a watermark to your file.
        a: 'Sì. Filigrana PDF si usa gratuitamente senza account e non aggiunge una filigrana al tuo file.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'I miei file vengono caricati da qualche parte?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Questo strumento funziona interamente nel tuo browser web usando JavaScript e Web Worker. Il file viene letto dal tuo dispositivo, elaborato in memoria e salvato di nuovo sul tuo dispositivo.',
      },
      {
        // Can I use my logo as a watermark?
        q: 'Posso usare il mio logo come filigrana?',
        // Yes. Choose Image, pick a PNG (transparency is kept) or JPG, and set its size as a share of the page width, its opacity, angle and position. Other image types are converted to PNG in your browser first.
        a: 'Sì. Scegli Immagine, seleziona un PNG (la trasparenza è mantenuta) o un JPG, e imposta dimensione come quota della larghezza della pagina, opacità, angolo e posizione. Gli altri tipi di immagine vengono prima convertiti in PNG nel tuo browser.',
      },
      {
        // Can the watermark be removed?
        q: 'La filigrana può essere rimossa?',
        // The watermark is drawn into the page content. Determined users with editing software may still remove it, so combine it with Protect PDF for sensitive files.
        a: 'La filigrana è tracciata nel contenuto della pagina. Utenti determinati con un software di modifica potrebbero comunque rimuoverla, quindi combinala con Proteggi PDF per i file sensibili.',
      },
    ],
  },
  'repair-pdf': {
    // Repair PDF
    name: 'Ripara PDF',
    // Recover damaged or corrupted PDF files.
    summary: 'Recupera file PDF danneggiati o corrotti.',
    // Repair File
    cta: 'Ripara il file',
    seo: {
      // Repair PDF — Fix Corrupted or Damaged PDFs
      title: 'Ripara PDF — Correggi PDF corrotti o danneggiati',
      // Repair PDFs that will not open or show errors, in your browser. Rebuilds the file structure and recovers as many pages as possible, with a report.
      description:
        'Ripara nel browser i PDF che non si aprono o mostrano errori. Ricostruisce la struttura del file e recupera quante più pagine possibile, con un report.',
      // Repair a Damaged PDF
      h1: 'Ripara un PDF danneggiato',
      // Interrupted downloads, failed email attachments and faulty exports can leave PDFs unreadable. Repair rebuilds the internal cross-reference structure and recovers the pages it can.
      intro:
        'Download interrotti, allegati email non riusciti ed esportazioni difettose possono rendere illeggibili i PDF. Ripara PDF ricostruisce la struttura interna dei riferimenti incrociati e recupera le pagine che riesce.',
    },
    howTo: [
      // Open the damaged PDF.
      'Apri il PDF danneggiato.',
      // Repair it: the report lists what was wrong and what was fixed.
      'Riparalo: il report elenca cosa non andava e cosa è stato corretto.',
      // Check the recovered pages and download the repaired file.
      'Controlla le pagine recuperate e scarica il file riparato.',
    ],
    benefits: [
      {
        // Structure reconstruction
        title: 'Ricostruzione della struttura',
        // Broken cross-reference tables, cut-off endings, junk before the header and lost page lists are rebuilt so readers can open the file again.
        body: 'Tabelle di riferimenti incrociati interrotte, finali troncati, dati spuri prima dell’intestazione ed elenchi di pagine perduti vengono ricostruiti in modo che i lettori possano aprire di nuovo il file.',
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
        // Can every PDF be repaired?
        q: 'Tutti i PDF possono essere riparati?',
        // Not always. If parts of the file are missing entirely, those pages cannot be recovered, but the remaining content usually can.
        a: 'Non sempre. Se intere parti del file mancano, quelle pagine non possono essere recuperate, ma il contenuto rimanente di solito sì.',
      },
    ],
  },
};

export default tools;
