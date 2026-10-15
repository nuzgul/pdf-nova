import type { ToolDictionary } from '@/i18n/tools';

/**
 * it: tool text for the "ai" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/ai.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'ask-pdf': {
    // Ask PDF
    name: 'Chiedi al PDF',
    // Chat with your PDF and get answers with page citations.
    summary: 'Chatta con il tuo PDF e ottieni risposte con citazioni di pagina.',
    // Start Chat
    cta: 'Inizia la chat',
    seo: {
      // Ask PDF — Chat with Your PDF Using AI
      title: 'Chiedi al PDF — Chatta con il tuo PDF usando l’IA',
      // Ask questions about any PDF and get clear answers with page citations. Find clauses, figures and definitions in long documents in seconds.
      description:
        'Fai domande su qualsiasi PDF e ottieni risposte chiare con citazioni di pagina. Trova clausole, cifre e definizioni in documenti lunghi in pochi secondi.',
      // Chat with Your PDF
      h1: 'Chatta con il tuo PDF',
      // Ask a question in plain language — “What is the notice period?” or “Summarise section 4” — and get an answer grounded in your document, with links to the exact pages it came from.
      intro:
        'Fai una domanda in linguaggio naturale — “Qual è il periodo di preavviso?” o “Riassumi la sezione 4” — e ottieni una risposta basata sul tuo documento, con link alle pagine esatte da cui proviene.',
    },
    howTo: [
      // Open a PDF.
      'Apri un PDF.',
      // Type a question about the document.
      'Scrivi una domanda sul documento.',
      // Read the answer and click a citation to jump to the source page.
      'Leggi la risposta e clicca su una citazione per passare alla pagina di origine.',
    ],
    benefits: [
      {
        // Answers with page citations
        title: 'Risposte con citazioni di pagina',
        // Page references let you open the cited source and check the answer against your document. AI can make mistakes, so verify important details.
        body: 'I riferimenti di pagina ti permettono di aprire la fonte citata e di verificare la risposta sul tuo documento. L’IA può commettere errori, quindi verifica i dettagli importanti.',
      },
      {
        // Your document stays yours
        title: 'Il tuo documento resta tuo',
        // Text is extracted in your browser and sent to Anthropic through PDF NOVA to answer your request. The original PDF is not uploaded to the AI service.
        body: 'Il testo viene estratto nel tuo browser e inviato ad Anthropic tramite PDF NOVA per rispondere alla tua richiesta. Il PDF originale non viene caricato sul servizio di IA.',
      },
      {
        // Faster than scrolling
        title: 'Più veloce che scorrere le pagine',
        // Locate definitions, obligations, figures and dates across hundreds of pages without reading every one.
        body: 'Individua definizioni, obblighi, cifre e date in centinaia di pagine senza leggerle tutte.',
      },
    ],
    faqs: [
      {
        // What happens to my document?
        q: 'Cosa succede al mio documento?',
        // The text of your PDF, its file name and your questions are sent through PDF NOVA to Anthropic to generate a response. PDF NOVA does not save this content to a database or application logs. The provider handles submitted data under its own retention and data-use terms.
        a: 'Il testo del tuo PDF, il nome del file e le tue domande vengono inviati tramite PDF NOVA ad Anthropic per generare una risposta. PDF NOVA non salva questo contenuto in un database né nei log dell’applicazione. Il fornitore gestisce i dati inviati secondo i propri termini di conservazione e di utilizzo dei dati.',
      },
      {
        // Can the AI make mistakes?
        q: 'L’IA può commettere errori?',
        // Yes. AI output can be incomplete or wrong, which is why answers include page citations. Always verify important facts against the cited pages.
        a: 'Sì. L’output dell’IA può essere incompleto o errato, ed è per questo che le risposte includono citazioni di pagina. Verifica sempre i fatti importanti nelle pagine citate.',
      },
      {
        // Does it work with scanned PDFs?
        q: 'Funziona con i PDF scansionati?',
        // The AI reads the text layer of the PDF. For scans, run OCR PDF first so the text is available.
        a: 'L’IA legge il livello di testo del PDF. Per le scansioni, esegui prima OCR PDF in modo che il testo sia disponibile.',
      },
    ],
  },
  'ask-multiple-pdfs': {
    // Ask Across PDFs
    name: 'Chiedi su più PDF',
    // Ask one question across several PDFs at once.
    summary: 'Fai una sola domanda su più PDF contemporaneamente.',
    // Start Chat
    cta: 'Inizia la chat',
    seo: {
      // Chat with Multiple PDFs — Cross-Document AI
      title: 'Chatta con più PDF — IA tra documenti',
      // Ask questions across several PDFs at once. Compare contracts, papers or reports and get answers that cite the document and page for every claim.
      description:
        'Fai domande su più PDF contemporaneamente. Confronta contratti, articoli o report e ottieni risposte che citano documento e pagina per ogni affermazione.',
      // Ask Questions Across Multiple PDFs
      h1: 'Fai domande su più PDF',
      // Load a set of contracts, research papers or reports and ask one question across all of them. Answers name the document and page behind every statement.
      intro:
        'Carica un insieme di contratti, articoli di ricerca o report e fai una sola domanda su tutti. Le risposte indicano il documento e la pagina alla base di ogni affermazione.',
    },
    howTo: [
      // Add several PDFs.
      'Aggiungi più PDF.',
      // Ask a question that spans the documents.
      'Fai una domanda che coinvolga più documenti.',
      // Follow the citations to each source.
      'Segui le citazioni fino a ciascuna fonte.',
    ],
    benefits: [
      {
        // Answers with page citations
        title: 'Risposte con citazioni di pagina',
        // Page references let you open the cited source and check the answer against your document. AI can make mistakes, so verify important details.
        body: 'I riferimenti di pagina ti permettono di aprire la fonte citata e di verificare la risposta sul tuo documento. L’IA può commettere errori, quindi verifica i dettagli importanti.',
      },
      {
        // Your document stays yours
        title: 'Il tuo documento resta tuo',
        // Text is extracted in your browser and sent to Anthropic through PDF NOVA to answer your request. The original PDF is not uploaded to the AI service.
        body: 'Il testo viene estratto nel tuo browser e inviato ad Anthropic tramite PDF NOVA per rispondere alla tua richiesta. Il PDF originale non viene caricato sul servizio di IA.',
      },
      {
        // Compare at a glance
        title: 'Confronta a colpo d’occhio',
        // Ask how terms, results or figures differ between documents and get a side-by-side answer.
        body: 'Chiedi come differiscono condizioni, risultati o cifre tra i documenti e ottieni una risposta affiancata.',
      },
    ],
    faqs: [
      {
        // What happens to my document?
        q: 'Cosa succede al mio documento?',
        // The text of your PDF, its file name and your questions are sent through PDF NOVA to Anthropic to generate a response. PDF NOVA does not save this content to a database or application logs. The provider handles submitted data under its own retention and data-use terms.
        a: 'Il testo del tuo PDF, il nome del file e le tue domande vengono inviati tramite PDF NOVA ad Anthropic per generare una risposta. PDF NOVA non salva questo contenuto in un database né nei log dell’applicazione. Il fornitore gestisce i dati inviati secondo i propri termini di conservazione e di utilizzo dei dati.',
      },
      {
        // Can the AI make mistakes?
        q: 'L’IA può commettere errori?',
        // Yes. AI output can be incomplete or wrong, which is why answers include page citations. Always verify important facts against the cited pages.
        a: 'Sì. L’output dell’IA può essere incompleto o errato, ed è per questo che le risposte includono citazioni di pagina. Verifica sempre i fatti importanti nelle pagine citate.',
      },
    ],
  },
  'summarize-pdf': {
    // Summarize PDF
    name: 'Riassumi PDF',
    // Get an overview, key points, decisions and figures with page references.
    summary: 'Ottieni una panoramica, punti chiave, decisioni e cifre con riferimenti di pagina.',
    // Summarize File
    cta: 'Riassumi il file',
    seo: {
      // Summarize PDF with AI — Overview & Key Points
      title: 'Riassumi PDF con l’IA — Panoramica e punti chiave',
      // Generate a PDF overview with key points, decisions and figures. Follow AI page references to verify the summary against your document.
      description:
        'Genera una panoramica del PDF con punti chiave, decisioni e cifre. Segui i riferimenti di pagina dell’IA per verificare il riepilogo sul tuo documento.',
      // Summarize a PDF with AI
      h1: 'Riassumi un PDF con l’IA',
      // Get an overview of a report, paper or contract followed by key points, decisions and figures. Use the page references to check the generated summary against the source.
      intro:
        'Ottieni una panoramica di un report, di un articolo o di un contratto, seguita da punti chiave, decisioni e cifre. Usa i riferimenti di pagina per verificare il riepilogo generato rispetto alla fonte.',
    },
    howTo: [
      // Open a PDF with selectable text, or run OCR first.
      'Apri un PDF con testo selezionabile, oppure esegui prima l’OCR.',
      // Select Summarize.
      'Seleziona Riassumi.',
      // Review the page references, then copy or download the summary as Markdown.
      'Controlla i riferimenti di pagina, poi copia o scarica il riepilogo in formato Markdown.',
    ],
    benefits: [
      {
        // Answers with page citations
        title: 'Risposte con citazioni di pagina',
        // Page references let you open the cited source and check the answer against your document. AI can make mistakes, so verify important details.
        body: 'I riferimenti di pagina ti permettono di aprire la fonte citata e di verificare la risposta sul tuo documento. L’IA può commettere errori, quindi verifica i dettagli importanti.',
      },
      {
        // Your document stays yours
        title: 'Il tuo documento resta tuo',
        // Text is extracted in your browser and sent to Anthropic through PDF NOVA to answer your request. The original PDF is not uploaded to the AI service.
        body: 'Il testo viene estratto nel tuo browser e inviato ad Anthropic tramite PDF NOVA per rispondere alla tua richiesta. Il PDF originale non viene caricato sul servizio di IA.',
      },
      {
        // Overview and key details
        title: 'Panoramica e dettagli chiave',
        // The summary starts with a short overview, then lists key points, decisions and figures. Copy the result or download it as Markdown.
        body: 'Il riepilogo inizia con una breve panoramica, poi elenca punti chiave, decisioni e cifre. Copia il risultato o scaricalo in formato Markdown.',
      },
    ],
    faqs: [
      {
        // What happens to my document?
        q: 'Cosa succede al mio documento?',
        // The text of your PDF, its file name and your questions are sent through PDF NOVA to Anthropic to generate a response. PDF NOVA does not save this content to a database or application logs. The provider handles submitted data under its own retention and data-use terms.
        a: 'Il testo del tuo PDF, il nome del file e le tue domande vengono inviati tramite PDF NOVA ad Anthropic per generare una risposta. PDF NOVA non salva questo contenuto in un database né nei log dell’applicazione. Il fornitore gestisce i dati inviati secondo i propri termini di conservazione e di utilizzo dei dati.',
      },
      {
        // Can the AI make mistakes?
        q: 'L’IA può commettere errori?',
        // Yes. AI output can be incomplete or wrong, which is why answers include page citations. Always verify important facts against the cited pages.
        a: 'Sì. L’output dell’IA può essere incompleto o errato, ed è per questo che le risposte includono citazioni di pagina. Verifica sempre i fatti importanti nelle pagine citate.',
      },
      {
        // How long can the PDF be?
        q: 'Quanto può essere lungo il PDF?',
        // Each request accepts up to 1.2 million characters of extracted document text. Longer documents are rejected rather than shortened silently; split them into smaller parts first. Scans need OCR before summarization.
        a: 'Ogni richiesta accetta fino a 1,2 milioni di caratteri di testo estratto dal documento. I documenti più lunghi vengono rifiutati anziché accorciati in silenzio; dividili prima in parti più piccole. Le scansioni richiedono l’OCR prima del riepilogo.',
      },
    ],
  },
  'translate-pdf': {
    // Translate PDF
    name: 'Traduci PDF',
    // Translate PDF text into 45 languages and compare side by side.
    summary: 'Traduci il testo del PDF in 45 lingue e confrontalo affiancato.',
    // Translate Now
    cta: 'Traduci ora',
    seo: {
      // Translate PDF — AI Document Translation
      title: 'Traduci PDF — Traduzione di documenti con IA',
      // Translate the text of a PDF into 45 languages with AI. Review the original and the translation side by side, page by page, and download it as a Word document or text.
      description:
        'Traduci il testo di un PDF in 45 lingue con l’IA. Confronta originale e traduzione affiancati, pagina per pagina, e scarica in formato Word o testo.',
      // Translate a PDF
      h1: 'Traduci un PDF',
      // Translate contracts, manuals and research papers page by page. Headings, paragraphs and lists are kept, and you can read the original and the translation side by side before downloading it as Word or text.
      intro:
        'Traduci contratti, manuali e articoli di ricerca pagina per pagina. Titoli, paragrafi ed elenchi vengono mantenuti, e puoi leggere l’originale e la traduzione affiancati prima di scaricarla in formato Word o testo.',
    },
    howTo: [
      // Open a PDF with selectable text (run OCR PDF first for scans).
      'Apri un PDF con testo selezionabile (esegui prima OCR PDF per le scansioni).',
      // Choose the language to translate into, and which pages.
      'Scegli la lingua di destinazione e le pagine da tradurre.',
      // Review the side-by-side translation and download it as Word or text.
      'Controlla la traduzione affiancata e scaricala in formato Word o testo.',
    ],
    benefits: [
      {
        // Your document stays yours
        title: 'Il tuo documento resta tuo',
        // Text is extracted in your browser and sent to Anthropic through PDF NOVA to answer your request. The original PDF is not uploaded to the AI service.
        body: 'Il testo viene estratto nel tuo browser e inviato ad Anthropic tramite PDF NOVA per rispondere alla tua richiesta. Il PDF originale non viene caricato sul servizio di IA.',
      },
      {
        // Side-by-side review
        title: 'Revisione affiancata',
        // Each page shows the original and the translation next to each other, so you can check the meaning as you read.
        body: 'Ogni pagina mostra l’originale e la traduzione una accanto all’altra, così puoi verificare il significato mentre leggi.',
      },
      {
        // 45 languages
        title: '45 lingue',
        // Translate into major world languages, including right-to-left scripts such as Arabic and Hebrew. The source language is detected automatically.
        body: 'Traduci nelle principali lingue del mondo, comprese le scritture da destra a sinistra come arabo ed ebraico. La lingua di partenza viene rilevata automaticamente.',
      },
    ],
    faqs: [
      {
        // What happens to my document?
        q: 'Cosa succede al mio documento?',
        // The text of your PDF is read in your browser and sent in parts through PDF NOVA to Anthropic to translate it; the file itself and its name are not sent. PDF NOVA does not save this content to a database or application logs. The provider handles submitted data under its own retention and data-use terms.
        a: 'Il testo del tuo PDF viene letto nel tuo browser e inviato a parti tramite PDF NOVA ad Anthropic per essere tradotto; il file stesso e il suo nome non vengono inviati. PDF NOVA non salva questo contenuto in un database né nei log dell’applicazione. Il fornitore gestisce i dati inviati secondo i propri termini di conservazione e di utilizzo dei dati.',
      },
      {
        // Is the page layout kept?
        q: 'L’impaginazione viene mantenuta?',
        // Headings, paragraphs and list items are kept and exported as a Word document or plain text. The original page layout, pictures and tables are not recreated.
        a: 'Titoli, paragrafi ed elementi di elenco vengono mantenuti ed esportati come documento Word o testo semplice. L’impaginazione originale, le immagini e le tabelle non vengono ricreate.',
      },
      {
        // Is machine translation good enough for legal documents?
        q: 'La traduzione automatica è abbastanza affidabile per i documenti legali?',
        // It is useful for understanding content, but important legal or medical documents should be reviewed by a qualified human translator.
        a: 'È utile per comprendere il contenuto, ma i documenti legali o medici importanti dovrebbero essere rivisti da un traduttore umano qualificato.',
      },
    ],
  },
  'pdf-study-guide': {
    // AI Study Guide
    name: 'Guida di studio IA',
    // Create key concepts, definitions and review questions from a PDF.
    summary: 'Crea concetti chiave, definizioni e domande di ripasso da un PDF.',
    // Start Studying
    cta: 'Inizia a studiare',
    seo: {
      // AI PDF Study Guide — Concepts & Review Questions
      title: 'Guida di studio PDF con IA — Concetti e domande',
      // Create a study guide from PDF lecture notes or papers: key concepts, definitions and five review questions with answers and page references.
      description:
        'Crea una guida di studio da appunti di lezione o articoli in PDF: concetti chiave, definizioni e cinque domande di ripasso con risposte e riferimenti di pagina.',
      // Create a Study Guide from a PDF
      h1: 'Crea una guida di studio da un PDF',
      // Open lecture slides, a textbook chapter or a paper to generate key concepts, terms with definitions and five review questions with answers. Check the page references as you study.
      intro:
        'Apri slide di lezione, un capitolo di un libro di testo o un articolo per generare concetti chiave, termini con definizioni e cinque domande di ripasso con risposte. Controlla i riferimenti di pagina mentre studi.',
    },
    howTo: [
      // Open your study material.
      'Apri il tuo materiale di studio.',
      // Select Create study guide.
      'Seleziona Crea guida di studio.',
      // Review the guide and page references, then copy it or download it as Markdown.
      'Controlla la guida e i riferimenti di pagina, poi copiala o scaricala in formato Markdown.',
    ],
    benefits: [
      {
        // Answers with page citations
        title: 'Risposte con citazioni di pagina',
        // Page references let you open the cited source and check the answer against your document. AI can make mistakes, so verify important details.
        body: 'I riferimenti di pagina ti permettono di aprire la fonte citata e di verificare la risposta sul tuo documento. L’IA può commettere errori, quindi verifica i dettagli importanti.',
      },
      {
        // Your document stays yours
        title: 'Il tuo documento resta tuo',
        // Text is extracted in your browser and sent to Anthropic through PDF NOVA to answer your request. The original PDF is not uploaded to the AI service.
        body: 'Il testo viene estratto nel tuo browser e inviato ad Anthropic tramite PDF NOVA per rispondere alla tua richiesta. Il PDF originale non viene caricato sul servizio di IA.',
      },
      {
        // Questions for review
        title: 'Domande di ripasso',
        // Use the generated questions to review what you have learned, then check the answers and the source document.
        body: 'Usa le domande generate per ripassare ciò che hai imparato, poi controlla le risposte e il documento di origine.',
      },
    ],
    faqs: [
      {
        // What happens to my document?
        q: 'Cosa succede al mio documento?',
        // The text of your PDF, its file name and your questions are sent through PDF NOVA to Anthropic to generate a response. PDF NOVA does not save this content to a database or application logs. The provider handles submitted data under its own retention and data-use terms.
        a: 'Il testo del tuo PDF, il nome del file e le tue domande vengono inviati tramite PDF NOVA ad Anthropic per generare una risposta. PDF NOVA non salva questo contenuto in un database né nei log dell’applicazione. Il fornitore gestisce i dati inviati secondo i propri termini di conservazione e di utilizzo dei dati.',
      },
      {
        // Can the AI make mistakes?
        q: 'L’IA può commettere errori?',
        // Yes. AI output can be incomplete or wrong, which is why answers include page citations. Always verify important facts against the cited pages.
        a: 'Sì. L’output dell’IA può essere incompleto o errato, ed è per questo che le risposte includono citazioni di pagina. Verifica sempre i fatti importanti nelle pagine citate.',
      },
    ],
  },
  'compare-pdf': {
    // Compare PDF
    name: 'Confronta PDF',
    // Highlight the differences between two versions of a PDF.
    summary: 'Evidenzia le differenze tra due versioni di un PDF.',
    // Compare Files
    cta: 'Confronta i file',
    seo: {
      // Compare PDF Files — Find Differences Online
      title: 'Confronta file PDF — Trova le differenze online',
      // Compare two PDF versions side by side. Additions, deletions and changes are highlighted so you can review contract and document revisions quickly.
      description:
        'Confronta due versioni di un PDF affiancate. Aggiunte, eliminazioni e modifiche sono evidenziate per rivedere rapidamente contratti e revisioni di documenti.',
      // Compare Two PDF Files
      h1: 'Confronta due file PDF',
      // Spot what changed between two versions of a contract, policy or report. Text additions and deletions are highlighted side by side, with a list of every change.
      intro:
        'Individua cosa è cambiato tra due versioni di un contratto, di una policy o di un report. Le aggiunte e le eliminazioni di testo sono evidenziate affiancate, con un elenco di ogni modifica.',
    },
    howTo: [
      // Add the original and the revised PDF.
      'Aggiungi il PDF originale e quello rivisto.',
      // Review highlighted differences page by page.
      'Controlla le differenze evidenziate pagina per pagina.',
      // Export the list of changes.
      'Esporta l’elenco delle modifiche.',
    ],
    benefits: [
      {
        // Every change listed
        title: 'Ogni modifica elencata',
        // A change list lets you step through each insertion and deletion instead of hunting visually.
        body: 'Un elenco delle modifiche ti permette di scorrere ogni inserimento ed eliminazione invece di cercarli a vista.',
      },
      {
        // Side-by-side view
        title: 'Vista affiancata',
        // Read extracted text side by side with additions and deletions highlighted. Images and formatting are not compared.
        body: 'Leggi il testo estratto affiancato, con aggiunte ed eliminazioni evidenziate. Immagini e formattazione non vengono confrontate.',
      },
    ],
    faqs: [
      {
        // Can I compare scanned documents?
        q: 'Posso confrontare documenti scansionati?',
        // Text comparison needs a text layer. Run OCR PDF on scanned versions first.
        a: 'Il confronto del testo richiede un livello di testo. Esegui prima OCR PDF sulle versioni scansionate.',
      },
    ],
  },
};

export default tools;
