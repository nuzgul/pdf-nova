import type { Plural } from '@/i18n/format';

/**
 * AI tools: Ask PDF, Ask multiple PDFs, Summarize PDF and AI Study Guide (src/features/cloud/AiWorkspace.tsx).
 * The text of the PDF (not the file) is sent to an AI provider: keep the privacy sentence exact. Tool names in
 * texts ("OCR PDF") should match the tool names of the language (src/i18n/messages/<locale>/tools). The
 * "plan needed" notice is shared (`cloud-shared`).
 */
const ai = {
  /** Left column: the documents. */
  documents: {
    /** Panel title for tools that take one / several PDFs. */
    titleOne: 'Document',
    titleMany: 'Documents',
    choose: 'Choose a PDF',
    addAnother: 'Add another PDF',
    /** {percent} is a whole number while the text of the PDF is read in the browser. */
    reading: 'Reading text… {percent}%',
    failed: 'Could not read this PDF',
    pages: { one: '{count} page', other: '{count} pages' } as Plural,
    /** aria-label of the button that removes a document. {name} is the file name. */
    remove: 'Remove {name}',
    /** {count} is the largest number of PDFs the tool accepts. */
    limit: {
      one: 'This tool accepts up to {count} PDF.',
      other: 'This tool accepts up to {count} PDFs.',
    } as Plural,
    /** Disclosure under the list: what is sent to the AI provider. Keep exact. */
    privacy:
      'The text is extracted in your browser. Only that text — not the file — is sent to our AI provider (Anthropic) to answer your request.',
  },

  /** Notices above the conversation. */
  notices: {
    /** The PDF has no selectable text. "OCR PDF" is a tool name. */
    noText: 'No text was found in this PDF. If it is a scan, run OCR PDF first.',
    tooLong:
      'This document is too long for the AI assistant in one go. Split it into smaller parts and try again.',
  },

  /** Ask PDF / Ask multiple PDFs: the conversation. */
  chat: {
    /** Empty conversation, documents ready / no document yet. */
    emptyReady: 'Ask anything about the document. Answers link to the pages they come from.',
    emptyWaiting: 'Add a PDF to start.',
    /** Label (screen readers) and placeholder of the question box. */
    questionLabel: 'Your question',
    placeholder: 'Ask a question about the document…',
    /** aria-label of the send button. */
    ask: 'Ask',
    /** Progress message while the answer is prepared. */
    reading: 'Reading the document…',
  },

  /** Summarize PDF / AI Study Guide: the result. */
  result: {
    /** Progress message. */
    writing: 'Writing…',
    /** Placeholder before the first result. */
    summarizeHint: 'Get an overview and the key points, each linked to its page.',
    studyHint: 'Get key concepts, definitions and review questions, each linked to its page.',
    /** Main buttons. */
    summarize: 'Summarize',
    studyGuide: 'Create study guide',
    regenerate: 'Regenerate',
    copy: 'Copy',
    copied: 'Copied',
    downloadMd: 'Download .md',
    /** Parts of the downloaded file name ("<document>_summary.md"): lowercase, no spaces. */
    nameSummary: 'summary',
    nameStudyGuide: 'study_guide',
    /** Used when the document has no name. */
    nameDocument: 'document',
  },

  /** An answer. */
  answer: {
    /** Shown under an answer that reached the length limit. */
    truncated: 'The answer was cut short because it reached the length limit.',
    /** Page references (buttons below the answer and in the downloaded Markdown). {page} is a page number. */
    page: 'p. {page}',
    /** {start} and {end} are page numbers (a range). */
    pages: 'pp. {start}–{end}',
    /** With several documents: {name} is the document name, {pages} is one of the two texts above. */
    inDocument: '{name}, {pages}',
    /** Name used for a document without a file name. */
    document: 'Document',
  },

  /** Right column: the quoted source. */
  source: {
    title: 'Source',
    /** Before any reference is selected. */
    hint: 'Select a page reference in an answer to see the quoted passage and the page it comes from.',
    /** Heading with several documents: {name} is the file name, {pages} one of the two texts below. */
    inDocument: '{name} • {pages}',
    /** {page} is a page number. */
    page: 'Page {page}',
    /** {start} and {end} are page numbers (a range). */
    pages: 'Pages {start}–{end}',
  },
};

export default ai;
