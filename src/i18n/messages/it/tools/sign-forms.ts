import type { ToolDictionary } from '@/i18n/tools';

/**
 * it: tool text for the "sign-forms" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/sign-forms.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'fill-pdf-form': {
    // Fill PDF Form
    name: 'Compila modulo PDF',
    // Complete fillable PDF forms: text fields, checkboxes and dropdowns.
    summary: 'Compila moduli PDF compilabili: campi di testo, caselle di controllo e menu a discesa.',
    // Fill Form
    cta: 'Compila il modulo',
    seo: {
      // Fill PDF Forms Online — Free & Private
      title: 'Compila moduli PDF online — Gratis e privato',
      // Fill in PDF forms online: type into text fields, tick checkboxes and choose options, then save or flatten the completed form. No printing required.
      description:
        'Compila moduli PDF online: scrivi nei campi di testo, spunta le caselle e scegli le opzioni, poi salva o appiattisci il modulo. Nessuna stampa necessaria.',
      // Fill PDF Forms Online
      h1: 'Compila moduli PDF online',
      // Complete application forms, tax forms and contracts without printing. Interactive fields are detected automatically; type your answers and download the completed PDF.
      intro:
        'Compila moduli di domanda, moduli fiscali e contratti senza stampare. I campi interattivi vengono rilevati automaticamente: scrivi le tue risposte e scarica il PDF compilato.',
    },
    howTo: [
      // Open a fillable PDF form.
      'Apri un modulo PDF compilabile.',
      // Fill in the detected text fields, checkboxes, radio buttons and dropdowns.
      'Compila i campi di testo, le caselle di controllo, i pulsanti di opzione e i menu a discesa rilevati.',
      // Download the completed form — optionally flattened so it cannot be changed.
      'Scarica il modulo compilato — se vuoi, appiattito in modo che non possa essere modificato.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'I file restano sul tuo dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'L’elaborazione avviene nel tuo browser. Il documento non viene mai caricato su un server, quindi non c’è nulla da eliminare in seguito.',
      },
      {
        // Optional flattening
        title: 'Appiattimento facoltativo',
        // Flatten the form to turn your answers into regular page content that recipients cannot edit.
        body: 'Appiattisci il modulo per trasformare le tue risposte in normale contenuto della pagina che i destinatari non possono modificare.',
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
        // What if my PDF has no fillable fields?
        q: 'Cosa succede se il mio PDF non ha campi compilabili?',
        // Use Edit PDF to type text, add check marks and sign anywhere on the page.
        a: 'Usa Modifica PDF per digitare testo, aggiungere segni di spunta e firmare in qualsiasi punto della pagina.',
      },
      {
        // Which forms are supported?
        q: 'Quali moduli sono supportati?',
        // Standard interactive (AcroForm) PDF forms: text fields, checkboxes, radio buttons, dropdowns and lists. Dynamic XFA-only forms need Adobe Acrobat or Reader. Answers are written with a Latin font, so other scripts are not supported yet.
        a: 'Moduli PDF interattivi standard (AcroForm): campi di testo, caselle di controllo, pulsanti di opzione, menu a discesa ed elenchi. I moduli dinamici solo XFA richiedono Adobe Acrobat o Reader. Le risposte vengono scritte con un carattere latino, quindi gli altri alfabeti non sono ancora supportati.',
      },
    ],
  },
  'sign-pdf': {
    // Sign PDF
    name: 'Firma PDF',
    // Draw, type or upload your signature and place it on the PDF.
    summary: 'Disegna, digita o carica la tua firma e posizionala sul PDF.',
    // Sign Document
    cta: 'Firma il documento',
    seo: {
      // Sign PDF Online — Add Your Signature Free
      title: 'Firma PDF online — Aggiungi la tua firma gratis',
      // Sign PDF documents online. Draw, type or upload a signature, place it anywhere on the page, add the date, and download the signed PDF.
      description:
        'Firma documenti PDF online. Disegna, digita o carica una firma, posizionala dove vuoi nella pagina, aggiungi la data e scarica il PDF firmato.',
      // Sign a PDF Online
      h1: 'Firma un PDF online',
      // Sign contracts, forms and letters without printing and scanning. Create your signature by drawing, typing or uploading an image, then drag it into place on the page.
      intro:
        'Firma contratti, moduli e lettere senza stampare né scansionare. Crea la tua firma disegnandola, digitandola o caricando un’immagine, poi trascinala al suo posto sulla pagina.',
    },
    howTo: [
      // Open the PDF you need to sign.
      'Apri il PDF da firmare.',
      // Create your signature — draw it, type it or upload an image.
      'Crea la tua firma: disegnala, digitala o carica un’immagine.',
      // Place and resize it on the page, add a date if needed and download the signed PDF.
      'Posizionala e ridimensionala sulla pagina, aggiungi una data se serve e scarica il PDF firmato.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'I file restano sul tuo dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'L’elaborazione avviene nel tuo browser. Il documento non viene mai caricato su un server, quindi non c’è nulla da eliminare in seguito.',
      },
      {
        // Draw, type or upload
        title: 'Disegna, digita o carica',
        // Use a mouse, trackpad, stylus or finger — or type your name in a handwriting style.
        body: 'Usa mouse, trackpad, pennino o dito — oppure digita il tuo nome in stile corsivo.',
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
        // Is an electronic signature legally binding?
        q: 'Una firma elettronica è legalmente vincolante?',
        // In many jurisdictions (including under the US ESIGN Act and the EU eIDAS regulation) simple electronic signatures are legally valid for most agreements. Some documents require advanced or qualified signatures — check the requirements for your document.
        a: 'In molte giurisdizioni (comprese quelle previste dall’ESIGN Act statunitense e dal regolamento eIDAS dell’UE) le firme elettroniche semplici sono legalmente valide per la maggior parte degli accordi. Alcuni documenti richiedono firme avanzate o qualificate: verifica i requisiti per il tuo documento.',
      },
      {
        // What is the difference between a signature image and a digital signature?
        q: 'Qual è la differenza tra un’immagine della firma e una firma digitale?',
        // A signature image shows your signature on the page — that is what this tool adds. A cryptographic digital signature additionally proves the document has not changed since signing; certificate-based signing is not available yet.
        a: 'Un’immagine della firma mostra la tua firma sulla pagina: è ciò che aggiunge questo strumento. Una firma digitale crittografica dimostra inoltre che il documento non è cambiato dopo la firma; la firma basata su certificato non è ancora disponibile.',
      },
    ],
  },
  'pdf-form-builder': {
    // PDF Form Builder
    name: 'Creatore di moduli PDF',
    // Add fillable text fields, checkboxes and dropdowns to any PDF.
    summary: 'Aggiungi campi di testo compilabili, caselle di controllo e menu a discesa a qualsiasi PDF.',
    // Build Form
    cta: 'Crea il modulo',
    seo: {
      // Create Fillable PDF Forms — Form Builder
      title: 'Crea moduli PDF compilabili — Creatore di moduli',
      // Turn any PDF into a fillable form. Add text fields, checkboxes, radio buttons and dropdowns, then share a form anyone can complete.
      description:
        'Trasforma qualsiasi PDF in un modulo compilabile. Aggiungi campi di testo, caselle, pulsanti di opzione e menu a discesa e condividilo con chiunque.',
      // Create a Fillable PDF Form
      h1: 'Crea un modulo PDF compilabile',
      // Convert a flat PDF into an interactive form. Drag fields onto the page, name them, set required fields and defaults, and download a standard AcroForm that works in readers that support AcroForms.
      intro:
        'Converti un PDF statico in un modulo interattivo. Trascina i campi sulla pagina, assegna loro un nome, imposta i campi obbligatori e i valori predefiniti, e scarica un AcroForm standard che funziona nei lettori che supportano gli AcroForm.',
    },
    howTo: [
      // Open the PDF you want to turn into a form.
      'Apri il PDF che vuoi trasformare in un modulo.',
      // Drag text fields, checkboxes, radio groups and dropdowns onto the page.
      'Trascina sulla pagina campi di testo, caselle di controllo, gruppi di pulsanti di opzione e menu a discesa.',
      // Configure each field and download the fillable PDF.
      'Configura ogni campo e scarica il PDF compilabile.',
    ],
    benefits: [
      {
        // Standard AcroForms
        title: 'AcroForm standard',
        // Fields are standard PDF form fields, compatible with Acrobat, Preview, browsers and mobile PDF apps.
        body: 'I campi sono campi di modulo PDF standard, compatibili con Acrobat, Anteprima, i browser e le app PDF per dispositivi mobili.',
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
        // Can recipients fill the form without special software?
        q: 'I destinatari possono compilare il modulo senza software speciale?',
        // Yes. Any modern PDF reader, including the one built into web browsers, can fill standard PDF forms.
        a: 'Sì. Qualsiasi lettore PDF moderno, compreso quello integrato nei browser web, può compilare i moduli PDF standard.',
      },
    ],
  },
};

export default tools;
