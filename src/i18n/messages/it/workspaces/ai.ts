import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/ai.ts). Missing or '' keys fall back to English. */
const ai: DeepPartial<WorkspaceMessages['ai']> = {
  documents: {
    // Document
    titleOne: 'Documento',
    // Documents
    titleMany: 'Documenti',
    // Choose a PDF
    choose: 'Scegli un PDF',
    // Add another PDF
    addAnother: 'Aggiungi un altro PDF',
    // Reading text… {percent}%
    reading: 'Lettura del testo in corso… {percent}%',
    // Could not read this PDF
    failed: 'Impossibile leggere questo PDF',
    pages: {
      // one: {count} page
      one: '{count} pagina',
      // other: {count} pages
      other: '{count} pagine',
    },
    // Remove {name}
    remove: 'Rimuovi {name}',
    limit: {
      // one: This tool accepts up to {count} PDF.
      one: 'Questo strumento accetta fino a {count} PDF.',
      // other: This tool accepts up to {count} PDFs.
      other: 'Questo strumento accetta fino a {count} PDF.',
    },
    // The text is extracted in your browser. Only that text — not the file — is sent to our AI provider (Anthropic) to answer your request.
    privacy:
      'Il testo viene estratto nel tuo browser. Solo quel testo — non il file — viene inviato al nostro fornitore di IA (Anthropic) per rispondere alla tua richiesta.',
  },
  notices: {
    // No text was found in this PDF. If it is a scan, run OCR PDF first.
    noText: 'Non è stato trovato testo in questo PDF. Se è una scansione, esegui prima OCR PDF.',
    // This document is too long for the AI assistant in one go. Split it into smaller parts and try again.
    tooLong:
      'Questo documento è troppo lungo per l’assistente IA in una sola volta. Dividilo in parti più piccole e riprova.',
  },
  chat: {
    // Ask anything about the document. Answers link to the pages they come from.
    emptyReady: 'Chiedi qualsiasi cosa sul documento. Le risposte rimandano alle pagine da cui provengono.',
    // Add a PDF to start.
    emptyWaiting: 'Aggiungi un PDF per iniziare.',
    // Your question
    questionLabel: 'La tua domanda',
    // Ask a question about the document…
    placeholder: 'Fai una domanda sul documento…',
    // Ask
    ask: 'Chiedi',
    // Reading the document…
    reading: 'Lettura del documento in corso…',
  },
  result: {
    // Writing…
    writing: 'Scrittura in corso…',
    // Get an overview and the key points, each linked to its page.
    summarizeHint: 'Ottieni una panoramica e i punti chiave, ciascuno collegato alla sua pagina.',
    // Get key concepts, definitions and review questions, each linked to its page.
    studyHint:
      'Ottieni i concetti chiave, le definizioni e le domande di ripasso, ciascuno collegato alla sua pagina.',
    // Summarize
    summarize: 'Riassumi',
    // Create study guide
    studyGuide: 'Crea guida di studio',
    // Regenerate
    regenerate: 'Rigenera',
    // Copy
    copy: 'Copia',
    // Copied
    copied: 'Copiato',
    // Download .md
    downloadMd: 'Scarica .md',
    // summary
    nameSummary: 'riassunto',
    // study_guide
    nameStudyGuide: 'guida_di_studio',
    // document
    nameDocument: 'documento',
  },
  answer: {
    // The answer was cut short because it reached the length limit.
    truncated: 'La risposta è stata interrotta perché ha raggiunto il limite di lunghezza.',
    // p. {page}
    page: 'p. {page}',
    // pp. {start}–{end}
    pages: 'pp. {start}–{end}',
    // {name}, {pages}
    inDocument: '{name}, {pages}',
    // Document
    document: 'Documento',
  },
  source: {
    // Source
    title: 'Fonte',
    // Select a page reference in an answer to see the quoted passage and the page it comes from.
    hint: 'Seleziona un riferimento di pagina in una risposta per vedere il passaggio citato e la pagina da cui proviene.',
    // {name} • {pages}
    inDocument: '{name} • {pages}',
    // Page {page}
    page: 'Pagina {page}',
    // Pages {start}–{end}
    pages: 'Pagine {start}–{end}',
  },
};

export default ai;
