import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/ai.ts). Missing or '' keys fall back to English. */
const ai: DeepPartial<WorkspaceMessages['ai']> = {
  documents: {
    // Document
    titleOne: '',
    // Documents
    titleMany: '',
    // Choose a PDF
    choose: '',
    // Add another PDF
    addAnother: '',
    // Reading text… {percent}%
    reading: '',
    // Could not read this PDF
    failed: '',
    pages: {
      // zero: {count} pages
      zero: '',
      // one: {count} page
      one: '',
      // two: {count} pages
      two: '',
      // few: {count} pages
      few: '',
      // many: {count} pages
      many: '',
      // other: {count} pages
      other: '',
    },
    // Remove {name}
    remove: '',
    limit: {
      // zero: This tool accepts up to {count} PDFs.
      zero: '',
      // one: This tool accepts up to {count} PDF.
      one: '',
      // two: This tool accepts up to {count} PDFs.
      two: '',
      // few: This tool accepts up to {count} PDFs.
      few: '',
      // many: This tool accepts up to {count} PDFs.
      many: '',
      // other: This tool accepts up to {count} PDFs.
      other: '',
    },
    // The text is extracted in your browser. Only that text — not the file — is sent to our AI provider (Anthropic) to answer your request.
    privacy: '',
  },
  notices: {
    // No text was found in this PDF. If it is a scan, run OCR PDF first.
    noText: '',
    // This document is too long for the AI assistant in one go. Split it into smaller parts and try again.
    tooLong: '',
  },
  chat: {
    // Ask anything about the document. Answers link to the pages they come from.
    emptyReady: '',
    // Add a PDF to start.
    emptyWaiting: '',
    // Your question
    questionLabel: '',
    // Ask a question about the document…
    placeholder: '',
    // Ask
    ask: '',
    // Reading the document…
    reading: '',
  },
  result: {
    // Writing…
    writing: '',
    // Get an overview and the key points, each linked to its page.
    summarizeHint: '',
    // Get key concepts, definitions and review questions, each linked to its page.
    studyHint: '',
    // Summarize
    summarize: '',
    // Create study guide
    studyGuide: '',
    // Regenerate
    regenerate: '',
    // Copy
    copy: '',
    // Copied
    copied: '',
    // Download .md
    downloadMd: '',
    // summary
    nameSummary: '',
    // study_guide
    nameStudyGuide: '',
    // document
    nameDocument: '',
  },
  answer: {
    // The answer was cut short because it reached the length limit.
    truncated: '',
    // p. {page}
    page: '',
    // pp. {start}–{end}
    pages: '',
    // {name}, {pages}
    inDocument: '',
    // Document
    document: '',
  },
  source: {
    // Source
    title: '',
    // Select a page reference in an answer to see the quoted passage and the page it comes from.
    hint: '',
    // {name} • {pages}
    inDocument: '',
    // Page {page}
    page: '',
    // Pages {start}–{end}
    pages: '',
  },
};

export default ai;
