import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/ai.ts). Missing or '' keys fall back to English. */
const ai: DeepPartial<WorkspaceMessages['ai']> = {
  documents: {
    // Document
    titleOne: 'Dokument',
    // Documents
    titleMany: 'Dokumente',
    // Choose a PDF
    choose: 'PDF auswählen',
    // Add another PDF
    addAnother: 'Weiteres PDF hinzufügen',
    // Reading text… {percent}%
    reading: 'Text wird gelesen … {percent} %',
    // Could not read this PDF
    failed: 'Dieses PDF konnte nicht gelesen werden',
    pages: {
      // one: {count} page
      one: '{count} Seite',
      // other: {count} pages
      other: '{count} Seiten',
    },
    // Remove {name}
    remove: '{name} entfernen',
    limit: {
      // one: This tool accepts up to {count} PDF.
      one: 'Dieses Werkzeug akzeptiert bis zu {count} PDF.',
      // other: This tool accepts up to {count} PDFs.
      other: 'Dieses Werkzeug akzeptiert bis zu {count} PDFs.',
    },
    // The text is extracted in your browser. Only that text — not the file — is sent to our AI provider (Anthropic) to answer your request.
    privacy:
      'Der Text wird in Ihrem Browser extrahiert. Nur dieser Text – nicht die Datei – wird an unseren KI-Anbieter (Anthropic) gesendet, um Ihre Anfrage zu beantworten.',
  },
  notices: {
    // No text was found in this PDF. If it is a scan, run OCR PDF first.
    noText: 'In diesem PDF wurde kein Text gefunden. Falls es ein Scan ist, führen Sie zuerst OCR PDF aus.',
    // This document is too long for the AI assistant in one go. Split it into smaller parts and try again.
    tooLong:
      'Dieses Dokument ist zu lang, als dass der KI-Assistent es auf einmal verarbeiten könnte. Teilen Sie es in kleinere Teile auf und versuchen Sie es erneut.',
  },
  chat: {
    // Ask anything about the document. Answers link to the pages they come from.
    emptyReady:
      'Stellen Sie beliebige Fragen zum Dokument. Die Antworten verweisen auf die Seiten, aus denen sie stammen.',
    // Add a PDF to start.
    emptyWaiting: 'Fügen Sie ein PDF hinzu, um zu beginnen.',
    // Your question
    questionLabel: 'Ihre Frage',
    // Ask a question about the document…
    placeholder: 'Stellen Sie eine Frage zum Dokument …',
    // Ask
    ask: 'Fragen',
    // Reading the document…
    reading: 'Dokument wird gelesen …',
  },
  result: {
    // Writing…
    writing: 'Wird verfasst …',
    // Get an overview and the key points, each linked to its page.
    summarizeHint:
      'Erhalten Sie einen Überblick und die wichtigsten Punkte, jeweils mit Verweis auf die Seite.',
    // Get key concepts, definitions and review questions, each linked to its page.
    studyHint:
      'Erhalten Sie Kernbegriffe, Definitionen und Wiederholungsfragen, jeweils mit Verweis auf die Seite.',
    // Summarize
    summarize: 'Zusammenfassen',
    // Create study guide
    studyGuide: 'Lernhilfe erstellen',
    // Regenerate
    regenerate: 'Neu erstellen',
    // Copy
    copy: 'Kopieren',
    // Copied
    copied: 'Kopiert',
    // Download .md
    downloadMd: '.md herunterladen',
    // summary
    nameSummary: 'zusammenfassung',
    // study_guide
    nameStudyGuide: 'lernhilfe',
    // document
    nameDocument: 'dokument',
  },
  answer: {
    // The answer was cut short because it reached the length limit.
    truncated: 'Die Antwort wurde gekürzt, weil sie die Längenbegrenzung erreicht hat.',
    // p. {page}
    page: 'S. {page}',
    // pp. {start}–{end}
    pages: 'S. {start}–{end}',
    // {name}, {pages}
    inDocument: '{name}, {pages}',
    // Document
    document: 'Dokument',
  },
  source: {
    // Source
    title: 'Quelle',
    // Select a page reference in an answer to see the quoted passage and the page it comes from.
    hint: 'Wählen Sie in einer Antwort einen Seitenverweis aus, um die zitierte Passage und die zugehörige Seite zu sehen.',
    // {name} • {pages}
    inDocument: '{name} • {pages}',
    // Page {page}
    page: 'Seite {page}',
    // Pages {start}–{end}
    pages: 'Seiten {start}–{end}',
  },
};

export default ai;
