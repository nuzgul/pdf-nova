import type { ToolDictionary } from '@/i18n/tools';

/**
 * it: tool text for the "edit" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/edit.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'pdf-editor': {
    // PDF Editor
    name: 'Editor PDF',
    // Full workspace to annotate, add text, images, shapes and signatures.
    summary: 'Area di lavoro completa per annotare, aggiungere testo, immagini, forme e firme.',
    // Open Editor
    cta: 'Apri l’editor',
    seo: {
      // Free Online PDF Editor — Edit PDF, Add Text & Sign
      title: 'Editor PDF online — Annota, aggiungi testo e firma',
      // Edit PDF files online for free: change text, move or replace images, clean up scans, add shapes and signatures. Runs in your browser, nothing to install.
      description:
        'Modifica PDF online gratis: cambia il testo, sposta o sostituisci immagini, ritocca le scansioni, aggiungi forme e firme. Nel browser, senza installare nulla.',
      // Online PDF Editor
      h1: 'Editor PDF online',
      // Open a PDF in a desktop-class editing workspace. Add text boxes, images, shapes, highlights, comments, links and signatures, move and resize them, and move, replace or delete the pictures already on the page, even on scans. Then download the edited PDF — all on your device.
      intro:
        'Apri un PDF in uno spazio di modifica da programma desktop. Aggiungi caselle di testo, immagini, forme, evidenziazioni, commenti, link e firme, spostale e ridimensionale, e sposta, sostituisci o elimina le immagini già presenti nella pagina, anche in una scansione. Poi scarica il PDF modificato, tutto sul tuo dispositivo.',
    },
    howTo: [
      // Open a PDF in the editor.
      'Apri un PDF nell’editor.',
      // Choose a tool from the toolbar — text, highlight, draw, shape, image or signature — and click on the page.
      'Scegli uno strumento dalla barra degli strumenti — testo, evidenziatore, disegno, forma, immagine o firma — e clicca sulla pagina.',
      // To change a picture already in the PDF, click it with Select & Move, then move, resize, replace or delete it. On a scanned page, the click takes the picture off the page first.
      'Per modificare un’immagine già presente nel PDF, cliccaci sopra con «Seleziona e sposta», poi spostala, ridimensionala, sostituiscila o eliminala. In una pagina scansionata, il clic stacca prima l’immagine dalla pagina.',
      // Export the edited PDF when you are done.
      'Esporta il PDF modificato quando hai finito.',
    ],
    benefits: [
      {
        // Everything in one place
        title: 'Tutto in un unico posto',
        // Text, images, shapes, highlights, comments, links, whiteout and signatures share one workspace with undo/redo.
        body: 'Testo, immagini, forme, evidenziazioni, commenti, link, copertura bianca e firme condividono un’unica area di lavoro con annulla/ripristina.',
      },
      {
        // Works on scans and pictures
        title: 'Funziona su scansioni e immagini',
        // Click a picture already in the PDF to move, resize, replace or delete it. On a scanned page, Whiteout rebuilds the paper from the paper around the area instead of leaving a white box, and ruled lines that cross it are kept.
        body: 'Clicca su un’immagine già presente nel PDF per spostarla, ridimensionarla, sostituirla o eliminarla. In una pagina scansionata, «Copertura bianca» ricostruisce la carta a partire dalla carta intorno all’area invece di lasciare un riquadro bianco, e le righe che attraversano l’area vengono mantenute.',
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
        // Do I need to install software?
        q: 'Devo installare un software?',
        // No. The editor runs in modern browsers on Windows, macOS, Linux, ChromeOS, iPad and Android tablets.
        a: 'No. L’editor funziona nei browser moderni su Windows, macOS, Linux, ChromeOS, iPad e tablet Android.',
      },
      {
        // Can I edit the existing text in a PDF?
        q: 'Posso modificare il testo già presente in un PDF?',
        // Yes. Click text to edit its whole paragraph. Your new text uses the PDF’s own font when it has every character, else a matching or the closest available font (the editor says which). When you save, the original text is removed from the page; where that is not safe (for example text inside a shared page object) it is covered instead and stays in the file underneath, and the editor tells you so.
        a: 'Sì. Clicca sul testo per modificare l’intero paragrafo. Il nuovo testo usa il font del PDF quando contiene tutti i caratteri, altrimenti un font corrispondente o il più simile disponibile (l’editor indica quale). Al salvataggio il testo originale viene rimosso dalla pagina; dove ciò non è sicuro (ad esempio testo all’interno di un oggetto di pagina condiviso) viene invece coperto e resta nel file sotto la copertura, e l’editor te lo segnala.',
      },
      {
        // Can I move or replace an image in a PDF?
        q: 'Posso spostare o sostituire un’immagine in un PDF?',
        // Yes. With Select & Move, click one of the page’s own images, then move, resize, replace or delete it. A moved image is saved as the same image, not compressed again. On a scanned page, clicking a photo, logo or stamp takes it off the page so you can do the same.
        a: 'Sì. Con «Seleziona e sposta», clicca su una delle immagini della pagina, poi spostala, ridimensionala, sostituiscila o eliminala. Un’immagine spostata viene salvata come la stessa immagine, senza essere compressa di nuovo. In una pagina scansionata, cliccando su una foto, un logo o un timbro lo stacchi dalla pagina e puoi fare lo stesso.',
      },
      {
        // Can I remove something from a scanned PDF?
        q: 'Posso rimuovere qualcosa da un PDF scansionato?',
        // Yes. Whiteout clears an area and rebuilds the paper from the paper around it, with no white box, and ruled lines that cross the area are kept. Changes on a scan are drawn over the scan and the original stays in the file underneath, so this is not a redaction: use Redact PDF to remove content for good. Text recognition can misread, so check what you change.
        a: 'Sì. «Copertura bianca» pulisce un’area e ricostruisce la carta a partire dalla carta intorno, senza riquadro bianco; le righe che attraversano l’area vengono mantenute. Le modifiche su una scansione sono disegnate sopra la scansione e l’originale resta nel file sotto, quindi non è una redazione: usa «Oscura PDF» per rimuovere un contenuto in modo definitivo. Il riconoscimento del testo può sbagliare, quindi controlla ciò che modifichi.',
      },
      {
        // What if the PDF’s font lacks a letter I type?
        q: 'Cosa succede se nel font del PDF manca una lettera che scrivo?',
        // A close look-alike font is used. In desktop Chrome and Edge you can let the editor use the same font from your computer instead: choose “Use this computer’s fonts” and allow the permission the browser asks for.
        a: 'Viene usato un font molto simile. In Chrome ed Edge su computer puoi lasciare che l’editor usi invece lo stesso font del tuo computer: scegli «Usa i font di questo computer» e consenti l’autorizzazione richiesta dal browser.',
      },
      {
        // Is PDF Editor free?
        q: 'L’editor PDF è gratuito?',
        // Yes. PDF Editor is free to use without an account and does not add a watermark to your file.
        a: 'Sì. L’editor PDF è gratuito, senza account, e non aggiunge filigrane al tuo file.',
      },
    ],
  },
  'edit-pdf': {
    // Edit PDF Text
    name: 'Modifica testo PDF',
    // Edit or move existing paragraphs, add new text, fix typos and update details.
    summary:
      'Modifica o sposta i paragrafi esistenti, aggiungi nuovo testo, correggi i refusi e aggiorna i dettagli.',
    // Launch Editor
    cta: 'Avvia l’editor',
    seo: {
      // Edit PDF Text Online — Change Words & Fonts
      title: 'Modifica testo PDF online — Cambia parole e font',
      // Fix typos and update dates, names and prices in a PDF, scans included. Edit a whole paragraph, move it, add text, adjust font and colour. Runs in your browser.
      description:
        'Correggi refusi e aggiorna date, nomi e prezzi in un PDF, scansioni comprese. Modifica un intero paragrafo, spostalo, aggiungi testo, regola font e colore. Nel browser.',
      // Edit PDF Text
      h1: 'Modifica testo PDF',
      // Correct a typo, update a price or change a name. Click any text to edit its whole paragraph, or drag it somewhere else — the editor keeps the original size, colour and line breaks and uses the closest available font. Scanned pages work too: the editor reads them on your device.
      intro:
        'Correggi un refuso, aggiorna un prezzo o cambia un nome. Clicca su un testo per modificare l’intero paragrafo, oppure trascinalo altrove: l’editor mantiene dimensione, colore e interruzioni di riga originali e usa il font disponibile più simile. Funzionano anche le pagine scansionate: l’editor le legge sul tuo dispositivo.',
    },
    howTo: [
      // Open the PDF you need to change.
      'Apri il PDF da modificare.',
      // With Edit Text selected, click text to edit its paragraph, or drag it to move it; adjust font, size and colour in the Inspector.
      'Con Modifica testo selezionato, clicca sul testo per modificarne il paragrafo, oppure trascinalo per spostarlo; regola font, dimensione e colore nell’Ispettore.',
      // On a scan, click a line of text to change it, or click a picture to take it off the page and move, replace or delete it.
      'In una scansione, clicca su una riga di testo per modificarla, oppure su un’immagine per staccarla dalla pagina e spostarla, sostituirla o eliminarla.',
      // Save and download the updated PDF.
      'Salva e scarica il PDF aggiornato.',
    ],
    benefits: [
      {
        // Edit whole paragraphs
        title: 'Modifica interi paragrafi',
        // Paragraphs are detected on the page; click one to edit it in place with its size, colour and line breaks, or drag it to move it.
        body: 'I paragrafi vengono rilevati nella pagina; cliccane uno per modificarlo sul posto con la sua dimensione, il suo colore e i suoi a capo, oppure trascinalo per spostarlo.',
      },
      {
        // Works on scanned pages too
        title: 'Funziona anche sulle pagine scansionate',
        // On a scan, click a line to change it, click a picture to move or replace it, or use Whiteout to clear an area: the paper is rebuilt from the paper around it, so there is no white box.
        body: 'In una scansione, clicca su una riga per modificarla, su un’immagine per spostarla o sostituirla, oppure usa «Copertura bianca» per pulire un’area: la carta viene ricostruita a partire dalla carta intorno, senza riquadro bianco.',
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
        // Can every PDF be edited?
        q: 'Ogni PDF può essere modificato?',
        // Most PDFs, yes. PDFs created from text (for example exported from Word) have paragraphs you can edit or move. On a scanned page, the editor reads the lines on your device (OCR): click a line to change it, and the new words are drawn to look like the scan while the words you leave alone keep their own pixels. The old words stay in the picture underneath, and OCR can misread, so check the line you change. Text converted to shapes (outlines) cannot be edited as text.
        a: 'La maggior parte sì. I PDF creati da testo (ad esempio esportati da Word) hanno paragrafi che puoi modificare o spostare. In una pagina scansionata, l’editor legge le righe sul tuo dispositivo (OCR): fai clic su una riga per modificarla; le nuove parole vengono disegnate in modo da somigliare alla scansione e le parole che non tocchi mantengono i loro pixel. Le vecchie parole restano nell’immagine sottostante e l’OCR può sbagliare, quindi controlla la riga modificata. Il testo convertito in forme (contorni) non si può modificare come testo.',
      },
      {
        // Is the old text removed?
        q: 'Il vecchio testo viene rimosso?',
        // Usually yes: when you save, the original text of a paragraph you replaced is removed from the page content, so it can no longer be selected, searched or extracted. Text the editor cannot rewrite safely (inside a shared page object, text that also clips the page, or fonts it cannot read) is covered in the page colour instead and stays in the file underneath — the editor says “Covered, original kept underneath” before you save. Use Redact PDF when content must be removed permanently from images too.
        a: 'Di solito sì: al salvataggio il testo originale di un paragrafo sostituito viene rimosso dal contenuto della pagina, quindi non può più essere selezionato, cercato o estratto. Il testo che l’editor non può riscrivere in sicurezza (all’interno di un oggetto di pagina condiviso, testo che ritaglia anche la pagina o font che non riesce a leggere) viene invece coperto con il colore della pagina e resta nel file sotto la copertura: prima del salvataggio l’editor mostra “Coperto, originale conservato sotto”. Usa Oscura PDF quando il contenuto deve essere rimosso in modo permanente anche dalle immagini.',
      },
      {
        // Can I edit text inside a scanned picture on a normal page?
        q: 'Posso modificare il testo dentro un’immagine scansionata in una pagina normale?',
        // Yes. On a page that has real text and a scanned picture, click the text inside the picture: the editor reads it on your device, and you then edit it like the text of a scan. It can misread, so check the line you change.
        a: 'Sì. In una pagina con testo vero e un’immagine scansionata, clicca sul testo dentro l’immagine: l’editor lo legge sul tuo dispositivo e poi lo modifichi come il testo di una scansione. Può leggere male, quindi controlla la riga che modifichi.',
      },
      {
        // Can I move or remove a picture in a scanned PDF?
        q: 'Posso spostare o rimuovere un’immagine in un PDF scansionato?',
        // Yes. Click a photo, logo or stamp on a scanned page and it comes off the page, so you can move it, resize it, replace it with another picture or delete it. In a text-based PDF, click one of the page’s images with Select & Move for the same choices; a moved image is saved as the same image, not compressed again.
        a: 'Sì. Clicca su una foto, un logo o un timbro in una pagina scansionata: si stacca dalla pagina e puoi spostarlo, ridimensionarlo, sostituirlo con un’altra immagine o eliminarlo. In un PDF basato su testo, clicca su una delle immagini della pagina con «Seleziona e sposta» per le stesse scelte; un’immagine spostata viene salvata come la stessa immagine, senza essere compressa di nuovo.',
      },
      {
        // Is the original removed when I change a scan?
        q: 'L’originale viene rimosso quando modifico una scansione?',
        // No. Changes on a scan are drawn over the scan, and the original stays in the file underneath, so this is not a redaction. Use Redact PDF when content must be removed for good.
        a: 'No. Le modifiche su una scansione sono disegnate sopra la scansione e l’originale resta nel file sotto, quindi non è una redazione. Usa «Oscura PDF» quando un contenuto deve essere rimosso in modo definitivo.',
      },
    ],
  },
  'annotate-pdf': {
    // Annotate PDF
    name: 'Annota PDF',
    // Highlight, comment, draw, add shapes, arrows and text on PDF pages.
    summary: 'Evidenzia, commenta, disegna e aggiungi forme, frecce e testo sulle pagine PDF.',
    // Annotate
    cta: 'Annota',
    seo: {
      // Annotate PDF — Highlight, Comment & Draw
      title: 'Annota PDF — Evidenzia, commenta e disegna',
      // Highlight text, add sticky-note comments, draw freehand, and add arrows, shapes and text to PDFs. Comments are standard PDF annotations that open in any reader.
      description:
        'Evidenzia il testo, aggiungi note adesive, disegna a mano libera e inserisci frecce, forme e testo. I commenti sono annotazioni PDF standard apribili ovunque.',
      // Annotate PDF Online
      h1: 'Annota PDF online',
      // Review documents the way you would on paper: highlight key passages, leave comments, point things out with arrows and sketch notes in the margin.
      intro:
        'Rivedi i documenti come faresti su carta: evidenzia i passaggi chiave, lascia commenti, indica i punti con le frecce e scrivi appunti a margine.',
    },
    howTo: [
      // Open the PDF you want to review.
      'Apri il PDF che vuoi rivedere.',
      // Choose Highlight, Comment, Draw, Arrow or a shape, and mark up the page.
      'Scegli Evidenzia, Commento, Disegna, Freccia o una forma e annota la pagina.',
      // Download the annotated PDF to share it.
      'Scarica il PDF annotato per condividerlo.',
    ],
    benefits: [
      {
        // Works in every reader
        title: 'Funziona in ogni lettore',
        // Comments are saved as standard PDF note annotations; highlights, drawings and shapes are drawn onto the page, so they look the same everywhere.
        body: 'I commenti vengono salvati come annotazioni di nota PDF standard; evidenziazioni, disegni e forme sono tracciati sulla pagina, quindi appaiono uguali ovunque.',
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
        // Can other people see my comments?
        q: 'Altre persone possono vedere i miei commenti?',
        // Yes. Everything you add is saved in the downloaded PDF, so anyone who opens it sees your highlights, drawings and comments.
        a: 'Sì. Tutto ciò che aggiungi viene salvato nel PDF scaricato, quindi chiunque lo apra vede le tue evidenziazioni, i tuoi disegni e i tuoi commenti.',
      },
    ],
  },
  'add-page-numbers': {
    // Add Page Numbers
    name: 'Aggiungi numeri di pagina',
    // Number pages and add headers or footers with custom formats.
    summary: 'Numera le pagine e aggiungi intestazioni o piè di pagina con formati personalizzati.',
    // Add Numbers
    cta: 'Aggiungi numeri',
    seo: {
      // Add Page Numbers to PDF — Headers & Footers
      title: 'Numera le pagine del PDF — Intestazioni e piè di pagina',
      // Insert page numbers into a PDF with your choice of position, format and starting number. Add header or footer text such as a title or date. Free.
      description:
        'Inserisci numeri di pagina nel PDF scegliendo posizione, formato e numero iniziale. Aggiungi testo di intestazione o piè di pagina, come titolo o data. Gratis.',
      // Add Page Numbers to a PDF
      h1: 'Aggiungi i numeri di pagina a un PDF',
      // Number pages for print, legal filings or reports. Choose where numbers appear, the format (1, Page 1, Page 1 of 10) and where numbering starts, and add optional header or footer text.
      intro:
        'Numera le pagine per la stampa, le pratiche legali o i report. Scegli dove compaiono i numeri, il formato (1, Pagina 1, Pagina 1 di 10) e da dove parte la numerazione, e aggiungi se vuoi testo di intestazione o piè di pagina.',
    },
    howTo: [
      // Open the PDF you want to number.
      'Apri il PDF da numerare.',
      // Choose the position, format, font size, margin and the page to start from.
      'Scegli posizione, formato, dimensione del carattere, margine e la pagina da cui iniziare.',
      // Select “Add page numbers” and download the result.
      'Seleziona “Aggiungi numeri di pagina” e scarica il risultato.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'I file restano sul tuo dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'L’elaborazione avviene nel tuo browser. Il documento non viene mai caricato su un server, quindi non c’è nulla da eliminare in seguito.',
      },
      {
        // Flexible formats
        title: 'Formati flessibili',
        // Use plain numbers, “Page X”, “Page X of Y” or your own pattern, and skip the cover page if you need to.
        body: 'Usa numeri semplici, “Pagina X”, “Pagina X di Y” o un tuo schema, e salta la copertina se necessario.',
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
        // Is Add Page Numbers free?
        q: 'Aggiungi numeri di pagina è gratuito?',
        // Yes. Add Page Numbers is free to use without an account and does not add a watermark to your file.
        a: 'Sì. Aggiungi numeri di pagina si usa gratuitamente senza account e non aggiunge filigrane al tuo file.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'I miei file vengono caricati da qualche parte?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Questo strumento funziona interamente nel tuo browser web usando JavaScript e Web Worker. Il file viene letto dal tuo dispositivo, elaborato in memoria e salvato di nuovo sul tuo dispositivo.',
      },
      {
        // Can I start numbering from a page other than 1?
        q: 'Posso iniziare la numerazione da una pagina diversa dalla 1?',
        // Yes. Choose the first page to number and the number to start counting from — useful when a document has a cover or table of contents.
        a: 'Sì. Scegli la prima pagina da numerare e il numero da cui iniziare il conteggio: utile quando un documento ha una copertina o un indice.',
      },
    ],
  },
  'add-header-footer': {
    // Add Header & Footer
    name: 'Aggiungi intestazione e piè di pagina',
    // Add headers and footers with text, page numbers, dates or a logo.
    summary: 'Aggiungi intestazioni e piè di pagina con testo, numeri di pagina, date o un logo.',
    // Add Header & Footer
    cta: 'Aggiungi intestazione e piè',
    seo: {
      // Add Header and Footer to PDF — Free & Private
      title: 'Aggiungere intestazione e piè di pagina a un PDF — Gratis e privato',
      // Add headers and footers to a PDF: text, page numbers, title, date, file name or a logo in six positions. Skip the first page or pick a page range. Free.
      description:
        'Aggiungi intestazioni e piè di pagina a un PDF: testo, numeri di pagina, titolo, data, nome del file o logo in sei posizioni. Salta la prima pagina o scegli un intervallo. Gratis.',
      // Add a Header and Footer to a PDF
      h1: 'Aggiungere intestazione e piè di pagina a un PDF',
      // Put a title, company name, confidentiality notice, date or logo at the top or bottom of every page. Choose left, centre or right, a different first page, and which pages get it.
      intro:
        'Inserisci un titolo, il nome dell’azienda, un avviso di riservatezza, la data o un logo in alto o in basso su ogni pagina. Scegli sinistra, centro o destra, una prima pagina diversa e quali pagine li ricevono.',
    },
    howTo: [
      // Open the PDF you want to add a header or footer to.
      'Apri il PDF a cui aggiungere intestazione o piè di pagina.',
      // Fill the header and footer zones with text, page numbers, the date or a logo, or start from a preset.
      'Compila le zone di intestazione e piè di pagina con testo, numeri di pagina, data o un logo, oppure parti da un modello.',
      // Select “Apply header & footer” and download the result.
      'Seleziona «Applica intestazione e piè di pagina» e scarica il risultato.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'I file restano sul tuo dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'L’elaborazione avviene nel tuo browser. Il documento non viene mai caricato su un server, quindi non c’è nulla da eliminare in seguito.',
      },
      {
        // Six zones, full control
        title: 'Sei zone, controllo totale',
        // Left, centre and right in the header and footer, each with its own text, font, size and colour, plus a different first page and page ranges.
        body: 'Sinistra, centro e destra in intestazione e piè di pagina, ognuna con testo, carattere, dimensione e colore propri, più una prima pagina diversa e intervalli di pagine.',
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
        // Is Add Header & Footer free?
        q: 'Aggiungi intestazione e piè di pagina è gratuito?',
        // Yes. Add Header & Footer is free to use without an account and does not add a watermark to your file.
        a: 'Sì. Aggiungi intestazione e piè di pagina è gratuito, senza account, e non aggiunge filigrane al tuo file.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'I miei file vengono caricati da qualche parte?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Questo strumento funziona interamente nel tuo browser web usando JavaScript e Web Worker. Il file viene letto dal tuo dispositivo, elaborato in memoria e salvato di nuovo sul tuo dispositivo.',
      },
      {
        // Can I leave the cover page without a header?
        q: 'Posso lasciare la copertina senza intestazione?',
        // Yes. Turn on a different first page and leave its zones empty, or choose a page range so only some pages get the header and footer.
        a: 'Sì. Attiva una prima pagina diversa e lascia vuote le sue zone, oppure scegli un intervallo di pagine in modo che solo alcune ricevano intestazione e piè di pagina.',
      },
    ],
  },
};

export default tools;
